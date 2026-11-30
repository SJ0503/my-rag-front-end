import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "@/constants/colors";
import {
  deleteMyDocument,
  getMyDocuments,
  pickDocument,
  updateDocumentTitle,
  uploadDocument,
  type MyDocument,
} from "@/services/documentApi";
import {
  assignDocumentGroup,
  assignDocumentsToGroup,
  createDocumentGroup,
  deleteDocumentGroup,
  getDocumentGroups,
  renameDocumentGroup,
  type DocumentGroup,
} from "@/services/documentGroupApi";
import { styles } from "@/styles/documents.styles";

/** 파일 형식의 대표색을 파스텔톤으로 통일한다. */
function getFileTypeColors(fileType: string) {
  switch (fileType.replace(/^\./, "").toLowerCase()) {
    case "pdf": return { foreground: COLORS.pdf, background: COLORS.pdfBg };
    case "doc":
    case "docx": return { foreground: COLORS.docx, background: COLORS.docxBg };
    case "ppt":
    case "pptx": return { foreground: COLORS.pptx, background: COLORS.pptxBg };
    case "xls":
    case "xlsx": return { foreground: COLORS.xlsx, background: COLORS.xlsxBg };
    default: return { foreground: COLORS.slate, background: COLORS.mint };
  }
}

type Filter = "all" | "ungrouped" | number;
type SortOrder = "newest" | "oldest" | "az" | "za";
type Sheet = "none" | "groups" | "document" | "rename" | "assign" | "addChoice" | "bulkPick";

// 정렬은 '최신순'과 '가나다순' 두 분류만 보여주되, 같은 항목을
// 한 번 더 누르면 역순으로 전환한다.
const SORT_NAMES: Record<SortOrder, string> = {
  newest: "최신순 ↓",
  oldest: "최신순 ↑",
  az: "가나다순 ↑",
  za: "가나다순 ↓",
};

// ISO 날짜(2026-11-30T...)를 YY.MM.DD(26.11.30)로 표현.
// Date 객체로 변환하지 않아 시간대 때문에 날짜가 변경되지 않는다.
const dateLabel = (date: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? "");
  return match ? `${match[1].slice(2)}.${match[2]}.${match[3]}` : "";
};

