import React, { useRef, useEffect } from "react";
import { View, Animated } from "react-native";

const PulseAnimationWrapper = ({
  children,
  scaleValue,
  scaleDuration,
  initialValue,
  initialDuration,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Function to start the pulse animation
  const startPulse = () => {
    scaleAnim.setValue(1); // Reset scale
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: scaleValue, // Scale up
          duration: scaleDuration,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: initialValue, // Scale back to original
          duration: initialDuration,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  useEffect(() => {
    startPulse(); // Start pulse animation on mount
  }, [scaleAnim]);

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
      }}
    >
      {children}
    </Animated.View>
  );
};

export default PulseAnimationWrapper;

