import { FontAwesome } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  View,
  StatusBar
} from "react-native";
import { renderMenu } from "../component";
import { menuCard } from "../constants";
import { dasboardStyles } from "../styles";

import { getFinancialNews } from "../src/services/newServices";
import { Article } from "../types/news";

export function DashboardScreen() {
  const [news, setNews] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const result = await getFinancialNews("finance", 19);
        setNews(result.articles || []);
      } catch (error) {
        setErrorMsg(error instanceof Error ? error.message : String(error));
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

    return (
        <ScrollView style={dasboardStyles.container}>
            {/*<StatusBar barStyle="light-content" backgroundColor="#9A7B62" /> */}
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header Background */}
                <View style={dasboardStyles.headerBackground}>
                    <View style={dasboardStyles.headerTopInfo}>
                        <View style={dasboardStyles.userInfo}>
                            <Image
                                source={{ uri: 'https://via.placeholder.com/150' }} // Ganti dengan URL avatar asli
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
                            <Text style={dasboardStyles.cardTitle}>Chava</Text>
                            <Text style={dasboardStyles.cardType}>Amazon Platinium</Text>
                            <View style={dasboardStyles.cardNumberContainer}>
                                <Text style={dasboardStyles.cardNumber}>4756</Text>
                                <Text style={dasboardStyles.cardNumber}>••••</Text>
                                <Text style={dasboardStyles.cardNumber}>••••</Text>
                                <Text style={dasboardStyles.cardNumber}>9018</Text>
                            </View>
                        </View>

                        <View style={dasboardStyles.cardBottom}>
                            <Text style={dasboardStyles.cardBalance}>Rp3,469,000.52</Text>
                            <Text style={dasboardStyles.cardLogo}>VISA</Text>
                        </View>
                    </View>
                </View>

                <View style={dasboardStyles.menuGridContainer}>
                    {renderMenu(menuCard)}
                </View>

                <View style={{ paddingHorizontal: 20, paddingBottom: 30, marginTop: 10 }}>
                    <Text style={{ fontSize: 18, fontWeight: "bold", color: "#3E2723", marginBottom: 15 }}>
                        Berita Keuangan Terkini ({news.length})
                    </Text>
                    {loading ? (
                        <ActivityIndicator size="large" color="#9A7B62" />
                    ) : errorMsg ? (
                        <Text style={{ color: "red", textAlign: "center" }}>{errorMsg}</Text>
                    ) : (
                        news.map((item, index) => (
                            <View key={index} style={{ flexDirection: "row", marginBottom: 15, backgroundColor: "#FFF", borderRadius: 12, padding: 12 }}>
                                {item.images && item.images.length > 0 && (
                                    <Image
                                        source={{ uri: item.images[0] }}
                                        resizeMode="cover"
                                        style={{ width: 110, height: 90, borderRadius: 8, marginRight: 12 }}
                                    />
                                )}
                                <View style={{ flex: 1, justifyContent: "space-between" }}>
                                    <Text style={{ fontSize: 14, fontWeight: "bold", color: "#333" }} numberOfLines={2}>
                                        {item.title}
                                    </Text>
                                    <Text style={{ fontSize: 12, color: "#666" }} numberOfLines={2}>
                                        {item.summary || "Ringkasan berita tidak tersedia."}
                                    </Text>
                                    <Text style={{ fontSize: 10, color: "#9A7B62", fontWeight: "600" }}>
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
