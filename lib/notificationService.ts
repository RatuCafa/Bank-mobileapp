import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupNotificationChannel() {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notifikasi My Camel",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: "default",
    });
  } catch (err) {
    console.warn("Gagal membuat notification channel:", err);
  }
}

// 1. Notif instan ala BRI saat transfer berhasil
export async function notifyTransferSuccess(params: {
  nominal: string;
  tujuan: string;
}) {
  await setupNotificationChannel();
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Transfer Berhasil • My Camel",
      body: `Transfer Rp${params.nominal.trim()} ke ${params.tujuan.trim()} telah diproses.`,
      sound: "default",
      data: { screen: "/menu" },
    },
    trigger: null,
  });
}

export async function scheduleMonthlyBillReminder(params: {
  label: string;
  day: number;
  hour: number;
  minute: number;
}) {
  await setupNotificationChannel();
  const cleanLabel = params.label.trim() || "Tagihan Bulanan";

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Pengingat ${cleanLabel}`,
      body: `Waktunya ${cleanLabel.toLowerCase()} setiap tanggal ${params.day} pukul ${String(params.hour).padStart(2, "0")}:${String(params.minute).padStart(2, "0")}.`,
      sound: "default",
      data: { screen: "/menu/halaman_baru" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
      day: params.day,
      hour: params.hour,
      minute: params.minute,
      channelId: "default",
    }, 
  });
}

export async function cancelScheduledBillReminder(notificationId: string) {
  await Notifications.cancelScheduledNotificationAsync(notificationId); //
}

export async function registerForPushTokenAsync(): Promise<string | null> {
  if (!Device.isDevice) return null;
  await setupNotificationChannel();

  const { status: existing } = await Notifications.getPermissionsAsync();
  const finalStatus =
    existing === "granted"
      ? existing
      : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== "granted") {
    alert("Permission Denied: Push alerts disabled.");
    return null;
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const pushTokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    token = pushTokenData.data;
    console.log("Your Device Push Token:", token);
  } catch (error) {
    console.error("Failed to obtain push token:", error);
  }

  return token;
}