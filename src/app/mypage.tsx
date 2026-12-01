
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import BottomNavigation from "@/components/navigation/BottomNavigation";
import { useLogout } from "@/hooks/auth/useLogout";
import { styles } from "@/styles/mypage.styles";

export default function MyPageScreen() {
  // 기존 로그아웃 Hook 재사용
  const { handleLogout, isLoggingOut } = useLogout();

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      {/* 마이페이지 콘텐츠 */}
      <View style={styles.content}>
        <Text style={styles.title}>
          마이페이지
        </Text>

        {/* 로그아웃 버튼 */}
        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={isLoggingOut}
          accessibilityRole="button"
          accessibilityLabel="로그아웃"
        >
          {isLoggingOut ? (
            <ActivityIndicator color="#D95D39" />
          ) : (
            <Text style={styles.logoutText}>
              로그아웃
            </Text>
          )}
        </Pressable>
      </View>

      {/* 하단 네비게이션 */}
    <BottomNavigation activeTab="mypage" />
    </SafeAreaView>
  );
}
