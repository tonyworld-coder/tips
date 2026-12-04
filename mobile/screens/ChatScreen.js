import { View, Image, StyleSheet } from "react-native";
import ScreenWrapper from "../components/wrapper/screens/ScreenWrapper";

function ChatScreen() {
  return (
    <ScreenWrapper>
      <View style={styles.imageContainer}>
        <Image
          source={require("../assets/images/comingSoon.webp")}
          style={styles.image}
        />
      </View>
    </ScreenWrapper>
  );
}

export default ChatScreen;

const styles = StyleSheet.create({
  imageContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
});
