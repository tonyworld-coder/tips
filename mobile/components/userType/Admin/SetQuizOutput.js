import { useState, useRef } from "react";

import {
  ScrollView,
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";

import SetQuizAssembled from "./SetQuizAssembled";
import SetQuizYouTubeLink from "./SetQuizYouTubeLink";

const SetQuizOutput = ({ setIsSetQuiz }) => {
  const scrollViewRef = useRef(null);

  const [loading, setLoading] = useState(false);

  // Quiz dictionary / arrays of objects
  const [questions, setQuestions] = useState([
    { id: 1, question: "", options: ["", "", "", ""] },
    { id: 2, question: "", options: ["", "", "", ""] },
    { id: 3, question: "", options: ["", "", "", ""] },
    { id: 4, question: "", options: ["", "", "", ""] },
    { id: 5, question: "", options: ["", "", "", ""] },
  ]);

  // Youtube Video Link state
  const [quizVideoLink, setQuizVideoLink] = useState("");

  // Admin id and points state
  const [userId, setUserId] = useState("");
  const [points, setPoints] = useState("");

  // Fetch id and points from db to add point to admin on quiz set.
  const fetchAdminPointsFunc = async () => {
    const id = await AsyncStorage.getItem("id");
    const points = await AsyncStorage.getItem("points");

    setUserId(id);
    setPoints(points);
  };
  fetchAdminPointsFunc();

  // Updates the question text
  const handleQuestionChange = (id, value) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((item) =>
        item.id === id ? { ...item, question: value } : item
      )
    );
  };

  // Updates a specific options arrays
  const handleOptionChange = (questionId, index, value) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((item) =>
        item.id === questionId
          ? {
              ...item,
              options: item.options.map((option, i) =>
                i === index ? value : option
              ),
            }
          : item
      )
    );
  };

  // Empty all input fields function
  const emptyAllInputs = () => {
    setQuizVideoLink("");
    setQuestions([
      { id: 1, question: "", options: ["", "", "", ""] },
      { id: 2, question: "", options: ["", "", "", ""] },
      { id: 3, question: "", options: ["", "", "", ""] },
      { id: 4, question: "", options: ["", "", "", ""] },
      { id: 5, question: "", options: ["", "", "", ""] },
    ]);
  };

  // Reset quiz handler
  const resetQuizButton = () => {
    emptyAllInputs();
  };

  // Submit quiz handler & Validation
  const submitQuizButton = async () => {
    if (
      questions[0].question === "" ||
      questions[0].options[0] === "" ||
      questions[0].options[1] === "" ||
      questions[0].options[2] === "" ||
      questions[0].options[3] === ""
    ) {
      Alert.alert("Warning! 🚫", "First(1) input fields cannot be empty!");
    } else if (
      questions[1].question === "" ||
      questions[1].options[0] === "" ||
      questions[1].options[1] === "" ||
      questions[1].options[2] === "" ||
      questions[1].options[3] === ""
    ) {
      Alert.alert("Warning! 🚫", "Second(2) input fields cannot be empty!");
    } else if (
      questions[2].question === "" ||
      questions[2].options[0] === "" ||
      questions[2].options[1] === "" ||
      questions[2].options[2] === "" ||
      questions[2].options[3] === ""
    ) {
      Alert.alert("Warning! 🚫", "Third(3) input fields cannot be empty!");
    } else if (
      questions[3].question === "" ||
      questions[3].options[0] === "" ||
      questions[3].options[1] === "" ||
      questions[3].options[2] === "" ||
      questions[3].options[3] === ""
    ) {
      Alert.alert("Warning! 🚫", "Forth(4) input fields cannot be empty!");
    } else if (
      questions[4].question === "" ||
      questions[4].options[0] === "" ||
      questions[4].options[1] === "" ||
      questions[4].options[2] === "" ||
      questions[4].options[3] === ""
    ) {
      Alert.alert("Warning! 🚫", "Fifth(5) input fields cannot be empty!");
    } else if (quizVideoLink === "") {
      Alert.alert(
        "Warning! 🚫",
        "YouTube Video Link input field cannot be empty!"
      );
    } else {
      // Operation for Api post quiz to db
      setLoading(true);
      try {
        const response = await axios.post(
          "https://www.quizcash.com.ng/controllers/insertQuiz.php",
          {
            questions,
            quizVideoLink,
          }
        );
        if (response.data.status === "success") {
          Alert.alert("Success! ✅", response.data.message);
          emptyAllInputs();

          // Add point allowance to admin on quiz set
          const id = parseInt(userId, 10);
          const point = parseInt(points, 10) + 200;
          try {
            const response = await axios.post(
              "https://www.quizcash.com.ng/controllers/updatePoints.php",
              {
                id,
                point,
              }
            );
            if (response.data) {
              // Alert.alert("Successful! ✅", response.data.message);
              await AsyncStorage.removeItem("points");
              await AsyncStorage.setItem(
                "points",
                JSON.stringify(response.data.data.updatedPoints)
              );
            } else {
              Alert.alert("Error updating points! ❌", response.data.message);
            }
          } catch (error) {
            Alert.alert("Error! ❌", "Something went wrong. Please try again.");
          } finally {
            setLoading(false);
          }

          setTimeout(() => {
            setIsSetQuiz(false);
          }, 2000);
        } else {
          Alert.alert("Error! ❌", response.data.message);
        }
      } catch (error) {
        Alert.alert("Error! ❌", "Unable to connect to the server.");
      }
    }
  };

  return (
    <ScrollView>
      <View style={styles.rootContainer}>
        {/* Set Question & Option component assembled */}
        <ScrollView horizontal style={{ paddingBottom: 20 }}>
          <View style={styles.flexSetQuizContainer}>
            <SetQuizAssembled
              number={1}
              questionInput={questions[0].question}
              handleQuestionChange={handleQuestionChange}
              optionsInput={questions[0].options}
              handleOptionChange={handleOptionChange}
            />
            <SetQuizAssembled
              number={2}
              questionInput={questions[1].question}
              handleQuestionChange={handleQuestionChange}
              optionsInput={questions[1].options}
              handleOptionChange={handleOptionChange}
            />
            <SetQuizAssembled
              number={3}
              questionInput={questions[2].question}
              handleQuestionChange={handleQuestionChange}
              optionsInput={questions[2].options}
              handleOptionChange={handleOptionChange}
            />
            <SetQuizAssembled
              number={4}
              questionInput={questions[3].question}
              optionsInput={questions[3].options}
              handleQuestionChange={handleQuestionChange}
              handleOptionChange={handleOptionChange}
            />
            <SetQuizAssembled
              number={5}
              questionInput={questions[4].question}
              optionsInput={questions[4].options}
              handleQuestionChange={handleQuestionChange}
              handleOptionChange={handleOptionChange}
            />
          </View>

          {/* YouTube Video Link Component */}
          <SetQuizYouTubeLink
            quizVideoLink={quizVideoLink}
            setQuizVideoLink={setQuizVideoLink}
          />
        </ScrollView>

        {/* Set Quiz Buttons */}
        <View style={styles.paginationContainer}>
          <TouchableOpacity onPress={() => setIsSetQuiz(false)}>
            <FontAwesome name="arrow-left" size={30} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={resetQuizButton}>
            <FontAwesome6 name="arrow-rotate-left" size={30} color="#fff" />
          </TouchableOpacity>

          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <TouchableOpacity onPress={submitQuizButton} disabled={loading}>
              <FontAwesome name="send" size={30} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    padding: 20,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 40,
  },
  flexSetQuizContainer: {
    flexDirection: "row",
  },
});

export default SetQuizOutput;
