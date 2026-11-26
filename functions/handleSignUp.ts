import { Alert } from "react-native";
import { supabase } from "../lib/supabase";
import { SignupData } from "../types";

export const handleSignup = async (data: SignupData): Promise<boolean> => {
  try {
    const cleanEmail = data.email.trim().toLowerCase();

    const { data: result, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: data.password,
      options: {
        data: {
          nama_lengkap: data.namaLengkap.trim(),
          pekerjaan: data.pekerjaan.trim(),
        },
      },
    });

    if (error) {
      Alert.alert("Pendaftaran Gagal", error.message);
      return false;
    }

    if (!result.user) {
      Alert.alert("Pendaftaran Gagal", "Akun belum berhasil dibuat.");
      return false;
    }

    const { error: insertError } = await supabase.from("signup").insert([
      {
        user_id: result.user.id,
        nama_lengkap: data.namaLengkap.trim(),
        ttl: data.ttl.trim(),
        nik: data.nik.trim(),
        alamat: data.alamat.trim(),
        nama_ibu_kandung: data.namaIbuKandung.trim(),
        no_hp: data.noHp.trim(),
        pekerjaan: data.pekerjaan.trim(),
      },
    ]);

    if (insertError) {
      Alert.alert("Gagal Simpan ke Tabel signup", insertError.message);
      return false;
    }

    return true;

    
  } catch (err: any) {
    Alert.alert("Kesalahan", err?.message || "Terjadi gangguan koneksi.");
    return false;
  }
};