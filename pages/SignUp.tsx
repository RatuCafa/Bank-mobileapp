import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { backButton as BackButton } from "../component";
import { loginStyle } from "../styles";
import { handleSignup } from "../functions";

interface FormErrors {
  namaLengkap?: string;
  ttl?: string;
  nik?: string;
  alamat?: string;
  namaIbuKandung?: string;
  noHp?: string;
  email?: string;
  pekerjaan?: string;
  password?: string;
  konfirmasiPassword?: string;
}

export function SignupScreen() {
  const [namaLengkap, setNamaLengkap] = useState<string>("");
  const [ttl, setTtl] = useState<string>("");
  const [nik, setNik] = useState<string>("");
  const [alamat, setAlamat] = useState<string>("");
  const [namaIbuKandung, setNamaIbuKandung] = useState<string>("");
  const [noHp, setNoHp] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [pekerjaan, setPekerjaan] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!namaLengkap.trim())
      newErrors.namaLengkap = "Nama lengkap wajib diisi.";
    if (!ttl.trim()) newErrors.ttl = "Tempat, tanggal lahir wajib diisi.";

    if (!nik.trim()) {
      newErrors.nik = "NIK wajib diisi.";
    } else if (!/^\d{16}$/.test(nik.trim())) {
      newErrors.nik = "NIK harus terdiri dari 16 digit angka.";
    }

    if (!alamat.trim()) newErrors.alamat = "Alamat lengkap wajib diisi.";
    if (!namaIbuKandung.trim())
      newErrors.namaIbuKandung = "Nama ibu kandung wajib diisi.";
    if (!noHp.trim()) newErrors.noHp = "Nomor HP wajib diisi.";

    if (!email.trim()) {
      newErrors.email = "Email wajib diisi.";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Format email tidak valid (contoh: nama@email.com).";
    }

    if (!pekerjaan.trim()) newErrors.pekerjaan = "Pekerjaan wajib diisi.";

    if (!password) {
      newErrors.password = "Password wajib diisi.";
    } else if (password.length < 6) {
      newErrors.password = "Password minimal 6 karakter.";
    }

    if (password !== konfirmasiPassword) {
      newErrors.konfirmasiPassword =
        "Password dan konfirmasi password tidak cocok.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async () => {
    console.log("1. Tombol DAFTAR ditekan");
    if (!validateForm()) {
      console.log("2. Gagal di validateForm:", errors);
      return;
    }

    setIsLoading(true);
    try {
      const isSuccess = await handleSignup({
        namaLengkap,
        ttl,
        nik,
        alamat,
        namaIbuKandung,
        noHp,
        email,
        pekerjaan,
        password,
      });

      if (isSuccess) {
        router.replace("/menu");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const errorTextStyle = {
    color: "#D32F2F",
    fontSize: 12,
    alignSelf: "flex-start" as const,
    marginTop: -8,
    marginBottom: 10,
    marginLeft: 4,
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[loginStyle.container, { paddingVertical: 40 }]}>
          <BackButton />
          <Text style={loginStyle.headerText}>My Camel</Text>
          <Text style={loginStyle.subHeaderText}>Buka Rekening Baru</Text>

          <TextInput
            style={[
              loginStyle.input,
              errors.namaLengkap && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Nama Lengkap (Sesuai KTP)"
            placeholderTextColor="#999"
            value={namaLengkap}
            onChangeText={(text) => {
              setNamaLengkap(text);
              if (errors.namaLengkap)
                setErrors({ ...errors, namaLengkap: undefined });
            }}
          />
          {errors.namaLengkap && (
            <Text style={errorTextStyle}>{errors.namaLengkap}</Text>
          )}

          <TextInput
            style={[
              loginStyle.input,
              errors.ttl && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Tempat, Tanggal Lahir"
            placeholderTextColor="#999"
            value={ttl}
            onChangeText={(text) => {
              setTtl(text);
              if (errors.ttl) setErrors({ ...errors, ttl: undefined });
            }}
          />
          {errors.ttl && <Text style={errorTextStyle}>{errors.ttl}</Text>}

          <TextInput
            style={[
              loginStyle.input,
              errors.nik && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Nomor Induk Kependudukan (NIK)"
            placeholderTextColor="#999"
            value={nik}
            onChangeText={(text) => {
              setNik(text);
              if (errors.nik) setErrors({ ...errors, nik: undefined });
            }}
            keyboardType="numeric"
            maxLength={16}
          />
          {errors.nik && <Text style={errorTextStyle}>{errors.nik}</Text>}

          <TextInput
            style={[
              loginStyle.input,
              errors.alamat && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Alamat Lengkap"
            placeholderTextColor="#999"
            value={alamat}
            onChangeText={(text) => {
              setAlamat(text);
              if (errors.alamat) setErrors({ ...errors, alamat: undefined });
            }}
          />
          {errors.alamat && <Text style={errorTextStyle}>{errors.alamat}</Text>}

          <TextInput
            style={[
              loginStyle.input,
              errors.namaIbuKandung && {
                borderColor: "#D32F2F",
                borderWidth: 1,
              },
            ]}
            placeholder="Nama Gadis Ibu Kandung"
            placeholderTextColor="#999"
            value={namaIbuKandung}
            onChangeText={(text) => {
              setNamaIbuKandung(text);
              if (errors.namaIbuKandung)
                setErrors({ ...errors, namaIbuKandung: undefined });
            }}
          />
          {errors.namaIbuKandung && (
            <Text style={errorTextStyle}>{errors.namaIbuKandung}</Text>
          )}

          <TextInput
            style={[
              loginStyle.input,
              errors.noHp && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Nomor HP Aktif"
            placeholderTextColor="#999"
            value={noHp}
            onChangeText={(text) => {
              setNoHp(text);
              if (errors.noHp) setErrors({ ...errors, noHp: undefined });
            }}
            keyboardType="phone-pad"
          />
          {errors.noHp && <Text style={errorTextStyle}>{errors.noHp}</Text>}

          <TextInput
            style={[
              loginStyle.input,
              errors.email && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Alamat Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {errors.email && <Text style={errorTextStyle}>{errors.email}</Text>}

          <TextInput
            style={[
              loginStyle.input,
              errors.pekerjaan && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Pekerjaan Saat Ini"
            placeholderTextColor="#999"
            value={pekerjaan}
            onChangeText={(text) => {
              setPekerjaan(text);
              if (errors.pekerjaan)
                setErrors({ ...errors, pekerjaan: undefined });
            }}
          />
          {errors.pekerjaan && (
            <Text style={errorTextStyle}>{errors.pekerjaan}</Text>
          )}

          <TextInput
            style={[
              loginStyle.input,
              errors.password && { borderColor: "#D32F2F", borderWidth: 1 },
            ]}
            placeholder="Buat Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password)
                setErrors({ ...errors, password: undefined });
            }}
            secureTextEntry={true}
          />
          {errors.password && (
            <Text style={errorTextStyle}>{errors.password}</Text>
          )}

          <TextInput
            style={[
              loginStyle.input,
              errors.konfirmasiPassword && {
                borderColor: "#D32F2F",
                borderWidth: 1,
              },
            ]}
            placeholder="Konfirmasi Password"
            placeholderTextColor="#999"
            value={konfirmasiPassword}
            onChangeText={(text) => {
              setKonfirmasiPassword(text);
              if (errors.konfirmasiPassword)
                setErrors({ ...errors, konfirmasiPassword: undefined });
            }}
            secureTextEntry={true}
          />
          {errors.konfirmasiPassword && (
            <Text style={errorTextStyle}>{errors.konfirmasiPassword}</Text>
          )}

          <TouchableOpacity
            style={loginStyle.loginButton}
            onPress={onSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={loginStyle.loginButtonText}>DAFTAR</Text>
            )}
          </TouchableOpacity>

          <View style={{ marginTop: 20, alignItems: "center" }}>
            <Text style={{ color: "#555" }}>Sudah memiliki rekening?</Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text
                style={{ color: "#D2691E", fontWeight: "bold", marginTop: 5 }}
              >
                Masuk di sini
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
