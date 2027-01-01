import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  View,
  StatusBar,
  Alert,
  TouchableOpacity,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { menuCard } from "../constants";
import { renderMenu } from "../component";
import { dasboardStyles } from "../styles";
import { handleLogout } from "../functions";
import { useAuth } from "../context/AuthContext";
import { getFinancialNews } from "../component";
import { Article } from "../types";
import * as Network from "expo-network";
import { BankAccount, getMyBankAccount } from "../lib/bankService";

export function DashboardScreen() {
  const [news, setNews] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const { user, session } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [networkState, setNetworkState] = useState<Awaited<
    ReturnType<typeof Network.getNetworkStateAsync>
  > | null>(null);

  function formatRupiah(value: number): string {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  }

  function formatCardAccountNumber(accountNumber?: string): string {
    if (!accountNumber) return "•••• •••• •••• ••••";
    return accountNumber.replace(/(.{4})/g, "$1 ").trim();
  }

  const [bankAccount, setBankAccount] = useState<BankAccount | null>(null);
  const [loadingAccount, setLoadingAccount] = useState(false);

  const syncBankAccount = useCallback(async () => {
    if (!session?.user) {
      setBankAccount(null);
      return;
    }

    setLoadingAccount(true);
    try {
      const acc = await getMyBankAccount();
      setBankAccount(acc);
    } catch (error) {
      console.log("Gagal sinkron rekening:", error);
    } finally {
      setLoadingAccount(false);
    }
  }, [session?.user]);

  // Mengambil berita keuangan dari newsService saat dashboard dibuka.
  useEffect(() => {
    let isMounted = true;

    const fetchNews = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const response = await getFinancialNews("finance", 10);

        // Mendukung bentuk respons Finlight yang umum digunakan.
        const payload = response as unknown as {
          articles?: Article[];
          data?: Article[] | { articles?: Article[] };
        };

        let articles: Article[] = [];

        if (Array.isArray(payload.articles)) {
          articles = payload.articles;
        } else if (Array.isArray(payload.data)) {
          articles = payload.data;
        } else if (payload.data && !Array.isArray(payload.data)) {
          articles = payload.data.articles ?? [];
        }

        if (isMounted) {
          setNews(articles);
        }
      } catch (error) {
        console.error("Gagal mengambil berita keuangan:", error);

        if (isMounted) {
          setErrorMsg(
            typeof error === "string"
              ? error
              : "Berita gagal dimuat. Periksa koneksi internet dan konfigurasi API key.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchNews();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    // Mengambil status koneksi pertama kali
    const checkNetwork = async () => {
      try {
        const state = await Network.getNetworkStateAsync();

        if (isMounted) {
          setNetworkState(state);
        }
      } catch (error) {
        console.log("Gagal mengambil status jaringan:", error);
      }
    };

    checkNetwork();

    // Memantau perubahan koneksi secara otomatis
    const subscription = Network.addNetworkStateListener((state) => {
      setNetworkState(state);
    });

    // Membersihkan listener ketika komponen dilepas
    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    syncBankAccount();
  }, [syncBankAccount]);

  useEffect(() => {
    let isMounted = true;

    const checkNetwork = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        if (isMounted) setNetworkState(state);
      } catch (error) {
        console.log("Gagal mengambil status jaringan:", error);
      }
    };

    checkNetwork();

    const subscription = Network.addNetworkStateListener((state) => {
      setNetworkState(state);
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  const onLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const result = await handleLogout();

      if (!result.success) {
        Alert.alert("Logout Gagal", result.error);
        return;
      }

      Alert.alert("Berhasil", "Kamu telah logout.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <ScrollView style={dasboardStyles.container}>
      {/*<StatusBar barStyle="light-content" backgroundColor="#9A7B62" /> */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: "#F5F6FA" }}
      >
        {/* Header Background */}
        <TouchableOpacity
          onPress={onLogout}
          disabled={isLoggingOut}
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
            borderColor: "#9A7B62",
            borderRadius: 60,
            borderWidth: 2,
            width: 100,
            height: 44,
            paddingHorizontal: 10,
            alignSelf: "flex-start",
            marginTop: 30,
            marginLeft: 20,
          }}
        >
          <Ionicons name="log-out-outline" size={24} color="#9A7B62" />
          {isLoggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={{ fontSize: 16, color: "#9A7B62", fontWeight: "600" }}>
              Logout
            </Text>
          )}
        </TouchableOpacity>
        <View style={dasboardStyles.headerBackground}>
          <View style={dasboardStyles.headerTopInfo}>
            <View style={dasboardStyles.userInfo}>
              <Image
                source={{ uri: "https://via.placeholder.com/150" }} // Ganti dengan URL avatar asli
                style={dasboardStyles.avatar}
              />
              <Text style={dasboardStyles.greetingText}>Hi, Caca Comel</Text>
            </View>
            <View style={dasboardStyles.notificationIcon}>
              <FontAwesome name="bell" size={18} color="white" />
            </View>
          </View>
        </View>

        {/* Credit Card Section */}
        <View style={dasboardStyles.cardContainer}>
          <View style={dasboardStyles.creditCard}>
            {/* Dekorasi Bentuk Melengkung */}
            <View style={dasboardStyles.cardShape} />

            <View>
              <Text style={dasboardStyles.cardTitle}>{user?.email}</Text>
              <Text style={dasboardStyles.cardType}>my camel Account</Text>
              <View style={dasboardStyles.cardNumberContainer}>
                <Text style={dasboardStyles.cardNumber}>
                  {loadingAccount
                    ? "Memuat..."
                    : formatCardAccountNumber(bankAccount?.account_number)}
                </Text>
              </View>
            </View>

             <View style={dasboardStyles.cardBottom}>
              <Text style={dasboardStyles.cardBalance}>
                {loadingAccount
                  ? "Memuat saldo..."
                  : formatRupiah(bankAccount?.balance ?? 0)}
              </Text>
              <TouchableOpacity onPress={syncBankAccount}>
                <Text style={dasboardStyles.cardLogo}>SYNC</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Network Status Section */}
        <View
          style={{
            marginHorizontal: 20,
            marginTop: 20,
            marginBottom: 10,
            padding: 16,
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            elevation: 2,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  color: "#3E2723",
                }}
              >
                Status Koneksi Internet
              </Text>

              <Text style={{ color: "#777", marginTop: 5 }}>
                {networkState === null
                  ? "Memeriksa koneksi..."
                  : networkState.isConnected === false
                    ? "Perangkat tidak terhubung"
                    : networkState.isInternetReachable === false
                      ? "Tidak ada akses internet"
                      : networkState.isInternetReachable === true
                        ? "Internet tersedia"
                        : "Status internet belum diketahui"}
              </Text>
            </View>

            <View
              style={{
                backgroundColor:
                  networkState?.isConnected &&
                  networkState?.isInternetReachable !== false
                    ? "#E8F5E9"
                    : "#FFEBEE",
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
              }}
            >
              <Text
                style={{
                  fontWeight: "bold",
                  color:
                    networkState?.isConnected &&
                    networkState?.isInternetReachable !== false
                      ? "#2E7D32"
                      : "#C62828",
                }}
              >
                {networkState === null
                  ? "Loading"
                  : networkState.isConnected &&
                      networkState.isInternetReachable !== false
                    ? "Online"
                    : "Offline"}
              </Text>
            </View>
          </View>

          <View
            style={{
              marginTop: 12,
              borderTopWidth: 1,
              borderTopColor: "#EEEEEE",
              paddingTop: 10,
            }}
          >
            <Text style={{ color: "#666", fontSize: 13 }}>
              Jenis Koneksi: {networkState?.type ?? "Tidak diketahui"}
            </Text>
          </View>
        </View>

        {/* Menu Grid Section */}
        <View style={dasboardStyles.menuGridContainer}>
          {renderMenu(menuCard)}
        </View>

        {/* API Fetching Section: Berita Keuangan */}
        {/* 2. Perbarui bagian render daftar berita (hapus .slice(0, 5) dan atur layout gambar) */}
        <View
          style={{ paddingHorizontal: 20, paddingBottom: 30, marginTop: 10 }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#3E2723",
              marginBottom: 15,
            }}
          >
            Berita Keuangan Terkini ({news.length})
          </Text>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#9A7B62"
              style={{ marginTop: 20 }}
            />
          ) : errorMsg ? (
            <Text style={{ color: "red", textAlign: "center", marginTop: 20 }}>
              {errorMsg}
            </Text>
          ) : news.length === 0 ? (
            <Text style={{ color: "#777", textAlign: "center", marginTop: 20 }}>
              Belum ada berita yang tersedia.
            </Text>
          ) : (
            news.map((item, index) => (
              <View
                key={index}
                style={{
                  flexDirection: "row", // Membuat gambar di kiri dan teks di kanan agar tidak pecah di layar lebar
                  marginBottom: 15,
                  backgroundColor: "#FFF",
                  borderRadius: 12,
                  padding: 12,
                  elevation: 2,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 3,
                }}
              >
                {/* Ambil elemen pertama array: item.images[0] */}
                {item.images && item.images.length > 0 && (
                  <Image
                    source={{ uri: item.images[0] }}
                    resizeMode="cover"
                    style={{
                      width: 110,
                      height: 90,
                      borderRadius: 8,
                      marginRight: 12,
                      backgroundColor: "#EFEBE9",
                    }}
                  />
                )}

                <View style={{ flex: 1, justifyContent: "space-between" }}>
                  <View>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "bold",
                        color: "#333",
                        marginBottom: 4,
                      }}
                      numberOfLines={2}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{ fontSize: 12, color: "#666", marginBottom: 6 }}
                      numberOfLines={2}
                    >
                      {item.summary
                        ? item.summary
                        : "Ringkasan berita tidak tersedia."}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 10,
                      color: "#9A7B62",
                      fontWeight: "600",
                    }}
                  >
                    Sumber: {item.source}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </ScrollView>
  );
}
