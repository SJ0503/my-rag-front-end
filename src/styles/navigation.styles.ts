
import { COLORS } from "@/constants/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  bottomNavigation: {
    height: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  navigationItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  activeNavigationIcon: {
    color: COLORS.navy,
    fontSize: 32,
    lineHeight: 28,
    textAlign: "center",
  },

  navigationIcon: {
    color: COLORS.secondaryText,
    fontSize: 30,
    lineHeight: 28,
    textAlign: "center",
  },

  activeNavigationText: {
    marginTop: 3,
    color: COLORS.navy,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },

  navigationText: {
    marginTop: 3,
    color: COLORS.secondaryText,
    fontSize: 10,
    textAlign: "center",
  },
});
