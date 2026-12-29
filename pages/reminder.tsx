import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import * as Notifications from "expo-notifications";
import {
  scheduleMonthlyBillReminder,
  cancelScheduledBillReminder,
  setupNotificationChannel,
} from "../lib/notificationService";

export function ReminderScreen() {
  const [label, setLabel] = useState("Bayar Air");
  const [day, setDay] = useState("10");
  const [hour, setHour] = useState("12");
  const [minute, setMinute] = useState("0");
  const [reminders, setReminders] = useState<
    Notifications.NotificationRequest[]
  >([]);

  const loadReminders = async () => {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      setReminders(scheduled);
    } catch (error) {
      console.warn("Gagal memuat daftar pengingat:", error);
    }
  };

  useEffect(() => {
    loadReminders();
    function redirect(notification: Notifications.Notification) {
      const url = "/menu/helloworld";
      if (typeof url === "string") {
        router.push(url);
        Notifications.clearLastNotificationResponse();
      }
    }

    const response = Notifications.getLastNotificationResponse();
    if (response?.notification) {
      redirect(response.notification);
    }

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        redirect(response.notification);
      },
    );

    return () => {
      subscription.remove();
    };
    
  }, []);

  const handleSetReminder = async () => {
    const d = Number(day);
    const h = Number(hour);
    const m = Number(minute);

    if (!label.trim()) {
      Alert.alert("Peringatan", "Nama tagihan / pengingat wajib diisi.");
      return;
    }
    if (!Number.isInteger(d) || d < 1 || d > 31) {
      Alert.alert("Peringatan", "Tanggal harus antara 1 sampai 31.");
      return;
    }
    if (!Number.isInteger(h) || h < 0 || h > 23) {
      Alert.alert("Peringatan", "Jam harus antara 0 sampai 23.");
      return;
    }
    if (!Number.isInteger(m) || m < 0 || m > 59) {
      Alert.alert("Peringatan", "Menit harus antara 0 sampai 59.");
      return;
    }

    try {
      await scheduleMonthlyBillReminder({
        label: label.trim(),
        day: d,
        hour: h,
        minute: m,
      });

      Alert.alert(
        "Pengingat Disimpan",
        `"${label.trim()}" dijadwalkan setiap tanggal ${d} pukul ${String(
          h,
        ).padStart(2, "0")}:${String(m).padStart(2, "0")}.`,
      );
      await loadReminders();
    } catch (error: any) {
      Alert.alert("Gagal", error?.message || "Gagal menjadwalkan pengingat.");
    }
  };

  const handleTestFiveSeconds = async () => {
    try {
      await setupNotificationChannel();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Pengingat ${label.trim() || "Tagihan"}`,
          body: `Waktunya ${
            label.trim().toLowerCase() || "membayar tagihan"
          } sekarang!`,
          sound: "default",
          data: { screen: "./menu" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          channelId: "default",
        },
      });
      Alert.alert("Tes Demo Aktif", "Notifikasi akan muncul dalam 5 detik.");

      await loadReminders();
    } catch (error: any) {
      Alert.alert("Gagal", error?.message || "Gagal menjalankan tes 5 detik.");
    }
  };

  const handleCancelOne = async (id: string, title?: string | null) => {
    try {
      await cancelScheduledBillReminder(id);
      Alert.alert("Dibatalkan", `${title || "Pengingat"} berhasil dibatalkan.`);
      await loadReminders();
    } catch (error: any) {
      Alert.alert("Gagal", error?.message || "Gagal membatalkan pengingat.");
    }
  };

  const formatTriggerInfo = (trigger: any) => {
    if (!trigger) return "Jadwal tidak diketahui";
    if (trigger.type === "monthly" || trigger.day !== undefined) {
      const hh = String(trigger.hour ?? 0).padStart(2, "0");
      const mm = String(trigger.minute ?? 0).padStart(2, "0");
      return `Tiap tanggal ${trigger.day} • ${hh}:${mm}`;
    }
    if (trigger.type === "timeInterval" || trigger.seconds !== undefined) {
      return `Tes cepat (${trigger.seconds} detik)`;
    }
    return "Pengingat terjadwal";
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F5F6FA" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingTop: 50,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginBottom: 16 }}
        >
          <Text style={{ color: "#9A7B62", fontWeight: "600", fontSize: 16 }}>
            ← Kembali
          </Text>
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 22,
            fontWeight: "bold",
            color: "#3E2723",
            marginBottom: 6,
          }}
        >
          Pengingat Tagihan Bulanan
        </Text>
        <Text style={{ color: "#777", marginBottom: 20 }}>
          Atur jadwal otomatis tiap bulan (misal tanggal 10 jam 12:00 untuk
          bayar air).
        </Text>

        <Text style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}>
          Nama Pengingat
        </Text>
        <TextInput
          value={label}
          onChangeText={setLabel}
          placeholder="Contoh: Bayar Air"
          placeholderTextColor="#999"
          style={{
            backgroundColor: "#FFF",
            borderWidth: 1,
            borderColor: "#DDD",
            borderRadius: 10,
            padding: 12,
            marginBottom: 14,
          }}
        />

        <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}
            >
              Tanggal (1–31)
            </Text>
            <TextInput
              value={day}
              onChangeText={(t) => setDay(t.replace(/[^0-9]/g, ""))}
              keyboardType="numeric"
              maxLength={2}
              style={{
                backgroundColor: "#FFF",
                borderWidth: 1,
                borderColor: "#DDD",
                borderRadius: 10,
                padding: 12,
                textAlign: "center",
              }}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}
            >
              Jam (0–23)
            </Text>
            <TextInput
              value={hour}
              onChangeText={(t) => setHour(t.replace(/[^0-9]/g, ""))}
              keyboardType="numeric"
              maxLength={2}
              style={{
                backgroundColor: "#FFF",
                borderWidth: 1,
                borderColor: "#DDD",
                borderRadius: 10,
                padding: 12,
                textAlign: "center",
              }}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}
            >
              Menit (0–59)
            </Text>
            <TextInput
              value={minute}
              onChangeText={(t) => setMinute(t.replace(/[^0-9]/g, ""))}
              keyboardType="numeric"
              maxLength={2}
              style={{
                backgroundColor: "#FFF",
                borderWidth: 1,
                borderColor: "#DDD",
                borderRadius: 10,
                padding: 12,
                textAlign: "center",
              }}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSetReminder}
          style={{
            backgroundColor: "#9A7B62",
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "bold", fontSize: 15 }}>
            Simpan Pengingat Bulanan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleTestFiveSeconds}
          style={{
            backgroundColor: "#3E2723",
            padding: 13,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "600" }}>
            Tes Cepat (Muncul 5 Detik)
          </Text>
        </TouchableOpacity>

        {/* Daftar Pengingat Aktif */}
        <Text
          style={{
            fontSize: 17,
            fontWeight: "bold",
            color: "#3E2723",
            marginBottom: 10,
          }}
        >
          Daftar Pengingat Aktif ({reminders.length})
        </Text>

        {reminders.length === 0 ? (
          <View
            style={{
              backgroundColor: "#FFF",
              padding: 16,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#EEE",
            }}
          >
            <Text style={{ color: "#888", textAlign: "center" }}>
              Belum ada pengingat yang dijadwalkan.
            </Text>
          </View>
        ) : (
          reminders.map((item) => (
            <View
              key={item.identifier}
              style={{
                backgroundColor: "#FFF",
                padding: 14,
                borderRadius: 12,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: "#E6E0DC",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontWeight: "bold",
                    color: "#3E2723",
                    fontSize: 15,
                  }}
                >
                  {item.content.title}
                </Text>
                <Text style={{ color: "#666", fontSize: 12, marginTop: 2 }}>
                  {formatTriggerInfo(item.trigger)}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() =>
                  handleCancelOne(item.identifier, item.content.title)
                }
                style={{
                  backgroundColor: "#FFEBEE",
                  borderWidth: 1,
                  borderColor: "#D32F2F",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "#D32F2F",
                    fontWeight: "bold",
                    fontSize: 12,
                  }}
                >
                  Batalkan
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
