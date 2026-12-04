import { useState } from "react";
import { StyleSheet, View, Text, Animated, TextInput } from "react-native";

const SetQuizQuestion = ({ number, questionInput, handleQuestionChange }) => {
    
  const [progress, setProgress] = useState(new Animated.Value(0));
  const progressAmin = progress.interpolate({
    // inputRange: [0, questions.length],
    inputRange: [0, 5],
    outputRange: ["0%", "100%"],
  });

  // Next Question progress bar Animation Handler
  const nextQuestionProgressBarAnimationHandler = () => {
    Animated.timing(progress, {
      toValue: number,
      duration: 500,
      useNativeDriver: false,
    }).start();
  };
  nextQuestionProgressBarAnimationHandler();

  return (
    <View style={styles.questionContainer}>
      <View style={styles.progressContainer}>
        <Animated.View style={[styles.progressBar, { width: progressAmin }]}>
          <View style={styles.progressBarCount}>
            <View style={styles.countContainer}>
              <Text style={styles.count}>{number}</Text>
              <Text style={styles.count}> / 5</Text>
            </View>
          </View>
        </Animated.View>
      </View>
      <TextInput
        style={styles.questionInput}
        placeholder="Question?"
        multiline={true}
        value={questionInput}
        onChangeText={(value) => handleQuestionChange(number, value)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  questionContainer: {
    marginTop: 30,
    marginBottom: 10,
    height: 180,
    borderRadius: 20,
    backgroundColor: "#fff",
    padding: 16,
    elevation: 9,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
  },
  progressContainer: {
    width: 70,
    height: 70,
    backgroundColor: "#ABD1C6",
    borderRadius: 50,
    alignItems: "center",
    overflow: "hidden",
    position: "absolute",
    top: -30,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#004643",
    alignSelf: "flex-end",
  },
  progressBarCount: {
    height: 58,
    width: 58,
    borderRadius: 50,
    backgroundColor: "#fff",
    position: "absolute",
    top: 6,
    right: 6.5,
    alignItems: "center",
    justifyContent: "center",
  },
  countContainer: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  count: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#004643",
  },
  questionInput: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    height: "60%",
    width: "100%",
    maxWidth: 310,
    lineHeight: 25,
  },
});

export default SetQuizQuestion;
