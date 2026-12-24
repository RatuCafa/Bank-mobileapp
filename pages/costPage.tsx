import type { DocumentPickerAsset } from "expo-document-picker";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";
import { pengeluaranStyles as styles } from "../styles";
import {
  KategoriPengeluaran,
  MetodeBayar,
  PengeluaranInsert,
} from "../types/pengeluaran";

const KATEGORI_LIST: KategoriPengeluaran[] = [
  "Makan & Minum",
  "Transportasi",
  "Tagihan",
  "Belanja",
  "Lainnya",
];

const METODE_LIST: MetodeBayar[] = ["QRIS", "Tunai", "Transfer", "E-Wallet"];

export function PengeluaranScreen() {
  const [judul, setJudul] = useState<string>("");
  const [nominal, setNominal] = useState<string>("");
  const [kategori, setKategori] =
    useState<KategoriPengeluaran>("Makan & Minum");
  const [metodeBayar, setMetodeBayar] = useState<MetodeBayar>("QRIS");
  const [catatan, setCatatan] = useState<string>("");
  const [totalSesiIni, setTotalSesiIni] = useState<number>(0);
  const [jumlahTransaksi, setJumlahTransaksi] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [buktiTransaksi, setBuktiTransaksi] =
    useState<DocumentPickerAsset | null>(null);

  const formatRupiah = (angka: number): string => {
    return "Rp " + angka.toLocaleString("id-ID");
  };

  const nominalAngka = Number(nominal.replace(/[^0-9]/g, "")) || 0;

  const formatUkuranFile = (bytes?: number): string => {
    if (!bytes) return "Ukuran tidak diketahui";

    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  const handlePilihDokumen = async (): Promise<void> => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      // Periksa apakah pengguna membatalkan pemilihan
      if (result.canceled) {
        return;
      }

      // Ambil file yang dipilih
      const file = result.assets[0];

      setBuktiTransaksi(file);

      Alert.alert("File Berhasil Dipilih", `Nama file: ${file.name}`);
    } catch (error) {
      Alert.alert(
        "Gagal Memilih File",
        "Terjadi kesalahan saat membuka dokumen.",
      );
    }
  };

  const handleSimpanPengeluaran = async (): Promise<void> => {
    if (!judul.trim()) {
      Alert.alert(
        "Data Belum Lengkap",
        "Nama atau keperluan pengeluaran wajib diisi.",
      );
      return;
    }

    if (nominalAngka <= 0) {
      Alert.alert(
        "Nominal Tidak Valid",
        "Masukkan nominal pengeluaran lebih dari Rp 0.",
      );
      return;
    }

    setLoading(true);

    const payload: PengeluaranInsert = {
      judul: judul.trim(),
      kategori,
      nominal: nominalAngka,
      metode_bayar: metodeBayar,
      catatan: catatan.trim() ? catatan.trim() : null,
    };

    try {
      const { error } = await supabase.from("pengeluaran").insert([payload]);

      if (error) {
        throw error;
      }

      setTotalSesiIni((prev) => prev + nominalAngka);
      setJumlahTransaksi((prev) => prev + 1);

      Alert.alert(
        "Tersimpan",
        `${payload.judul} (${formatRupiah(nominalAngka)}) berhasil dicatat.`,
      );

      setJudul("");
      setNominal("");
      setCatatan("");
      setBuktiTransaksi(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal menyimpan data pengeluaran.";
      Alert.alert("Gagal Menyimpan", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Tercatat Sesi Ini</Text>
            <Text style={styles.summaryAmount}>
              {formatRupiah(totalSesiIni)}
            </Text>
            <Text style={styles.summarySubtext}>
              {jumlahTransaksi} transaksi berhasil dikirim ke Supabase
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nominal Pengeluaran</Text>
              <View style={styles.currencyWrapper}>
                <Text style={styles.currencyPrefix}>Rp</Text>
                <TextInput
                  style={styles.currencyInput}
                  placeholder="0"
                  placeholderTextColor="#475569"
                  keyboardType="number-pad"
                  value={
                    nominalAngka > 0 ? nominalAngka.toLocaleString("id-ID") : ""
                  }
                  onChangeText={(text) =>
                    setNominal(text.replace(/[^0-9]/g, ""))
                  }
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Keperluan / Item</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Makan siang, Kopi, Bensin..."
                placeholderTextColor="#475569"
                value={judul}
                onChangeText={setJudul}
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kategori</Text>
              <View style={styles.chipWrap}>
                {KATEGORI_LIST.map((item) => {
                  const isActive = kategori === item;
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[styles.chip, isActive && styles.chipActive]}
                      onPress={() => setKategori(item)}
                      disabled={loading}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isActive && styles.chipTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Metode Pembayaran</Text>
              <View style={styles.methodRow}>
                {METODE_LIST.map((metode) => {
                  const isActive = metodeBayar === metode;
                  return (
                    <TouchableOpacity
                      key={metode}
                      style={[styles.methodChip, isActive && styles.chipActive]}
                      onPress={() => setMetodeBayar(metode)}
                      disabled={loading}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isActive && styles.chipTextActive,
                        ]}
                      >
                        {metode}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Catatan Tambahan (Opsional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Keterangan singkat..."
                placeholderTextColor="#475569"
                value={catatan}
                onChangeText={setCatatan}
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bukti Transaksi (Opsional)</Text>

              <TouchableOpacity
                style={styles.button}
                onPress={handlePilihDokumen}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {buktiTransaksi
                    ? "Ganti Bukti Transaksi"
                    : "Pilih Bukti Transaksi"}
                </Text>
              </TouchableOpacity>

              {buktiTransaksi && (
                <View
                  style={{
                    marginTop: 12,
                    padding: 12,
                    backgroundColor: "#AC7F5E",
                    borderRadius: 10,
                  }}
                >
                  <Text style={{ color: "white", fontWeight: "700" }}>
                    {buktiTransaksi.name}
                  </Text>

                  <Text style={{ color: "white", marginTop: 5 }}>
                    Ukuran: {formatUkuranFile(buktiTransaksi.size)}
                  </Text>

                  <Text style={{ color: "white", marginTop: 5 }}>
                    Tipe: {buktiTransaksi.mimeType || "Tidak diketahui"}
                  </Text>

                  <TouchableOpacity
                    onPress={() => setBuktiTransaksi(null)}
                    style={{ marginTop: 10 }}
                  >
                    <Text style={{ color: "#FFE0E0", fontWeight: "700" }}>
                      Hapus File
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSimpanPengeluaran}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#181002" />
              ) : (
                <Text style={styles.buttonText}>Simpan Pengeluaran</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
