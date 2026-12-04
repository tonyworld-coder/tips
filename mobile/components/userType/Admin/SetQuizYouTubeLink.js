import { View, Text, TextInput, StyleSheet } from "react-native";

const SetQuizYouTubeLink = ({ quizVideoLink, setQuizVideoLink }) => {
  return (
    <View style={styles.setQuizYouTubeLinkContainer}>
      <View>
        <Text style={styles.setQuizYouTubeLinkText}>YouTube Link!</Text>
      </View>
      <TextInput
        style={styles.setQuizYouTubeLinkInput}
        placeholder="Quiz YouTube Link"
        value={quizVideoLink}
        onChangeText={setQuizVideoLink}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  setQuizYouTubeLinkContainer: {
    width: 342,
    justifyContent: "center",
    alignItems: "center",
  },
  setQuizYouTubeLinkInput: {
    width: "100%",
    height: 45,
    borderRadius: 16,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderWidth: 2,
    justifyContent: "center",
    marginTop: 15,
    color: "#000",
    fontWeight: "bold",
  },
  setQuizYouTubeLinkText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffff",
  },
});

export default SetQuizYouTubeLink;
