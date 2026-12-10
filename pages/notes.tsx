import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { supabase } from "../lib/supabase"; 

export function TambahNotes() {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSimpan = async () => {
    if (!notes.trim()) {
      Alert.alert("Peringatan", "Catatan wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const { error: insertError } = await supabase.from("notes").insert([
        {
          content: notes.trim(),
        },
      ]);

      if (insertError) {
        Alert.alert("Gagal Simpan", insertError.message);
        return;
      }

      Alert.alert("Berhasil", "Catatan tersimpan!");
      setNotes("");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 14 }}>
        Tambah Catatan
      </Text>

      <TextInput
        placeholder="Tulis catatan di sini..."
        value={notes}
        onChangeText={setNotes}
        multiline
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 12,
          minHeight: 90,
          marginBottom: 16,
          textAlignVertical: "top",
        }}
      />

      <TouchableOpacity
        onPress={handleSimpan}
        disabled={loading}
        style={{
          backgroundColor: "#2563EB",
          padding: 14,
          borderRadius: 8,
          alignItems: "center",
        }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Simpan</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}