import {View, Text, TouchableOpacity, ScrollView} from "react-native";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../hooks";
import {getData} from "../src/services/dataServices";
import { Datanew } from "../types/data";

export function Halaman() {
    const [news, setData] = useState<Datanew[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        const fetchNews = async () => {
          try {   
            const result = await getData;
            setData([]);
          } catch (error: any) {
            setErrorMsg(error.toString());
          } finally {
            setLoading(false);
          }
        };
        fetchNews();
     }, []);

    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color:   "#000", fontSize: 18, marginBottom: 20 }}>
                Current Theme: {}
            </Text>
        </View>
    )
};