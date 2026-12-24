import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import * as Location from "expo-location";
import { Background } from "expo-router/build/react-navigation/index.js";

export default function LocationScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  async function getLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Alert", "Permission denied");
      return;
    }

    const currentLocation = await Location.getCurrentPositionAsync({});
    setLocation(currentLocation);
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Location / GPS</Text>
      <Pressable onPress={getLocation}>
        <Text>Ambil Lokasi</Text>
      </Pressable>

      {location && (
        <View>
          <Text>Latitude</Text>
          <Text>{location.coords.latitude}</Text>
          <Text>Longitude</Text>
          <Text>{location.coords.longitude}</Text>
          <Text>Accuracy</Text>
          <Text>{location.coords.accuracy} meter</Text>
        </View>
      )}
    </View>
  );
}

