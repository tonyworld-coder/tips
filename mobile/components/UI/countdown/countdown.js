import React, { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";

import AudioPlayer from "../audio/AudioPlayer";

const Countdown = () => {
  const [count, setCount] = useState(3);
  const [opacity] = useState(new Animated.Value(1));

  const audioPlayerRef = useRef(null);
  const [audioSound, setAudioSound] = useState(null);

  // play countdown to game sound
  const playCountdownSound = () => {
    setTimeout(() => {
      setAudioSound(require("../../../assets/audio/countdownBeep.mp3"));
    }, 100);

    setTimeout(() => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.playSound(); // Play the loaded sound
      }
    }, 300);
  };
  useEffect(() => {
    playCountdownSound();
  }, [audioSound]);

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => {
        // Start the fade-out animation
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }).start(() => {
          // Update the count after fade-out completes
          setCount((prevCount) => prevCount - 1);
          // Reset opacity for the next number
          opacity.setValue(1);
        });
      }, 1000); // Wait for 1 second before fading out

      return () => clearTimeout(timer);
    } else {
      // Countdown complete
      setTimeout(() => {
        setCount("");
      }, 1000);
    }
  }, [count, opacity]);

  return (
    <View style={styles.container}>
      {/* Audio sound player component */}
      <AudioPlayer ref={audioPlayerRef} soundFile={audioSound} />

      <Animated.View style={{ opacity }}>
        <Text style={styles.countText}>{count}</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  countText: {
    fontSize: 100,
    fontWeight: "bold",
    color: "#ffff",
  },
});

export default Countdown;
