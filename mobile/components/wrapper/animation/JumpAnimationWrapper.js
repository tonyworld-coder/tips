import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Pressable } from "react-native";

const JumpingAnimationWrapper = ({ children, toValue, addFlex }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startJump = () => {
      animatedValue.setValue(0); // Reset to start position

      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: toValue, // Move up
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0, // Move back down
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => startJump()); // Loop the animation
    };

    startJump();
  }, [animatedValue]);

  return (
    <Pressable style={[styles.container, addFlex && styles.addFlex]}>
      <Animated.View
        style={[styles.box, { transform: [{ translateY: animatedValue }] }]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    justifyContent: 'center',
  },
  addFlex: {
    flex: 1,
  },
  box: {
    minWidth: '100%',
  },
});

export default JumpingAnimationWrapper;
