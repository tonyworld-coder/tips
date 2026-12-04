import { View, StyleSheet, ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

function ScreenWrapper({ children }) {
  return (
    <LinearGradient
      colors={["black", "#2d0689", "#200364"]}
      style={styles.rootContainer}
    >
      <ImageBackground
        source={require("../../../assets/images/background.png")}
        resizeMode="cover"
        style={styles.backgroundImage}
        imageStyle={styles.backgroundImageOpacity}
      >
        <View>{children}</View>
      </ImageBackground>
    </LinearGradient>
  );
}

export default ScreenWrapper;

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  backgroundImage: {
    flex: 1,
    justifyContent: 'center',
  },
  backgroundImageOpacity: {
    opacity: 0.1,
  },
});
