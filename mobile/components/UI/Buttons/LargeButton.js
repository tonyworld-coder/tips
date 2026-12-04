import { StyleSheet, Text, Pressable } from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import FadeInWrapper from "../../wrapper/animation/FadeInWrapper";
import PulseAnimationWrapper from "../../wrapper/animation/PulseAnimationWrapper";

function LargeButton({
  icon,
  children,
  bgColor,
  onPress,
  scaleValue,
  scaleDuration,
  initialValue,
  initialDuration,
}) {
  return (
    <FadeInWrapper>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          bgColor,
          pressed && styles.pressed,
        ]}
        onPress={onPress}
      >
        <Text style={styles.buttonText}>{children}</Text>
        <PulseAnimationWrapper
          scaleValue={scaleValue}
          scaleDuration={scaleDuration}
          initialValue={initialValue}
          initialDuration={initialDuration}
        >
          <MaterialCommunityIcons name={icon} size={30} color="#ffff" />
        </PulseAnimationWrapper>
      </Pressable>
    </FadeInWrapper>
  );
}

export default LargeButton;

const styles = StyleSheet.create({
  button: {
    paddingVertical: 25,
    paddingHorizontal: 15,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.75,
  },
});
