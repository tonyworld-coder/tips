import { View, StyleSheet } from "react-native";

function DarkScreenWrapper({ children }) {
  return <View style={styles.container}>{children}</View>;
}

export default DarkScreenWrapper;

const styles = StyleSheet.create({
  container: {
    height: "100%",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
  },
});
