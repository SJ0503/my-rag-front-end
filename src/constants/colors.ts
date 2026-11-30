/** Lenary 공통 컬러 토큰: 사진에서 지정한 두 블루그레이 색을 중심으로 통일 */
export const COLORS = {
  // 중요 행동 / 제목: 다크 슬레이트 (과도한 사용 지양)
  navy: "#465671",
  // 선택 상태, 보조 아이콘: 소프트 블루그레이
  green: "#98A1BC", // 이전 스타일과 호환하는 별칭
  slate: "#98A1BC",
  background: "#eeeeee2e", // 요청한 #eeeee는 유효하지 않아 6자리로 적용
  white: "#fffffff9",
  text: "#354861",
  secondaryText: "#7A8197",
  border: "#D9DDE6",
  mint: "#35486111", // 선택/보조 배경 (베이지 아님)
  kakao: "#FEE500", // 카카오 공식 브랜드 버튼은 유지
  danger: "#B85D6A", // 위험/삭제 액션 전용
  disabled: "#C9CBD3",
  // 문서 형식별 파스텔 대표색
  pdf: "#D46D76",
  pdfBg: "#F9E8EB",
  docx: "#658FC7",
  docxBg: "#E9F0FB",
  pptx: "#C9825E",
  pptxBg: "#FAEBE3",
  xlsx: "#5E9D83",
  xlsxBg: "#E5F2EC",
} as const;
