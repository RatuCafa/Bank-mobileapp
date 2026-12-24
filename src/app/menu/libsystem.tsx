import { View, Text, Pressable, TouchableOpacity } from "react-native"
import { router } from "expo-router";

export default function DasboardPage() {
    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <TouchableOpacity onPress={() => router.push("./location")}>
                <Text>Lokasi</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("./camera")}>
                <Text>Camera</Text>
            </TouchableOpacity>
        </View>
    )
}

//202410270110444