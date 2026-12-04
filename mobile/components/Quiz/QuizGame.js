import { useState, useEffect, useRef } from "react";

import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Option from "./QuizOption";
import CountdownProgressBar from "../UI/countdown/CountdownProgressBar";
import AudioPlayer from "../UI/audio/AudioPlayer";

const QuizGame = ({
  setCountdownCompleted,
  setStartGame,
  setIsQuizFinished,
  setScore,
  score,
}) => {
  // Fetch quizzes Api state management
  const [quizzes, setQuizzes] = useState([]); // State to store fetched data
  const [loading, setLoading] = useState(true); // State for loading indicator
  const [error, setError] = useState(null); // State to handle errors

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentOptionSelected, setCurrentOptionSelected] = useState(null);
  const [correctOption, setCorrectOption] = useState(null);
  const [isOptionDisabled, setIsOptionDisabled] = useState(false);

  const [showScoreModal, setShowScoreModal] = useState(false);
  const [progress, setProgress] = useState(new Animated.Value(0));
  const progressAmin = progress.interpolate({
    inputRange: [0, quizzes.length],
    outputRange: ["0%", "100%"],
  });
  const countdownProgressBarRef = useRef();
  const [isOptionSelected, setIsOptionSelected] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [isOptionActive, setIsOptionActive] = useState(false);

  // Quiz sounds state management
  const audioPlayerRef = useRef(null);
  const [audioSound, setAudioSound] = useState(null);
  const [isSoundPlaying, setIsSoundPlaying] = useState(true);

  // User id state
  const [id, setId] = useState("");

  // Fetch user's id for updating user's participation
  useEffect(() => {
    const fetchUserDetails = async () => {
      const storedId = await AsyncStorage.getItem("id");
      setId(storedId);
    };
    fetchUserDetails();
  }, []);

  // Function for Api fetch quizzes from db
  const fetchQuizzes = async () => {
    try {
      const response = await axios.get(
        "https://www.quizcash.com.ng/controllers/fetchQuiz.php"
      );

      if (response.data.status === "success") {
        const rawData = response.data.data;
        const processedData = rawData.map((item) => [item.questions]); // Extract only the values
        setQuizzes(processedData.flat(2));
      } else {
        setError(response.data.message); // Handle server errors
      }
    } catch (err) {
      setError("Failed to fetch quizzes. Please try again later."); // Handle network errors
    } finally {
      setLoading(false); // Stop the loading indicator
    }
  };
  // Call fetch quizzes Api on mount
  useEffect(() => {
    fetchQuizzes();
  }, []);

  // Loop and play background quiz game
  useEffect(() => {
    setTimeout(() => {
      setAudioSound(require("../../assets/audio/quizSound.mp3"));
    }, 500);

    setTimeout(() => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.playLoadedSound(); // Play the loaded sound
        audioPlayerRef.current.setLooping(true); // Enable looping
      }
    }, 1000);
  }, [!loading]);

  // Countdown progress bar forward ref call function
  const callStartCountdown = () => {
    if (countdownProgressBarRef.current) {
      countdownProgressBarRef.current.startCountdown(); // Call the method from the child
    }
  };

  // Run countdown on component mount once
  useEffect(() => {
    setTimeout(() => {
      callStartCountdown();
    }, 300);
  }, [!loading]);

  // Next Question progress bar Animation Handler
  const nextQuestionProgressBarAnimationHandler = () => {
    Animated.timing(progress, {
      toValue: currentQuestionIndex + 2,
      duration: 500,
      useNativeDriver: false,
    }).start();
  };

  // Set user participated handler
  const participatedHandler = async () => {
    const userId = parseInt(id, 10);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/participated/setUserToParticipated.php",
        {
          userId: userId,
        }
      );

      if (response.data.status === "success") {
        // Alert.alert("Success! ✅", response.data.message);
        const storeParticipated = JSON.stringify(
          response.data.data.participated
        );
        await AsyncStorage.setItem("participated", storeParticipated);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    }
  };

  // Quiz Completed Operation Handler
  const quizCompletedHandler = () => {
    setShowScoreModal(true);
    participatedHandler();
    setTimeout(async () => {
      setStartGame(false);
      setCountdownCompleted(0);
      await AsyncStorage.removeItem("storedQuizVisibility");
      setIsQuizFinished(true);
      setShowScoreModal(false);
    }, 5000);
  };

  // Fisher-Yates Shuffle Function for Quiz Options
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]]; // Swap elements
    }
    return array;
  };

  const currentOptions = quizzes[currentQuestionIndex]?.options;

  let shuffledArray = [];
  if (Array.isArray(currentOptions)) {
    shuffledArray = shuffleArray([...currentOptions]);
  }

  // Mount and rerun shuffled options
  useEffect(() => {
    setShuffledOptions(shuffledArray);
  }, [quizzes, currentQuestionIndex]);

  // Rerun countdown every 15 secs
  let intervalId;
  useEffect(() => {
    intervalId = setInterval(() => {
      if (currentQuestionIndex < quizzes?.length - 1 && !isOptionSelected) {
        callStartCountdown();
        setCurrentQuestionIndex((prevQues) => prevQues + 1);
        clearInterval(intervalId);
        nextQuestionProgressBarAnimationHandler();
      } else {
        setIsOptionDisabled(true);
        quizCompletedHandler();
      }
    }, 1000 * 15.5);

    return () => {
      clearInterval(intervalId);
    };
  }, [currentQuestionIndex, quizzes, isOptionSelected]);

  // Function for quiz option on selected
  const quizOptionSelectedHandler = () => {
    setTimeout(() => {
      setIsOptionActive(false);
    }, 2500);

    setTimeout(() => {
      if (currentQuestionIndex < quizzes?.length - 1) {
        nextQuestionProgressBarAnimationHandler();
        setCurrentQuestionIndex((prevQuestion) => prevQuestion + 1);
        setIsOptionDisabled(false);
        setIsOptionSelected(false);
        callStartCountdown();
      } else {
        setIsOptionDisabled(true);
        quizCompletedHandler();
      }
    }, 3000);
  };

  let currentQuestion = quizzes[currentQuestionIndex];

  // Option selected function
  const optionHandler = (selectedOption) => {
    let correctOption = currentQuestion?.options[0];
    setCurrentOptionSelected(selectedOption);
    setCorrectOption(correctOption);
    setIsOptionDisabled(true);
    setIsOptionSelected(true);
    setIsOptionActive(true);

    if (selectedOption === correctOption) {
      setScore(score + 1);
    }

    quizOptionSelectedHandler();
  };

  // Send user back to homepage after quiz if pressed
  const sendBackToHomeHandler = () => {
    participatedHandler();
    setTimeout(async () => {
      setStartGame(false);
      setCountdownCompleted(0);
      await AsyncStorage.removeItem("storedQuizVisibility");
      setIsQuizFinished(true);
      setShowScoreModal(false);
    }, 1000);
  };

  // Toggle quiz background sound
  const toggleQuizSound = () => {
    if (audioPlayerRef.current) {
      setIsSoundPlaying((prevState) => !prevState);

      {
        isSoundPlaying
          ? audioPlayerRef.current.pauseSound()
          : audioPlayerRef.current.playSound();
      }
    }
  };

  return (
    <View>
      {loading ? (
        <ActivityIndicator size="large" color="#ffff" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <ScrollView>
          <View style={styles.rootContainer}>
            {/* Audio sound player component */}
            <AudioPlayer ref={audioPlayerRef} soundFile={audioSound} />

            {/* End Quiz Modal */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={showScoreModal}
            >
              <View style={styles.modalOuterContainer}>
                <View style={styles.modalInnerContainer}>
                  <Text style={{ fontSize: 30, fontWeight: "bold" }}>
                    {score === quizzes?.length
                      ? "Top Notch!"
                      : score > quizzes?.length / 2
                      ? "Amazing!"
                      : "Oops!"}
                  </Text>
                  <View style={styles.modalScoreContainer}>
                    <Text
                      style={{
                        fontSize: 30,
                        color: score > quizzes?.length / 2 ? "green" : "red",
                      }}
                    >
                      {score}
                    </Text>
                    <Text style={{ fontSize: 20, color: "black" }}>
                      / {quizzes?.length}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={sendBackToHomeHandler}
                    style={styles.modalButtonContainer}
                  >
                    <Text style={styles.modalButtonText}>Back to Home</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            {/* Countdown Progress Bar */}
            <CountdownProgressBar ref={countdownProgressBarRef} />

            {/* Toggle background sound */}
            <TouchableOpacity
              onPress={toggleQuizSound}
              style={styles.toggleSoundIconButton}
            >
              <MaterialCommunityIcons
                name={isSoundPlaying ? "volume-high" : "volume-off"}
                size={50}
                color="#fff"
              />
            </TouchableOpacity>

            {/* Current question progress bar */}
            <View style={styles.progressContainer}>
              <Animated.View
                style={[styles.progressBar, { width: progressAmin }]}
              >
                <View style={styles.progressBarCount}>
                  <View style={styles.countContainer}>
                    <Text style={styles.count}>
                      {currentQuestionIndex + 1}{" "}
                    </Text>
                    <Text style={styles.count}>/ {quizzes?.length}</Text>
                  </View>
                </View>
              </Animated.View>
            </View>

            {/* Game Question Section */}
            <View style={styles.questionContainer}>
              <Text style={styles.questionText}>
                {currentQuestion?.question}
              </Text>
            </View>

            {/* Game Options Section */}
            <View style={styles.optionsContainer}>
              {shuffledOptions?.map((option) => (
                <Option
                  key={option}
                  onPress={() => optionHandler(option)}
                  correctOption={correctOption}
                  option={option}
                  currentOptionSelected={currentOptionSelected}
                  isOptionDisabled={isOptionDisabled}
                  questions={quizzes}
                  currentQuestionIndex={currentQuestionIndex}
                  isOptionActive={isOptionActive}
                >
                  <Text style={{ fontWeight: "bold", width: "90%" }}>
                    {option}
                  </Text>
                  {option === correctOption ? (
                    <View
                      style={[
                        styles.optionIconContainer,
                        styles.optionIconCorrect,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="check"
                        style={styles.optionIcon}
                      />
                    </View>
                  ) : option == currentOptionSelected ? (
                    <View
                      style={[
                        styles.optionIconContainer,
                        styles.optionIconWrong,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="close"
                        style={styles.optionIcon}
                      />
                    </View>
                  ) : null}
                </Option>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default QuizGame;

const styles = StyleSheet.create({
  rootContainer: {
    padding: 20,
  },
  questionContainer: {
    marginTop: 60,
    height: 170,
    borderRadius: 20,
    backgroundColor: "#fff",
    padding: 16,
    zIndex: 1,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
  },
  questionText: {
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 25,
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
  progressContainer: {
    width: 70,
    height: 70,
    backgroundColor: "#ABD1C6",
    borderRadius: 50,
    alignSelf: "center",
    overflow: "hidden",
    zIndex: 10,
    elevation: 10,
    position: "absolute",
    top: 80,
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
  optionsContainer: {
    marginTop: 30,
    width: "100%",
  },
  optionIcon: {
    color: "#fff",
    fontSize: 20,
  },
  optionIconContainer: {
    width: 30,
    height: 30,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  optionIconCorrect: {
    backgroundColor: "green",
  },
  optionIconWrong: {
    backgroundColor: "red",
  },
  modalOuterContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalInnerContainer: {
    backgroundColor: "#fff",
    width: "90%",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  modalScoreContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  modalButtonContainer: {
    backgroundColor: "#3e04c3",
    padding: 20,
    width: "100%",
    borderRadius: 20,
  },
  modalButtonText: {
    textAlign: "center",
    color: "white",
    fontSize: 20,
  },
  toggleSoundIconButton: {
    position: "absolute",
    top: 53,
    right: 20,
  },
});
