import { COLORS } from "@/constants/colors";
import { StyleSheet } from "react-native";

/** 문서 화면과 동일한 기본 색 토큰 사용. 로그아웃은 위험 행동 전용 색상. */
export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, paddingHorizontal: 22, paddingTop: 22 },
  title: { color: COLORS.navy, fontSize: 25, fontWeight: "800" },
  logoutButton: {
    height: 54, marginTop: 28, backgroundColor: COLORS.white,
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  logoutText: { color: COLORS.danger, fontSize: 15, fontWeight: "600" },
});
