import { Pressable, Text, View } from "react-native";

import { COLORS } from "@/constants/colors";
import type { MyDocument } from "@/services/documentApi";
import type { DocumentGroup } from "@/services/documentGroupApi";
import { styles } from "@/styles/documents.styles";
import { dateLabel } from "@/utils/documentFormat";

type DocumentCardProps = {
  document: MyDocument;
  groups: DocumentGroup[];
  width: number;
  onOpen: (document: MyDocument) => void;
  onMore: (document: MyDocument) => void;
};

/** 파일 확장자별 아이콘 색상을 반환한다. */
function getFileTypeColors(fileType: string) {
  switch (fileType.replace(/^\./, "").toLowerCase()) {
    case "pdf":
      return { foreground: COLORS.pdf, background: COLORS.pdfBg };

    case "doc":
    case "docx":
      return { foreground: COLORS.docx, background: COLORS.docxBg };

    case "ppt":
    case "pptx":
      return { foreground: COLORS.pptx, background: COLORS.pptxBg };

    case "xls":
    case "xlsx":
      return { foreground: COLORS.xlsx, background: COLORS.xlsxBg };

    default:
      return { foreground: COLORS.slate, background: COLORS.mint };
  }
}

export default function DocumentCard({
  document,
  groups,
  width,
  onOpen,
  onMore,
}: DocumentCardProps) {
  const group = groups.find(item =>
    (document.group_ids ?? []).includes(item.doc_group_id)
  );

  const fileColors = getFileTypeColors(document.file_type);

  return (
    <View style={[styles.tileColumn, { width }]}>
      <Pressable
        style={styles.tileCard}
        onPress={() => onOpen(document)}
        accessibilityRole="button"
        accessibilityLabel={`${document.title} 문서 열기`}
      >
        {/* 날짜: 카드 왼쪽 상단 */}
        <Text
          style={styles.tileDate}
          pointerEvents="none"
        >
          {dateLabel(document.created_at)}
        </Text>

        {/* 더보기: 카드 오른쪽 상단 */}
        <Pressable
          style={styles.moreButton}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="문서 더보기"
          onPress={event => {
            event.stopPropagation();
            onMore(document);
          }}
        >
          <Text style={styles.moreText}>⋮</Text>
        </Pressable>

        {/* 파일 형식 아이콘 + 그룹 이름 중앙 정렬 */}
        <View style={styles.fileContent}>
          <View
            style={[
              styles.fileEmblem,
              { backgroundColor: fileColors.background },
            ]}
          >
            <Text
              style={[
                styles.fileGlyph,
                { color: fileColors.foreground },
              ]}
            >
              ▤
            </Text>

            <Text
              style={[
                styles.fileExtension,
                { color: fileColors.foreground },
              ]}
            >
              {document.file_type.toUpperCase()}
            </Text>
          </View>

          {/* 그룹 이름: 파일 형식 아이콘 바로 아래 */}
          {group && (
            <View
              style={styles.groupBadge}
              pointerEvents="none"
            >
              <Text
                style={styles.groupBadgeText}
                numberOfLines={1}
              >
                {group.group_name}
              </Text>
            </View>
          )}
        </View>
      </Pressable>

      {/* 카드 하단 문서명 */}
      <View style={styles.tileMeta}>
        <Text style={styles.tileTitle} numberOfLines={2} ellipsizeMode="tail">
          {document.title}
        </Text>
      </View>
    </View>
  );
}
