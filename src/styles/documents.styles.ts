import { COLORS } from "@/constants/colors";
import { StyleSheet } from "react-native";

/** 문서 페이지 스타일. 마이페이지에서 재사용하는 하단 네비는 그대로 둔다. */
export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 34 },
  title: { fontSize: 26, fontWeight: "800", color: COLORS.navy },
  subtitle: { fontSize: 12, marginTop: 7, color: COLORS.secondaryText },

  // 정렬 메뉴가 그룹 필터를 아래로 밀지 않고 화면 위에 덮이도록 감싸는 영역
  controlsWrapper: { position: "relative", zIndex: 20, elevation: 20 },
  // 검색과 정렬
  controlsRow: { flexDirection: "row", alignItems: "center", marginTop: 20, gap: 8 },
  searchBox: { flex: 1, height: 43, paddingHorizontal: 12, backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, flexDirection: "row", alignItems: "center", gap: 8 },
  searchIcon: { fontSize: 20, color: COLORS.secondaryText },
  searchInput: { flex: 1, color: COLORS.navy, fontSize: 13, padding: 0 },
  clearSearch: { fontSize: 20, fontWeight: "700", color: COLORS.secondaryText },
  sortButton: { borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white, borderRadius: 11, height: 43, paddingHorizontal: 12, justifyContent: "center" },
  sortText: { fontSize: 12, color: COLORS.navy, fontWeight: "600" },
  // 정렬 버튼 아래 펼쳐지는 두 줄 메뉴: 같은 항목을 다시 누르면 역순
  sortDropdown: {
    position: "absolute", top: 48, right: 0, width: 218,
    backgroundColor: COLORS.white, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border, overflow: "hidden",
    zIndex: 30, elevation: 30,
    shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
  },
  sortOption: { paddingHorizontal: 13, paddingVertical: 10, gap: 3 },
  sortOptionText: { fontSize: 13, color: COLORS.text, fontWeight: "600" },
  sortOptionActive: { color: COLORS.navy, fontWeight: "800" },
  sortOptionHint: { fontSize: 10, color: COLORS.secondaryText },
  sortDivider: { height: 1, backgroundColor: COLORS.border },

  // 그룹 칩 오른쪽에 고정된 '새 그룹 +' 버튼
  filterBar: { flexDirection: "row", alignItems: "center", marginTop: 13, marginBottom: 12, gap: 8 },
  filterScroll: { flex: 1 },
  filterRow: { gap: 7, paddingRight: 12 },
  filterChip: { minHeight: 31, paddingHorizontal: 12, borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, justifyContent: "center" },
  filterChipActive: { backgroundColor: COLORS.mint, borderColor: COLORS.slate },
  filterText: { fontSize: 12, color: COLORS.secondaryText },
  filterTextActive: { fontWeight: "700", color: COLORS.navy },
  settingsButton: { backgroundColor: COLORS.navy, borderRadius: 22, paddingVertical: 9, paddingHorizontal: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  settingsText: { fontWeight: "700", fontSize: 11, color: COLORS.white },
  resultRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  resultTitle: { fontWeight: "700", color: COLORS.navy, fontSize: 12 },
  resultCount: { color: COLORS.secondaryText, fontSize: 11 },

  // 버튼 색 규칙: 주요 확인/생성은 navy, 선택 필터는 mint + slate,
  // 보조/취소는 white + border, 비활성화는 opacity만 낮춘다.

  // 3열 문서 그리드
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: 10, rowGap: 18 },
  tileColumn: {},
  tileCard: { height: 130, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  addTile: { backgroundColor: COLORS.mint, borderColor: COLORS.slate, borderStyle: "dashed" },
  addIconCircle: { width: 37, height: 37, backgroundColor: COLORS.white, borderRadius: 19, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  addIcon: { fontSize: 25, lineHeight: 29, color: COLORS.green },
  addText: { fontSize: 12, fontWeight: "700", color: COLORS.navy },
  tileMeta: { marginTop: 8, minHeight: 46, paddingHorizontal: 6, alignItems: "center" },
  tileTitle: { width: "100%", fontSize: 12, fontWeight: "700", lineHeight: 17, color: COLORS.navy, textAlign: "center" },
  // 날짜: 카드 안 오른쪽 하단으로 이동
  tileDate: {
    position: "absolute",
    bottom: 8,
    right: 9,
    fontSize: 10,
    color: COLORS.secondaryText,
    textAlign: "right",
  },
  fileEmblem: { width: 46, height: 55, backgroundColor: COLORS.mint, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  fileGlyph: { fontSize: 26, lineHeight: 31, color: COLORS.green },
  fileExtension: { fontSize: 9, fontWeight: "800", color: COLORS.green },
  // 더보기: 오른쪽 상단, 터치 영역 확보하면서 위에서 5px 아래로
  moreButton: {
    position: "absolute",
    top: 5,
    right: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
    zIndex: 2,
  },
  moreText: { fontSize: 22, color: COLORS.secondaryText, lineHeight: 22 },
  // 그룹 이름표는 왼쪽 상단, 오른쪽의 더보기 버튼과 겹치지 않게
  groupBadge: {
    position: "absolute",
    top: 8,
    left: 7,
    maxWidth: "60%",
    backgroundColor: COLORS.mint,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  groupBadgeText: { fontSize: 9, fontWeight: "600", textAlign: "center", color: COLORS.green },

  // 검색 결과가 없을 때 복귀 UI
  loading: { marginTop: 24 },
  emptyState: { alignItems: "center", marginTop: 36, gap: 7, paddingBottom: 20 },
  emptyCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.mint, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  emptyIcon: { fontSize: 25, color: COLORS.secondaryText },
  emptyTitle: { fontSize: 15, fontWeight: "800", color: COLORS.navy },
  emptyDescription: { fontSize: 12, color: COLORS.secondaryText },
  showAllButton: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 17, paddingVertical: 10, borderRadius: 10, marginTop: 9 },
  showAllText: { color: COLORS.navy, fontWeight: "700", fontSize: 12 },

  // 기존 하단 네비게이션 디자인 유지 (마이페이지와 공유)
  bottomNavigation: { height: 72, flexDirection: "row", alignItems: "center", justifyContent: "space-around", backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border },
  navigationItem: { flex: 1, height: "100%", alignItems: "center", justifyContent: "center" },
  activeNavigationIcon: { color: COLORS.navy, fontSize: 32, lineHeight: 28, textAlign: "center" },
  navigationIcon: { color: COLORS.secondaryText, fontSize: 30, lineHeight: 28, textAlign: "center" },
  activeNavigationText: { marginTop: 3, color: COLORS.navy, fontSize: 11, fontWeight: "700", textAlign: "center" },
  navigationText: { marginTop: 3, color: COLORS.secondaryText, fontSize: 10, textAlign: "center" },

  // 중앙 모달 스타일: 그룹 관리/더보기/제목 변경/그룹 지정 모두 동일
  sheetRoot: { flex: 1, justifyContent: "flex-end" },
  // '새 그룹 만들기'와 '문서 더보기'는 화면 가운데 표시
  sheetRootCentered: { justifyContent: "center", paddingHorizontal: 22 },
  sheetBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(24, 32, 52, 0.19)" },
  sheetContainer: {
    opacity: 1,
    backgroundColor: COLORS.white, borderTopLeftRadius: 22,
    borderTopRightRadius: 22, borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22, borderWidth: 1, borderColor: COLORS.border,
    shadowColor: "#17263F",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 12,
    paddingHorizontal: 16,
    paddingTop: 8, paddingBottom: 30, gap: 12
  },
  sheetContainerCentered: {
    borderRadius: 20, paddingTop: 21, paddingBottom: 19,
    width: "100%", maxHeight: "82%",
  },
  // 기존 문서를 여러 개 선택하는 그룹 추가 목록
  bulkList: { maxHeight: 300, marginTop: 5 },
  bulkRow: { flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  bulkCheck: { width: 24, height: 24, borderWidth: 1, borderColor: COLORS.slate, borderRadius: 7, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.white },
  bulkCheckActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  bulkCheckText: { color: COLORS.white, fontSize: 15, fontWeight: "800" },
  bulkCheckTextActive: { color: COLORS.white },
  bulkInfo: { flex: 1 },
  bulkDocName: { color: COLORS.navy, fontSize: 13, fontWeight: "700" },
  bulkDocMeta: { color: COLORS.secondaryText, fontSize: 11, marginTop: 4 },
  bulkEmpty: { textAlign: "center", color: COLORS.secondaryText, padding: 18 },
  bulkCount: { fontSize: 12, color: COLORS.secondaryText, textAlign: "right" },
  sheetHandle: { width: 38, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: "center", marginBottom: 8 },
  sheetTitle: { fontSize: 17, fontWeight: "800", color: COLORS.navy },
  sheetSubtitle: { marginTop: -5, marginBottom: 6, color: COLORS.secondaryText, fontSize: 11 },
  groupEntryRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  groupNameInput: { flex: 1, height: 43, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 13, color: COLORS.navy, fontSize: 13 },
  groupAddButton: { height: 43, minWidth: 56, borderRadius: 12, backgroundColor: COLORS.navy, justifyContent: "center", alignItems: "center", paddingHorizontal: 12 },
  groupAddButtonText: { color: COLORS.white, fontSize: 13, fontWeight: "800" },
  buttonDisabled: { opacity: 0.4 },
  sheetSectionLabel: { fontSize: 12, color: COLORS.secondaryText, fontWeight: "600", marginTop: 3 },
  sheetChipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingVertical: 7 },
  sheetChip: { paddingHorizontal: 14, paddingVertical: 11, backgroundColor: COLORS.background, borderColor: COLORS.border, borderWidth: 1, borderRadius: 13 },
  sheetChipSelected: { backgroundColor: COLORS.mint, borderColor: COLORS.slate },
  sheetChipText: { color: COLORS.navy, fontSize: 12 },
  sheetSoftButton: { minHeight: 46, backgroundColor: COLORS.mint, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 7 },
  sheetSoftButtonText: { color: COLORS.navy, fontSize: 14, fontWeight: "800" },
  sheetActionRow: { minHeight: 54, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.background, gap: 11 },
  sheetActionIcon: { width: 29, height: 29, borderRadius: 9, backgroundColor: COLORS.mint, justifyContent: "center", alignItems: "center" },
  sheetActionIconText: { color: COLORS.green, fontSize: 18 },
  sheetActionText: { flex: 1, color: COLORS.navy, fontSize: 13, fontWeight: "700" },
  sheetChevron: { color: COLORS.secondaryText, fontSize: 21 },
  // 위험 행동은 지정된 danger 색상으로만 강조
  deleteActionRow: { borderColor: COLORS.border },
  deleteActionIcon: { backgroundColor: COLORS.background },
  deleteActionText: { color: COLORS.danger },
  sheetPlainButton: { height: 44, alignItems: "center", justifyContent: "center", marginTop: 1 },
  sheetPlainText: { color: COLORS.secondaryText, fontSize: 14, fontWeight: "600" },
  renameInput: { borderWidth: 1, borderColor: COLORS.green, height: 46, borderRadius: 11, paddingHorizontal: 12, color: COLORS.navy, fontSize: 13 },
  // 버튼을 가로로 배치
  sheetButtonsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },

  // 완료 버튼은 위, 이전 버튼은 아래에 세로 배치
  sheetVerticalButtons: {
    flexDirection: "column",
    gap: 8,
    marginTop: 8,
  },

  // 이전 버튼: 흰색 배경
  sheetBackButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  sheetBackText: {
    color: COLORS.secondaryText,
    fontSize: 14,
    fontWeight: "700",
  },

  // 완료 버튼: 메인 네이비
  sheetPrimaryButton: {
    flex: 2,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
  },

  sheetPrimaryText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
});
