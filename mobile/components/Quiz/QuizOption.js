import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import AudioPlayer from "../UI/audio/AudioPlayer";

const Option = ({
  onPress,
  correctOption,
  option,
  currentOptionSelected,
  isOptionDisabled,
  isOptionActive,
  children,
}) => {
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  
  const audioPlayerRef = useRef(null);
  const [soundFile, setSoundFile] = useState(null);
  const [audioSound, setAudioSound] = useState(null);

  const shake = () => {
    // Reset the animated value
    shakeAnimation.setValue(0);

    // Create the shake animation
    Animated.timing(shakeAnimation, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      // Reset to original position after shake
      shakeAnimation.setValue(0);
    });
  };

  // Interpolate the animated value for shake effect
  const shakeTransform = shakeAnimation.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -20, 20, 10, 0],
  });

  // Option button click for the button background color check for correct and wrong answer 
  const checkOption = () => {
    return option === correctOption
      ? styles.optionIsCorrect
      : option === currentOptionSelected
      ? styles.optionIsWrong
      : styles.optionIsNull;
  };

  // Animation for option button click that determines correct and wrong answer
  const checkOptionForAnimation = () => {
    shake();
    {
      return option === correctOption
        ? [{ translateY: shakeTransform }]
        : option === currentOptionSelected
        ? [{ translateX: shakeTransform }]
        : [{ translateX: 0 }];
    }
  };

  useEffect(() => {
    const playAudioSound = () => {
      setTimeout(() => {
        if (audioPlayerRef.current) {
          audioPlayerRef.current.playLoadedSound();
        }
      }, 500);
    };

    const stopAudioSound = () => {
      audioPlayerRef.current.stopSound();
    };

    const audioCorrectSoundFunction = () => {
      stopAudioSound();

      setTimeout(() => {
        setAudioSound(require("../../assets/audio/correct.mp3"));
      }, 150);

      playAudioSound();
    };

    const audioWrongSoundFunction = () => {
      stopAudioSound();

      setTimeout(() => {
        setAudioSound(require("../../assets/audio/wrong.mp3"));
      }, 150);

      playAudioSound();
    };

    const AudioFunction = () => {
      if (isOptionActive) {
        {
          correctOption === currentOptionSelected
            ? audioCorrectSoundFunction()
            : audioWrongSoundFunction();
        }
      }
    };
    AudioFunction();
  }, [isOptionActive]);

  return (
    <Animated.View style={{ transform: checkOptionForAnimation() }}>
      {/* Audio sound player component */}
      <AudioPlayer ref={audioPlayerRef} soundFile={audioSound} />

      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.optionSelector, checkOption()]}
        onPress={onPress}
        disabled={isOptionDisabled}
      >
        <View style={styles.optionSelectorChild}>{children}</View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Option;

const styles = StyleSheet.create({
  optionSelector: {
    width: "100%",
    // height: 45,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 17,
    marginBottom: 15,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderWidth: 2,
    justifyContent: "center",
  },
  optionSelectorChild: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionIsCorrect: {
    borderColor: "green",
    backgroundColor: "rgba(0, 255, 0, 0.3)",
  },
  optionIsWrong: {
    borderColor: "red",
    backgroundColor: "rgba(255, 0, 0, 0.3)",
  },
  optionIsNull: {
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
});
