import { FontAwesome5 } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import type { AppMenu } from "../types";
import { dasboardStyles } from "../styles";

export const renderMenu = (features: AppMenu[]) => {
  return features.map((item) => {
    return (
      <TouchableOpacity
        key={item.title}
        style={dasboardStyles.menuItem}
        onPress={() => router.push(item.navigator as Href)}
      >
        <View style={dasboardStyles.iconContainer}>
          <FontAwesome5 name={item.iconName} size={28} color={item.iconColor} />
        </View>
        <Text style={dasboardStyles.menuText}>{item.title}</Text>
      </TouchableOpacity>
    );
  });
};