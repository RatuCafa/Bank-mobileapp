import React, { useState } from "react";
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
  const [lastNotificationId, setLastNotificationId] = useState<string | null>(
    null
  );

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
      const id = await scheduleMonthlyBillReminder({
        label: label.trim(),
        day: d,
        hour: h,
        minute: m,
      });

      setLastNotificationId(id);
      Alert.alert(
        "Pengingat Disimpan",
        `"${label.trim()}" dijadwalkan setiap tanggal ${d} pukul ${String(
          h
        ).padStart(2, "0")}:${String(m).padStart(2, "0")}.`
      );
    } catch (error: any) {
      Alert.alert(
        "Gagal",
        error?.message || "Gagal menjadwalkan pengingat."
      );
    }
  };

  const handleTestFiveSeconds = async () => {
    try {
      await setupNotificationChannel();
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `Pengingat ${label.trim() || "Tagihan"}`,
          body: `Waktunya ${
            label.trim().toLowerCase() || "membayar tagihan"
          } sekarang!`,
          sound: "default",
          data: { screen: "/menu/halaman_baru" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          channelId: "default",
        },
      });
      setLastNotificationId(id);
      Alert.alert("Tes Demo Aktif", "Notifikasi akan muncul dalam 5 detik.");
    } catch (error: any) {
      Alert.alert(
        "Gagal",
        error?.message || "Gagal menjalankan tes 5 detik."
      );
    }
  };

  const handleCancelLast = async () => {
    if (!lastNotificationId) {
      Alert.alert("Info", "Belum ada pengingat yang bisa dibatalkan.");
      return;
    }
    await cancelScheduledBillReminder(lastNotificationId);
    setLastNotificationId(null);
    Alert.alert("Dibatalkan", "Pengingat terakhir berhasil dibatalkan.");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F5F6FA" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 50, flexGrow: 1 }}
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
        <Text style={{ color: "#777", marginBottom: 24 }}>
          Atur jadwal otomatis tiap bulan (misal tanggal 10 jam 12:00 untuk bayar
          air).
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
            marginBottom: 16,
          }}
        />

        <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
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
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "bold", fontSize: 16 }}>
            Simpan Pengingat Bulanan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleTestFiveSeconds}
          style={{
            backgroundColor: "#3E2723",
            padding: 14,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "600" }}>
            Tes Cepat (Muncul 5 Detik)
          </Text>
        </TouchableOpacity>

        {lastNotificationId && (
          <TouchableOpacity
            onPress={handleCancelLast}
            style={{
              backgroundColor: "#FFEBEE",
              borderWidth: 1,
              borderColor: "#D32F2F",
              padding: 14,
              borderRadius: 12,
              alignItems: "center",
              marginTop: 6,
            }}
          >
            <Text style={{ color: "#D32F2F", fontWeight: "bold" }}>
              Batalkan Pengingat Terakhir
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}