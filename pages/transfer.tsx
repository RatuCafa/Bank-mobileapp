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
import { notifyTransferSuccess } from "../lib/notificationService";

export function TransferScreen() {
  const [tujuan, setTujuan] = useState("");
  const [nominal, setNominal] = useState("");
  const [catatan, setCatatan] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTransfer = async () => {
    const cleanTujuan = tujuan.trim();
    const cleanNominal = nominal.trim();

    if (!cleanTujuan) {
      Alert.alert("Peringatan", "Rekening / nama tujuan wajib diisi.");
      return;
    }

    if (!cleanNominal || isNaN(Number(cleanNominal)) || Number(cleanNominal) <= 0) {
      Alert.alert("Peringatan", "Masukkan nominal transfer yang valid.");
      return;
    }

    setIsProcessing(true);
    try {
      // Simulasi proses transfer lalu kirim notifikasi lokal instan ala BRI
      const formattedNominal = Number(cleanNominal).toLocaleString("id-ID");

      await notifyTransferSuccess({
        nominal: formattedNominal,
        tujuan: cleanTujuan,
      });

      Alert.alert(
        "Transfer Berhasil",
        `Rp${formattedNominal} telah dikirim ke ${cleanTujuan}.`,
        [{ text: "OK", onPress: () => router.back() }]
      );

      setTujuan("");
      setNominal("");
      setCatatan("");
    } catch (error: any) {
      Alert.alert("Gagal", error?.message || "Gagal memproses notifikasi transfer.");
    } finally {
      setIsProcessing(false);
    }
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
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Text style={{ color: "#9A7B62", fontWeight: "600", fontSize: 16 }}>
            ← Kembali
          </Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 22, fontWeight: "bold", color: "#3E2723", marginBottom: 6 }}>
          Transfer Dana
        </Text>
        <Text style={{ color: "#777", marginBottom: 24 }}>
          Notifikasi transaksi akan langsung muncul setelah transfer berhasil.
        </Text>

        <Text style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}>
          Nama / No. Rekening Tujuan
        </Text>
        <TextInput
          value={tujuan}
          onChangeText={setTujuan}
          placeholder="Contoh: Budi Santoso - 1234567890"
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

        <Text style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}>
          Nominal (Rp)
        </Text>
        <TextInput
          value={nominal}
          onChangeText={(text) => setNominal(text.replace(/[^0-9]/g, ""))}
          placeholder="Contoh: 150000"
          placeholderTextColor="#999"
          keyboardType="numeric"
          style={{
            backgroundColor: "#FFF",
            borderWidth: 1,
            borderColor: "#DDD",
            borderRadius: 10,
            padding: 12,
            marginBottom: 16,
          }}
        />

        <Text style={{ fontWeight: "600", color: "#3E2723", marginBottom: 6 }}>
          Catatan (Opsional)
        </Text>
        <TextInput
          value={catatan}
          onChangeText={setCatatan}
          placeholder="Contoh: Bayar makan siang"
          placeholderTextColor="#999"
          style={{
            backgroundColor: "#FFF",
            borderWidth: 1,
            borderColor: "#DDD",
            borderRadius: 10,
            padding: 12,
            marginBottom: 24,
          }}
        />

        <TouchableOpacity
          onPress={handleTransfer}
          disabled={isProcessing}
          style={{
            backgroundColor: "#9A7B62",
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "bold", fontSize: 16 }}>
            {isProcessing ? "Memproses..." : "Kirim Sekarang"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}