import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

export default function CameraScreen() {
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  if (!permission) {
    return (
      <View>
        <Text>Memeriksa permission kamera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View>
        <Text>Aplikasi membutuhkan akses kamera</Text>
        <Pressable onPress={requestPermission}>
          <Text>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <CameraView facing={facing} style={styles.camera}/>
      <View>
        <Pressable onPress={toggleCameraFacing} style={styles.toggleButton}>
          <Text>Ganti Kamera</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  camera: {
    flex: 1,
  },
  toggleButton: {
    marginBottom: 50,
  },
});
