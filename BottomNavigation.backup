
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { styles } from "@/styles/navigation.styles";

type BottomNavigationProps = {
  activeTab: "documents" | "mypage";
};

export default function BottomNavigation({
  activeTab,
}: BottomNavigationProps) {
  const isDocuments = activeTab === "documents";

  return (
    <View style={styles.bottomNavigation}>
      <Pressable
        style={styles.navigationItem}
        onPress={() => {
          if (!isDocuments) router.replace("/documents");
        }}
        accessibilityRole="button"
        accessibilityLabel="내 문서"
        accessibilityState={{ selected: isDocuments }}
      >
        <Text
          style={
            isDocuments
              ? styles.activeNavigationIcon
              : styles.navigationIcon
          }
        >
          ▣
        </Text>
        <Text
          style={
            isDocuments
              ? styles.activeNavigationText
              : styles.navigationText
          }
        >
          내 문서
        </Text>
      </Pressable>

      <Pressable
        style={styles.navigationItem}
        onPress={() => {
          if (isDocuments) router.replace("/mypage");
        }}
        accessibilityRole="button"
        accessibilityLabel="마이페이지"
        accessibilityState={{ selected: !isDocuments }}
      >
        <Text
          style={
            !isDocuments
              ? styles.activeNavigationIcon
              : styles.navigationIcon
          }
        >
          ♙
        </Text>
        <Text
          style={
            !isDocuments
              ? styles.activeNavigationText
              : styles.navigationText
          }
        >
          마이페이지
        </Text>
      </Pressable>
    </View>
  );
}
