import React, { useRef } from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const BounceAnimationWrapper = ({ children, bgColor, icon, onPress }) => {
  const bounceValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(bounceValue, {
      toValue: 1.2, // Scale up
      friction: 2, // Controls how bouncy it is
      tension: 160, // Controls how fast it bounces
      useNativeDriver: true, // Use native driver for better performance
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(bounceValue, {
      toValue: 1, // Scale back to original size
      friction: 2,
      tension: 160,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View
          style={[
            styles.button,
            bgColor,
            { transform: [{ scale: bounceValue }] },
          ]}
        >
          {children}
          <MaterialCommunityIcons name={icon} size={30} color="#ffff" />
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    padding: 20,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export default BounceAnimationWrapper;
