import { StyleSheet, View } from "react-native";

function TransparentWrapper({ children }) {
  return <View style={styles.buttonContainer}>{children}</View>;
}

export default TransparentWrapper;

const styles = StyleSheet.create({
  buttonContainer: {
    // backgroundColor: "#ffff",
    padding: 30,
    borderRadius: 10,
    marginTop: 35,
    // opacity: 0.5,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
});
