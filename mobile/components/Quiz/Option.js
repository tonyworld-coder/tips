import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";

const Option = ({
  onPress,
  correctOption,
  option,
  currentOptionSelected,
  isOptionDisabled,
  children,
}) => {
  const shakeAnimation = useRef(new Animated.Value(0)).current;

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

  // Option button click for the background for correct and wrong answer check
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

  return (
    <Animated.View style={{ transform: checkOptionForAnimation() }}>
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
    height: 45,
    borderRadius: 16,
    paddingHorizontal: 12,
    marginBottom: 20,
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
