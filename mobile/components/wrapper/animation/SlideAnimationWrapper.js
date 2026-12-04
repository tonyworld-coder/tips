import React, { useRef, useEffect } from "react";
import { View, Animated } from "react-native";

const SlideAnimationWrapper = ({ children, slideValue }) => {
  const slideAnim = useRef(new Animated.Value(slideValue)).current;

  // Start the slide animation on component mount
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0, // Change this value based on your layout
      duration: 900,
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  return (
    <View>
      <Animated.View
        style={{
          transform: [{ translateX: slideAnim }],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
};

export default SlideAnimationWrapper;
