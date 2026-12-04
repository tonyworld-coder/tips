import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const ShakeAnimationWrapper = ({children}) => {
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startShake = () => {
      shakeAnimation.setValue(0); // Reset the animation

      // Define the shake animation sequence
      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnimation, {
            toValue: 10, // Move to the right
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: -10, // Move to the left
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: 5, // Move slightly to the right
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: -5, // Move slightly to the left
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: 0, // Return to the original position
            duration: 100,
            useNativeDriver: true,
          }),
        ]),
        { iterations: 1000 } // Number of times to loop the shake animation
      ).start(); // Start the animation loop
    };

    startShake(); // Start the shaking effect
  }, [shakeAnimation]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, { transform: [{ translateX: shakeAnimation }] }]}>
        {children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    minWidth: '100%',
  },
});

export default ShakeAnimationWrapper;
