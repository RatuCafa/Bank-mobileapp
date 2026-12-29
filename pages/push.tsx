import React, { useState } from "react";
import { View, Text, TouchableOpacity, Alert, ScrollView } from "react-native";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { registerForPushTokenAsync } from "../lib/notificationService";

export function PushTokenScreen() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGetToken = async () => {
    setLoading(true);
    try {
      const expoToken = await registerForPushTokenAsync();
      if (!expoToken) {
        Alert.alert(
          "Token Tidak Tersedia",
          "Pastikan pakai HP fisik dan izin notifikasi sudah diizinkan.",
        );
        return;
      }
      setToken(expoToken);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!token) return;
    await Clipboard.setStringAsync(token);
    Alert.alert("Tersalin", "ExponentPushToken berhasil disalin.");
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 20, paddingTop: 50, flexGrow: 1 }}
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
          marginBottom: 8,
        }}
      >
        Remote Push Token
      </Text>
      <Text style={{ color: "#666", marginBottom: 20 }}>
        Ambil token perangkat lalu kirim payload JSON (sertakan data.screen)
        lewat Expo Push Tool.
      </Text>

      <TouchableOpacity
        onPress={handleGetToken}
        disabled={loading}
        style={{
          backgroundColor: "#9A7B62",
          padding: 15,
          borderRadius: 12,
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <Text style={{ color: "#FFF", fontWeight: "bold" }}>
          {loading ? "Mengambil Token..." : "Ambil ExponentPushToken"}
        </Text>
      </TouchableOpacity>

      <View
        style={{
          backgroundColor: "#FFF",
          borderWidth: 1,
          borderColor: "#DDD",
          borderRadius: 12,
          padding: 14,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 12, color: "#777", marginBottom: 6 }}>
          Token Perangkat:
        </Text>
        <Text selectable style={{ color: "#3E2723", fontWeight: "600" }}>
          {token ?? "Belum ada token"}
        </Text>
      </View>

      {token && (
        <TouchableOpacity
          onPress={handleCopy}
          style={{
            backgroundColor: "#3E2723",
            padding: 14,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "600" }}>Salin Token</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}