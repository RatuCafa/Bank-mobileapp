import { useEffect, useRef, useState } from "react";
import { Stack, usePathname, useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { ThemeContext } from "../../hooks";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import { registerForPushTokenAsync } from "../../lib/notificationService";

function AppNavigator() {
  const { session, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const userId = session?.user?.id;
  const lastHandledResponseId = useRef<string | null>(null);
  const pendingScreen = useRef<string | null>(null);

  const isRouteAllowed = (screen: string, isLoggedIn: boolean) => {
    if (!screen.startsWith("/")) return false;
    if (isLoggedIn) {
      return screen === "/menu" || screen.startsWith("/menu/");
    }
    return screen === "/" || screen === "/auth" || screen.startsWith("/auth/");
  };

  const queueNotificationRoute = async (response: Notifications.NotificationResponse | null) => {
    if (!response) return;
    const id = response.notification.request.identifier;
    if (lastHandledResponseId.current === id) return;

    try {
      const previouslyHandledId = await AsyncStorage.getItem(
        "lastHandledNotificationResponseId"
      );
      if (previouslyHandledId === id) return;
    } catch {}

    lastHandledResponseId.current = id;

    const screen = (
      response.notification.request.content.data as { screen?: string } | undefined
    )?.screen;

    if (typeof screen === "string" && screen.startsWith("/")) {
      pendingScreen.current = screen;
      try {
        await AsyncStorage.setItem("lastHandledNotificationResponseId", id);
      } catch {}
    }
  };

  // Daftar ExponentPushToken saat user sudah login
  useEffect(() => {
    if (loading || !userId) return;

    let active = true;
    registerForPushTokenAsync()
      .then((token) => {
        if (!active || !token) return;
        console.log("Expo Push Token:", token);
      })
      .catch((err) => {
        console.warn("Gagal mendaftarkan push token:", err);
      });

    return () => {
      active = false;
    };
  }, [loading, userId]);

  // Listener foreground, tap background, dan cold-start deep linking
  useEffect(() => {
    Notifications.getLastNotificationResponseAsync()
      .then(async (res) => {
        await queueNotificationRoute(res);
        const screen = pendingScreen.current;
        if (!loading && screen && isRouteAllowed(screen, !!session)) {
          pendingScreen.current = null;
          router.push(screen as never);
        }
      })
      .catch(() => {});

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      console.log("Notifikasi foreground:", notification.request.content.title);
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener(async (res) => {
      await queueNotificationRoute(res);
      const screen = pendingScreen.current;
      if (!loading && screen && isRouteAllowed(screen, !!session)) {
        pendingScreen.current = null;
        router.push(screen as never);
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [loading, session, router]);

  // Eksekusi deep link tertunda setelah Stack siap
  useEffect(() => {
    if (loading) return;
    const screen = pendingScreen.current;
    if (screen && isRouteAllowed(screen, !!session)) {
      pendingScreen.current = null;
      router.push(screen as never);
    }
  }, [loading, session, router]);

  // Jalankan halaman utama setelah autentikasi atau logout.
  useEffect(() => {
    if (loading) return;
    if (session && (pathname === "/" || pathname.startsWith("/auth"))) {
      router.replace("/menu");
    } else if (!session && pathname.startsWith("/menu")) {
      router.replace("/");
    }
  }, [loading, session, pathname, router]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Halaman yang hanya bisa dibuka saat belum login */}
      <Stack.Protected guard={!session}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
      </Stack.Protected>

      {/* Halaman yang hanya bisa dibuka saat sudah login */}
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="menu" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </ThemeContext.Provider>
  );
}