export default function DocumentsScreen() {
  const { width } = useWindowDimensions();
  const tileWidth = Math.max(76, (width - 40 - 20) / 3);

  // 서버에 저장된 실제 문서 / 그룹 목록
  const [documents, setDocuments] = useState<MyDocument[]>([]);
  const [groups, setGroups] = useState<DocumentGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  // 모달이 닫힌 후 실행할 파일 선택 작업 저장
  const pendingPickerGroupRef = useRef<number | null>(null);
  const pendingPickerRef = useRef(false);
  const [isBusy, setIsBusy] = useState(false);

  // 상단 검색·정렬·그룹 필터
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  // 한 개의 바텀시트에서 화면만 전환한다. 여러 Modal이 겹치지 않는다.
  const [sheet, setSheet] = useState<Sheet>("none");
  const [activeDocument, setActiveDocument] = useState<MyDocument | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [draftGroupId, setDraftGroupId] = useState<number | null>(null);

  // 사용자 정의 그룹에서 기존 문서를 복수 선택해 추가할 때 사용
  const [bulkGroupId, setBulkGroupId] = useState<number | null>(null);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<number[]>([]);

  // 새 그룹 생성 / 기존 그룹 이름 편집에 사용하는 입력값
  const [groupName, setGroupName] = useState("");
  const [editingGroup, setEditingGroup] = useState<DocumentGroup | null>(null);

  /** MySQL에서 문서와 그룹을 다시 조회한다. */
  const loadData = useCallback(async () => {
    try {
      const [docs, groupRows] = await Promise.all([
        getMyDocuments(),
        getDocumentGroups(),
      ]);
      setDocuments(docs);
      setGroups(groupRows);
    } catch (error) {
      console.error("[Documents] 조회 실패", error);
      Alert.alert("조회 실패", "문서와 그룹을 불러오지 못했습니다.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadData(); }, [loadData]));

  /** 그룹 안에서 + 버튼을 누르면 새 파일/기존 파일 중 선택한다. */
  const handleAddTile = () => {
    if (typeof filter === "number") {
      setBulkGroupId(filter);
      setSheet("addChoice");
    } else {
      // 전체 / 미분류에서는 기존 문서를 다른 그룹에 추가하는 기능을 노출하지 않는다.
      void handleUpload(null);
    }
  };

  /** 선택된 그룹에서 업로드하면 그 그룹으로 자동 분류한다. */
  const handleUpload = async (
    selectedGroupId: number | null
  ) => {
    if (isUploading) return;
    setIsUploading(true);
    let uploaded = false;
    try {
      const file = await pickDocument();
      if (!file) return;
      const result = await uploadDocument(file);
      uploaded = true;
      if (selectedGroupId !== null) {
        if (!Number.isInteger(result.document_id) || !result.document_id) {
          throw new Error("업로드 응답에 document_id가 없습니다.");
        }
        await assignDocumentGroup(result.document_id, selectedGroupId);
      }
      await loadData();
      const name = groups.find(g => g.doc_group_id === selectedGroupId)?.group_name;
      Alert.alert("업로드 완료", name
        ? `‘${file.name}’ 문서를 ‘${name}’ 그룹에 추가했어요.`
        : `‘${file.name}’ 문서가 업로드됐어요.`);
    } catch (error) {
      Alert.alert(uploaded ? "그룹 지정 실패" : "업로드 실패",
        `${uploaded ? "파일은 업로드됐습니다. 더보기에서 그룹을 다시 지정해주세요.\n" : ""}${error instanceof Error ? error.message : "다시 시도해주세요."}`);
      if (uploaded) await loadData();
    } finally {
      setIsUploading(false);
    }
  };

  /**
 * 모달을 먼저 닫고 파일 선택 화면을 준비한다.
 */
  const queuePickerAfterModal = (groupId: number) => {
    if (isUploading) return;

    // 업로드할 그룹 ID 저장
    pendingPickerGroupRef.current = groupId;
    pendingPickerRef.current = true;

    // 파일 선택 화면보다 모달을 먼저 닫는다.
    setSheet("none");

    // Android는 별도 처리
    if (Platform.OS !== "ios") {
      setTimeout(() => {
        openPendingPicker();
      }, 350);
    }
  };

  /**
   * 모달이 완전히 닫힌 후 파일 선택 화면 실행
   */
  const openPendingPicker = () => {
    // 실행할 작업이 없으면 종료
    if (!pendingPickerRef.current) return;

    pendingPickerRef.current = false;

    // 저장해 둔 그룹 ID 가져오기
    const groupId = pendingPickerGroupRef.current;
    pendingPickerGroupRef.current = null;

    // 파일 선택 및 업로드 시작
    void handleUpload(groupId);
  };

  /** 정렬과 검색은 서버 데이터 변경 없이 화면에서만 처리한다. */
  const visibleDocuments = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase();
    return documents.filter(doc => {
      const matchesKeyword = !keyword ||
        doc.title.toLocaleLowerCase().includes(keyword) ||
        doc.original_filename.toLocaleLowerCase().includes(keyword);
      const ids = doc.group_ids ?? [];
      const matchesGroup = filter === "all" ||
        (filter === "ungrouped" ? ids.length === 0 : ids.includes(filter));
      return matchesKeyword && matchesGroup;
    }).sort((a, b) => {
      if (sortOrder === "az") return a.title.localeCompare(b.title, "ko");
      if (sortOrder === "za") return b.title.localeCompare(a.title, "ko");
      const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      const order = diff || b.document_id - a.document_id;
      return sortOrder === "newest" ? order : -order;
    });
  }, [documents, search, filter, sortOrder]);

  /** 검색 결과가 없을 때 전체 문서로 빠르게 돌아간다. */
  const showAllDocuments = () => {
    setSearch("");
    setFilter("all");
  };

  /** 누르면 정렬 버튼 아래의 두 가지 선택지가 펼쳐진다. */
  const toggleSortDropdown = () => setIsSortOpen(open => !open);

  /** 같은 정렬을 다시 누르면 반대 순서로 변경한다. */
  const selectSort = (category: "date" | "title") => {
    setSortOrder(current => {
      if (category === "date") return current === "newest" ? "oldest" : "newest";
      return current === "az" ? "za" : "az";
    });
    setIsSortOpen(false);
  };

  /** 그룹 관리 화면: 그룹 추가 및 기존 그룹에 문서 일괄 추가. */
  const openGroupSheet = () => {
    setEditingGroup(null);
    setGroupName("");
    setSheet("groups");
  };

  /** 그룹 이름 변경은 해당 그룹 칩을 길게 눌러 진입한다. */
  const showGroupActions = (group: DocumentGroup) => {
    Alert.alert(group.group_name, "그룹을 관리할까요?", [
      {
        text: "이름 변경", onPress: () => {
          setEditingGroup(group);
          setGroupName(group.group_name);
          setSheet("groups");
        }
      },
      { text: "그룹 삭제", style: "destructive", onPress: () => confirmDeleteGroup(group) },
      { text: "취소", style: "cancel" },
    ]);
  };

  /** 그룹 생성 후 새 그룹을 자동 선택하고 모달을 닫는다. */
  const saveGroup = async () => {
    const name = groupName.trim();
    if (isBusy) return;
    if (!name) {
      Alert.alert("그룹 이름 필요", "그룹 이름을 입력해주세요.");
      return;
    }
    setIsBusy(true);
    try {
      if (editingGroup) {
        await renameDocumentGroup(editingGroup.doc_group_id, name);
      } else {
        const created = await createDocumentGroup(name);
        // 생성 API가 반환한 DB ID를 사용한다. 목록 순서에 의존하지 않는다.
        setFilter(created.doc_group_id);
        setSearch("");
      }
      setSheet("none");
      setEditingGroup(null);
      setGroupName("");
      await loadData();
    } catch (error) {
      Alert.alert("그룹 저장 실패", error instanceof Error ? error.message : "다시 시도해주세요.");
    } finally {
      setIsBusy(false);
    }
  };

  /** 그룹 삭제는 문서를 지우지 않고 그룹 연결만 해제한다. */
  const confirmDeleteGroup = (group: DocumentGroup) => {
    Alert.alert("그룹 삭제", `‘${group.group_name}’ 그룹을 삭제할까요? 문서 자체는 삭제되지 않아요.`, [
      { text: "취소", style: "cancel" },
      {
        text: "삭제", style: "destructive", onPress: () => {
          void (async () => {
            try {
              await deleteDocumentGroup(group.doc_group_id);
              if (filter === group.doc_group_id) setFilter("all");
              await loadData();
            } catch (error) {
              Alert.alert("삭제 실패", error instanceof Error ? error.message : "다시 시도해주세요.");
            }
          })();
        }
      },
    ]);
  };

  /** 그룹 관리 또는 새 문서 추가 메뉴에서 복수 선택 화면 열기. */
  const openBulkPicker = (groupId: number) => {
    setBulkGroupId(groupId);
    setSelectedDocumentIds([]);
    setSheet("bulkPick");
  };

  // 이미 그룹에 속한 문서는 중복으로 선택할 필요가 없으므로 제외한다.
  const bulkCandidates = useMemo(() => {
    if (bulkGroupId === null) return [];
    return documents.filter(doc => !(doc.group_ids ?? []).includes(bulkGroupId));
  }, [documents, bulkGroupId]);

  const toggleBulkSelection = (documentId: number) => {
    setSelectedDocumentIds(ids => ids.includes(documentId)
      ? ids.filter(id => id !== documentId)
      : [...ids, documentId]);
  };

  /** 서버에서 모든 선택 문서를 한 트랜잭션으로 대상 그룹에 지정한다. */
  const saveBulkAssignment = async () => {
    if (bulkGroupId === null || selectedDocumentIds.length === 0 || isBusy) return;
    setIsBusy(true);
    try {
      await assignDocumentsToGroup(bulkGroupId, selectedDocumentIds);
      // 저장 후 대상 그룹의 문서만 보이도록 필터를 설정
      setFilter(bulkGroupId);
      setSearch("");
      setSheet("none");
      setSelectedDocumentIds([]);
      await loadData();
    } catch (error) {
      Alert.alert("그룹에 추가 실패", error instanceof Error ? error.message : "다시 시도해주세요.");
    } finally {
      setIsBusy(false);
    }
  };

  /** 사진 3: 더보기 → [그룹 지정] / [이름 변경] 선택 바텀시트 */
  const openDocumentSheet = (doc: MyDocument) => {
    setActiveDocument(doc);
    setSheet("document");
  };

  /** 사진 4: 기존 문서 제목을 채운 상태로 이름 변경 바텀시트 표시 */
  const openRenameSheet = () => {
    if (!activeDocument) return;
    setEditingTitle(activeDocument.title);
    setSheet("rename");
  };

  const saveTitle = async () => {
    if (!activeDocument || isBusy) return;
    const title = editingTitle.trim();
    if (!title) {
      Alert.alert("이름을 입력해주세요", "빈 문서 제목은 저장할 수 없어요.");
      return;
    }
    setIsBusy(true);
    try {
      await updateDocumentTitle(activeDocument.document_id, title);
      setSheet("none");
      setActiveDocument(null);
      await loadData();
    } catch (error) {
      Alert.alert("이름 변경 실패", error instanceof Error ? error.message : "다시 시도해주세요.");
    } finally {
      setIsBusy(false);
    }
  };

  /** 사진 5: 기존 그룹 선택 상태를 표시하고 다른 그룹을 선택할 수 있다. */
  const openAssignmentSheet = () => {
    if (!activeDocument) return;
    setDraftGroupId(activeDocument.group_ids?.[0] ?? null);
    setSheet("assign");
  };

  const saveAssignment = async (nextGroupId: number | null) => {
    if (!activeDocument || isBusy) return;
    if (nextGroupId === (activeDocument.group_ids?.[0] ?? null)) {
      setSheet("none");
      return;
    }
    setIsBusy(true);
    try {
      await assignDocumentGroup(activeDocument.document_id, nextGroupId);
      setSheet("none");
      setActiveDocument(null);
      await loadData();
    } catch (error) {
      Alert.alert("그룹 지정 실패", error instanceof Error ? error.message : "다시 시도해주세요.");
    } finally {
      setIsBusy(false);
    }
  };

  /** 더보기 → 삭제: 사용자가 확인하면 서버에서 문서와 원본 파일을 삭제한다. */
  const confirmDeleteDocument = () => {
    if (!activeDocument || isBusy) return;
    const documentToDelete = activeDocument;
    // 먼저 모달을 닫고 확인 대화상자를 표시한다.
    setSheet("none");
    Alert.alert(
      "문서 삭제",
      `‘${documentToDelete.title}’ 문서를 삭제할까요?\n삭제하면 복구할 수 없습니다.`,
      [
        { text: "취소", style: "cancel" },
        {
          text: "삭제",
          style: "destructive",
          onPress: () => {
            void (async () => {
              setIsBusy(true);
              try {
                await deleteMyDocument(documentToDelete.document_id);
                setActiveDocument(null);
                await loadData();
              } catch (error) {
                Alert.alert("삭제 실패", error instanceof Error ? error.message : "다시 시도해주세요.");
              } finally {
                setIsBusy(false);
              }
            })();
          },
        },
      ]
    );
  };

  // 모든 모달은 배경(창 밖)을 누르면 닫히며, 저장 중에는 방지한다.
  const closeSheet = () => { if (!isBusy) setSheet("none"); };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text style={styles.title}>내 문서</Text>
        <Text style={styles.subtitle}>무엇을 학습해볼까요?</Text>

        {/* 검색 / 정렬. 정렬 메뉴는 레이아웃을 밀지 않고 위에 덮어 표시 */}
        <View style={styles.controlsWrapper}>
          <View style={styles.controlsRow}>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput value={search} onChangeText={setSearch}
                style={styles.searchInput} placeholder="문서 검색" placeholderTextColor={COLORS.secondaryText}
                returnKeyType="search" />
              {!!search && <Pressable onPress={() => setSearch("")} hitSlop={8}>
                <Text style={styles.clearSearch}>×</Text>
              </Pressable>}
            </View>
            <Pressable style={styles.sortButton} onPress={toggleSortDropdown}
              accessibilityRole="button" accessibilityLabel="문서 정렬 방식 펼치기">
              <Text style={styles.sortText}>{SORT_NAMES[sortOrder]} {isSortOpen ? "⌃" : "⌄"}</Text>
            </Pressable>
          </View>

          {/* 정렬 버튼 바로 아래 오버레이. 메뉴를 열어도 아래 그룹 칩은 움직이지 않는다. */}
          {isSortOpen && (
            <View style={styles.sortDropdown}>
              <Pressable style={styles.sortOption} onPress={() => selectSort("date")}>
                <Text style={[styles.sortOptionText, (sortOrder === "newest" || sortOrder === "oldest") && styles.sortOptionActive]}>
                  최신순 {sortOrder === "oldest" ? "↑" : "↓"}
                </Text>
                <Text style={styles.sortOptionHint}>선택할 때마다 날짜 순서 반전</Text>
              </Pressable>
              <View style={styles.sortDivider} />
              <Pressable style={styles.sortOption} onPress={() => selectSort("title")}>
                <Text style={[styles.sortOptionText, (sortOrder === "az" || sortOrder === "za") && styles.sortOptionActive]}>
                  가나다순 {sortOrder === "za" ? "↓" : "↑"}
                </Text>
                <Text style={styles.sortOptionHint}>선택할 때마다 이름 순서 반전</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* 그룹 필터 오른쪽의 그룹 관리 버튼을 고정한다. */}
        <View style={styles.filterBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
            {[
              { id: "all" as const, label: "전체" },
              ...groups.map(g => ({ id: g.doc_group_id, label: g.group_name })),
              { id: "ungrouped" as const, label: "미분류" },
            ].map(item => (
              <Pressable key={String(item.id)}
                onPress={() => { setFilter(item.id); setIsSortOpen(false); }}
                onLongPress={() => {
                  if (typeof item.id === "number") {
                    const group = groups.find(g => g.doc_group_id === item.id);
                    if (group) showGroupActions(group);
                  }
                }}
                style={[styles.filterChip, filter === item.id && styles.filterChipActive]}>
                <Text style={[styles.filterText, filter === item.id && styles.filterTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable style={styles.settingsButton} onPress={openGroupSheet}
            accessibilityRole="button" accessibilityLabel="그룹 관리">
            <Text style={styles.settingsText}>그룹 관리</Text>
          </Pressable>
        </View>

        <View style={styles.resultRow}>
          <Text style={styles.resultTitle}>{filter === "all" ? "전체 문서" : filter === "ungrouped" ? "미분류" : groups.find(g => g.doc_group_id === filter)?.group_name ?? "그룹"}</Text>
          <Text style={styles.resultCount}>{visibleDocuments.length}개</Text>
        </View>

        {/* 첫 번째 칸은 항상 문서 추가. 필터가 그룹이면 자동 배정된다. */}
        <View style={styles.grid}>
          <View style={[styles.tileColumn, { width: tileWidth }]}>
            <Pressable style={[styles.tileCard, styles.addTile]} onPress={handleAddTile} disabled={isUploading}>
              {isUploading ? <ActivityIndicator color={COLORS.slate} /> :
                <View style={styles.addIconCircle}><Text style={styles.addIcon}>+</Text></View>}
              <Text style={styles.addText}>{isUploading ? "업로드 중" : "새 문서 추가"}</Text>
            </Pressable>
            <View style={styles.tileMeta} />
          </View>
          {visibleDocuments.map(doc => {
            const group = groups.find(g => (doc.group_ids ?? []).includes(g.doc_group_id));
            const fileColors = getFileTypeColors(doc.file_type);
            return (
              <View key={doc.document_id} style={[styles.tileColumn, { width: tileWidth }]}>
                <Pressable style={styles.tileCard} onPress={() => router.push(`/documents/${doc.document_id}`)}>
                  {/* 실제 파일 유형별 대표색을 아이콘과 배경에 동시에 적용 */}
                  <View style={[styles.fileEmblem, { backgroundColor: fileColors.background }]}>
                    <Text style={[styles.fileGlyph, { color: fileColors.foreground }]}>▤</Text>
                    <Text style={[styles.fileExtension, { color: fileColors.foreground }]}>{doc.file_type.toUpperCase()}</Text>
                  </View>
                  {/* 더보기는 카드 오른쪽 상단에 유지하고 상단 여백만 소폭 조정 */}
                  <Pressable style={styles.moreButton} hitSlop={8} accessibilityLabel="문서 더보기"
                    onPress={event => { event.stopPropagation(); openDocumentSheet(doc); }}>
                    <Text style={styles.moreText}>⋮</Text>
                  </Pressable>
                  {/* 그룹 이름: 카드 왼쪽 상단 */}
                  {group && (
                    <View style={styles.groupBadge} pointerEvents="none">
                      <Text style={styles.groupBadgeText} numberOfLines={1}>
                        {group.group_name}
                      </Text>
                    </View>
                  )}
                  {/* 날짜: 카드 내부의 오른쪽 하단 */}
                  <Text style={styles.tileDate} pointerEvents="none">
                    {dateLabel(doc.created_at)}
                  </Text>
                </Pressable>
                {/* 파일명은 카드 아래 가운데 정렬 */}
                <View style={styles.tileMeta}>
                  <Text style={styles.tileTitle} numberOfLines={2}>
                    {doc.title}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* 사진 1: 빈 결과에서 '전체 문서 보기'로 즉시 돌아가기 */}
        {isLoading ? <ActivityIndicator style={styles.loading} color={COLORS.navy} /> :
          visibleDocuments.length === 0 && typeof filter !== "number" ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyCircle}><Text style={styles.emptyIcon}>⌕</Text></View>
              <Text style={styles.emptyTitle}>{documents.length === 0 ? "아직 문서가 없어요" : "검색 결과가 없어요"}</Text>
              <Text style={styles.emptyDescription}>{documents.length === 0 ? "새 문서를 추가해보세요." : "다른 검색어를 입력해보세요."}</Text>
              {(filter !== "all" || !!search) && (
                <Pressable style={styles.showAllButton} onPress={showAllDocuments}>
                  <Text style={styles.showAllText}>전체 문서 보기</Text>
                </Pressable>
              )}
            </View>
          ) : null}
      </ScrollView>

      {/* 기존 마이페이지 이동 버튼 / 높이 유지 */}
      <View style={styles.bottomNavigation}>
        <View style={styles.navigationItem}>
          <Text style={styles.activeNavigationIcon}>▣</Text>
          <Text style={styles.activeNavigationText}>내 문서</Text>
        </View>
        <Pressable style={styles.navigationItem} onPress={() => router.replace("/mypage")}>
          <Text style={styles.navigationIcon}>♙</Text>
          <Text style={styles.navigationText}>마이페이지</Text>
        </Pressable>
      </View>

      {/* 모든 하위 화면은 한 개의 가운데 모달 안에서 전환된다. 바깥 터치로 닫기 가능 */}
      <Modal visible={sheet !== "none"} transparent animationType="fade"
        presentationStyle="overFullScreen" onRequestClose={closeSheet} onDismiss={openPendingPicker} >
        <KeyboardAvoidingView
          style={[styles.sheetRoot, styles.sheetRootCentered]}
          behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <Pressable style={styles.sheetBackdrop} onPress={closeSheet} />
          <View style={[styles.sheetContainer, styles.sheetContainerCentered]}>
            {/* 모든 기능은 같은 중앙 모달에서 자연스럽게 이어진다. */}

            {sheet === "groups" && <>
              <Text style={styles.sheetTitle}>{editingGroup ? "그룹 이름 변경" : "그룹 관리"}</Text>
              <Text style={styles.sheetSubtitle}>{editingGroup ? "그룹 이름을 바꾸면 문서 분류에도 반영돼요." : "그룹을 만들거나, 그룹을 선택해 여러 문서를 추가하세요."}</Text>
              <View style={styles.groupEntryRow}>
                <TextInput style={styles.groupNameInput} value={groupName}
                  onChangeText={setGroupName} placeholder="새 그룹 이름" maxLength={100}
                  returnKeyType="done" onSubmitEditing={() => { void saveGroup(); }} />
                <Pressable style={[styles.groupAddButton, (!groupName.trim() || isBusy) && styles.buttonDisabled]}
                  disabled={!groupName.trim() || isBusy} onPress={() => void saveGroup()}>
                  <Text style={styles.groupAddButtonText}>{isBusy ? "저장 중" : editingGroup ? "저장" : "추가"}</Text>
                </Pressable>
              </View>
              <Text style={styles.sheetSectionLabel}>그룹 선택 · 길게 누르면 이름 변경/삭제</Text>
              <View style={styles.sheetChipWrap}>
                {groups.map(group => (
                  <Pressable key={group.doc_group_id} style={styles.sheetChip}
                    onPress={() => openBulkPicker(group.doc_group_id)}
                    onLongPress={() => showGroupActions(group)}>
                    <Text style={styles.sheetChipText}>{group.group_name}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable style={[styles.sheetPrimaryButton, { flex: 0, width: "100%" },
              isBusy && styles.buttonDisabled,]
              } onPress={closeSheet} disabled={isBusy}>
                <Text style={styles.sheetPrimaryText}>완료</Text>
              </Pressable>
            </>}

            {/* 사용자 정의 그룹에서만: 새 문서 업로드 또는 기존 문서 여러 개 선택 */}
            {sheet === "addChoice" && bulkGroupId !== null && <>
              <Text style={styles.sheetTitle}>그룹에 문서 추가</Text>
              <Text style={styles.sheetSubtitle}>
                ‘{groups.find(g => g.doc_group_id === bulkGroupId)?.group_name}’에 추가할 문서를 선택하세요.
              </Text>
              <Pressable style={styles.sheetActionRow}
                onPress={() => queuePickerAfterModal(bulkGroupId)}
              >
                <View style={styles.sheetActionIcon}><Text style={styles.sheetActionIconText}>＋</Text></View>
                <Text style={styles.sheetActionText}>새 문서 업로드</Text>
                <Text style={styles.sheetChevron}>›</Text>
              </Pressable>
              <Pressable style={styles.sheetActionRow} onPress={() => openBulkPicker(bulkGroupId)}>
                <View style={styles.sheetActionIcon}><Text style={styles.sheetActionIconText}>▤</Text></View>
                <Text style={styles.sheetActionText}>기존 문서 선택 (복수 선택)</Text>
                <Text style={styles.sheetChevron}>›</Text>
              </Pressable>
              <Pressable style={styles.sheetPlainButton} onPress={closeSheet}>
                <Text style={styles.sheetPlainText}>닫기</Text>
              </Pressable>
            </>}

            {/* 그룹 관리에서 선택하거나 문서 추가 메뉴에서 들어오는 복수 선택 */}
            {sheet === "bulkPick" && bulkGroupId !== null && <>
              <Text style={styles.sheetTitle}>기존 문서 선택</Text>
              <Text style={styles.sheetSubtitle}>
                {groups.find(g => g.doc_group_id === bulkGroupId)?.group_name} 그룹에 넣을 문서를 모두 선택하세요.
                다른 그룹에 있던 문서는 이 그룹으로 이동해요.
              </Text>
              <ScrollView style={styles.bulkList} keyboardShouldPersistTaps="handled">
                {bulkCandidates.length === 0 ? (
                  <Text style={styles.bulkEmpty}>추가할 수 있는 기존 문서가 없어요.</Text>
                ) : bulkCandidates.map(doc => {
                  const checked = selectedDocumentIds.includes(doc.document_id);
                  return <Pressable key={doc.document_id} style={styles.bulkRow}
                    onPress={() => toggleBulkSelection(doc.document_id)} disabled={isBusy}>
                    <View style={[styles.bulkCheck, checked && styles.bulkCheckActive]}>
                      <Text style={[styles.bulkCheckText, checked && styles.bulkCheckTextActive]}>
                        {checked ? "✓" : ""}
                      </Text>
                    </View>
                    <View style={styles.bulkInfo}>
                      <Text style={styles.bulkDocName} numberOfLines={1}>{doc.title}</Text>
                      <Text style={styles.bulkDocMeta}>{doc.file_type.toUpperCase()} · {dateLabel(doc.created_at)}</Text>
                    </View>
                  </Pressable>;
                })}
              </ScrollView>
              <View style={styles.sheetButtonsRow}>
                <Pressable style={styles.sheetBackButton} onPress={() => setSheet("groups")} disabled={isBusy}>
                  <Text style={styles.sheetBackText}>이전</Text>
                </Pressable>
                <Pressable style={[styles.sheetPrimaryButton, (!selectedDocumentIds.length || isBusy) && styles.buttonDisabled]}
                  onPress={() => void saveBulkAssignment()} disabled={!selectedDocumentIds.length || isBusy}>
                  <Text style={styles.sheetPrimaryText}>{isBusy ? "추가 중..." : `${selectedDocumentIds.length}개 추가`}</Text>
                </Pressable>
              </View>
            </>}

            {sheet === "document" && activeDocument && <>
              <Text style={styles.sheetTitle} numberOfLines={1}>{activeDocument.title}</Text>
              <Text style={styles.sheetSubtitle}>{activeDocument.file_type.toUpperCase()} · {dateLabel(activeDocument.created_at)}</Text>
              <Pressable style={styles.sheetActionRow} onPress={openAssignmentSheet}>
                <View style={styles.sheetActionIcon}><Text style={styles.sheetActionIconText}>▱</Text></View>
                <Text style={styles.sheetActionText}>그룹 지정</Text>
                <Text style={styles.sheetChevron}>›</Text>
              </Pressable>
              <Pressable style={styles.sheetActionRow} onPress={openRenameSheet}>
                <View style={styles.sheetActionIcon}><Text style={styles.sheetActionIconText}>✎</Text></View>
                <Text style={styles.sheetActionText}>이름 변경</Text>
                <Text style={styles.sheetChevron}>›</Text>
              </Pressable>
              {/* 삭제는 확인 Alert를 한 번 더 보여 주어 오삭제를 방지한다. */}
              <Pressable style={[styles.sheetActionRow, styles.deleteActionRow]}
                onPress={confirmDeleteDocument} disabled={isBusy}>
                <View style={[styles.sheetActionIcon, styles.deleteActionIcon]}>
                  <Text style={[styles.sheetActionIconText, styles.deleteActionText]}>×</Text>
                </View>
                <Text style={[styles.sheetActionText, styles.deleteActionText]}>문서 삭제</Text>
                <Text style={[styles.sheetChevron, styles.deleteActionText]}>›</Text>
              </Pressable>
              <Pressable style={styles.sheetPlainButton} onPress={closeSheet}>
                <Text style={styles.sheetPlainText}>닫기</Text>
              </Pressable>
            </>}

            {sheet === "rename" && activeDocument && <>
              <Text style={styles.sheetTitle}>이름 변경</Text>
              <Text style={styles.sheetSubtitle} numberOfLines={1}>{activeDocument.title}</Text>
              <TextInput style={styles.renameInput} value={editingTitle}
                onChangeText={setEditingTitle} maxLength={255} selectTextOnFocus
                placeholder="문서 이름" autoFocus returnKeyType="done" />
              <View style={styles.sheetVerticalButtons}>
                <Pressable style={[styles.sheetPrimaryButton, (!editingTitle.trim() || isBusy) && styles.buttonDisabled]}
                  disabled={!editingTitle.trim() || isBusy} onPress={() => void saveTitle()}>
                  <Text style={styles.sheetPrimaryText}>{isBusy ? "저장 중..." : "완료"}</Text>
                </Pressable>
                <Pressable style={styles.sheetBackButton} disabled={isBusy} onPress={() => setSheet("document")}>
                  <Text style={styles.sheetBackText}>이전</Text>
                </Pressable>

              </View>
            </>}

            {sheet === "assign" && activeDocument && <>
              <Text style={styles.sheetTitle}>그룹 지정</Text>
              <Text style={styles.sheetSubtitle} numberOfLines={1}>{activeDocument.title}</Text>
              <View style={styles.sheetChipWrap}>
                {groups.map(group => (
                  <Pressable key={group.doc_group_id}
                    style={[styles.sheetChip, draftGroupId === group.doc_group_id && styles.sheetChipSelected]}
                    onPress={() => setDraftGroupId(group.doc_group_id)} disabled={isBusy}>
                    <Text style={styles.sheetChipText}>{group.group_name}</Text>
                  </Pressable>
                ))}
                <Pressable style={[styles.sheetChip, draftGroupId === null && styles.sheetChipSelected]}
                  onPress={() => setDraftGroupId(null)} disabled={isBusy}>
                  <Text style={styles.sheetChipText}>미분류</Text>
                </Pressable>
              </View>
              <Pressable style={[styles.sheetPrimaryButton, isBusy && styles.buttonDisabled]}
                disabled={isBusy} onPress={() => void saveAssignment(draftGroupId)}>
                <Text style={styles.sheetPrimaryText}>{isBusy ? "저장 중..." : "완료"}</Text>
              </Pressable>
              <Pressable style={styles.sheetBackButton} disabled={isBusy} onPress={() => setSheet("document")}>
                <Text style={styles.sheetBackText}>이전</Text>
              </Pressable>
            </>}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
