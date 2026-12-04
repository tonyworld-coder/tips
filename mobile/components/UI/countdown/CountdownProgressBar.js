import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";

const CountdownProgressBar = forwardRef((props, ref) => {
  const timerDuration = 15;
  const [timeLeft, setTimeLeft] = useState(timerDuration); // Duration in seconds
  const [isRunning, setIsRunning] = useState(false);
  const animatedValue = useRef(new Animated.Value(1)).current; // Start fully filled

  useEffect(() => {
    let timer;
    let animation;

    if (isRunning && timeLeft > 0) {
      // Start the animation
      animation = Animated.timing(animatedValue, {
        toValue: 0, // Animate to empty
        duration: timeLeft * 1000, // Duration of the animation in milliseconds
        useNativeDriver: false,
      });

      animation.start();

      // Countdown timer
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer); // Clear the interval when time runs out
            setIsRunning(false); // Stop the countdown
            return 0; // Set time left to 0
          }
          return prev - 1; // Decrement the time left
        });
      }, 1000);
    } 

    // Cleanup
    return () => {
      clearInterval(timer);
      if (animation) animation.stop(); // Stop animation on cleanup
    };
  }, [isRunning, timeLeft]);

  const startCountdown = () => {
    setIsRunning(true);
    setTimeLeft(timerDuration); // Reset time left
    animatedValue.setValue(1); // Reset animation value
  };

  useImperativeHandle(ref, () => ({
    startCountdown, // Expose the function to the parent
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.timerText}>{timeLeft}s</Text>
      <View style={styles.progressBar}>
        <Animated.View
          style={{
            ...styles.progressFill,
            width: animatedValue.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"], // Fill from 0% to 100%
            }),
          }}
        >
        </Animated.View>
          
      </View>
      {/* <Button title="Start Countdown" onPress={startCountdown} /> */}
    </View>
  );
});

const styles = StyleSheet.create({
  timerText: {
    fontSize: 24,
    position: 'absolute',
    left: '46%',
    zIndex: 1,
  },
  progressBar: {
    height: 30,
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 20,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#3b5998", 
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
});

export default CountdownProgressBar;
