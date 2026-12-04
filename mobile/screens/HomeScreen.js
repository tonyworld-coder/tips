import { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Alert,
  Pressable,
  Linking,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from "react-native";
import moment from "moment-timezone";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import { GlobalStyles } from "../constants/styles";
import LargeButton from "../components/UI/Buttons/LargeButton";
import QuizOutput from "../components/Quiz/QuizOutput";
import ScreenWrapper from "../components/wrapper/screens/ScreenWrapper";
import TransparentWrapper from "../components/wrapper/elements/TransparentWrapper";
import SlideAnimationWrapper from "../components/wrapper/animation/SlideAnimationWrapper";
import FadeInWrapper from "../components/wrapper/animation/FadeInWrapper";
import DarkScreenWrapper from "../components/wrapper/screens/DarkScreenWrapper";
import JumpingAnimationWrapper from "../components/wrapper/animation/JumpAnimationWrapper.js";
import AudioPlayer from "../components/UI/audio/AudioPlayer";
import NextQuizCountdown from "../components/UI/countdown/NextQuizCountdown";
// Admin set quiz component
import AdminPage from "../components/userType/Admin/SetQuizOutput";
import { authEventEmitter } from "../components/utils/eventEmitter";

const HomeScreen = ({ route }) => {
  const navigation = useNavigation();

  const [isQuizVisible, setQuizVisible] = useState(null);
  const [isQuizFinished, setIsQuizFinished] = useState(false);
  const [score, setScore] = useState(0);

  const audioPlayerRef = useRef(null);
  const [audioSound, setAudioSound] = useState(null);

  const [participated, setParticipated] = useState(""); 
  
  const [hour, setHour] = useState("");
  // const [minute, setMinute] = useState("");
  // const [second, setSecond] = useState("");

  const [isSetQuiz, setIsSetQuiz] = useState(false);

  const [videoLink, setYouTubeLink] = useState(""); 

  // Stored Login & User Data State
  const [isLoggedIn, setIsLoggedIn] = useState("");
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [userType, setUserType] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [points, setPoints] = useState("");

  // Loading State
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [showPointsModal, setShowScoreModal] = useState(false);

  // Stored Login & User Data Function
  const isLoggedInFunc = async () => {
    const storeLogin = await AsyncStorage.getItem("storeLogin");
    const id = await AsyncStorage.getItem("id");
    const username = await AsyncStorage.getItem("username");
    const userType = await AsyncStorage.getItem("userType");
    const image = await AsyncStorage.getItem("image");
    const points = await AsyncStorage.getItem("points");
    const storeParticipated = await AsyncStorage.getItem("participated");

    setIsLoggedIn(storeLogin);
    setUserId(id);
    setUsername(username);
    setUserType(userType);
    setProfileImage(image);
    setPoints(points);
    setParticipated(storeParticipated);
  };
  // Call Login function on mount
  useEffect(() => {
    isLoggedInFunc();
  }, [isLoggedIn]);

  // Fetch stored user points
  const fetchStoredUserPoints = async () => {
    const points = await AsyncStorage.getItem("points");
    setPoints(points);
  };
  // Call Fetch stored user points function
  useEffect(() => {
    fetchStoredUserPoints();
  }, []);

  // Fetch user's last data update 
  const fetchUserDataLastUpdate = async () => {
    const username = await AsyncStorage.getItem("username");
    const image = await AsyncStorage.getItem("image");

    setUsername(username);
    setProfileImage(image);
  };

  // Fetch user's last data update 
  const fetchStoredQuizVisibility = async () => {
    const storeQuizVisibility = await AsyncStorage.getItem("storedQuizVisibility");

    setQuizVisible(storeQuizVisibility);
  };
  fetchStoredQuizVisibility();

  // Logout handler
  const logoutHandler = async () => {
    setLogoutLoading(true);
    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/auth/logout.php"
      );

      if (response.data.status === "success") {
        // Alert.alert("Logout successful! ✅", response.data.message);
        // await AsyncStorage.removeItem("loginTime");
        // await AsyncStorage.removeItem("storeLogin");
        // await AsyncStorage.removeItem("id");
        // await AsyncStorage.removeItem("username");
        // await AsyncStorage.removeItem("email");
        // await AsyncStorage.removeItem("userType");
        // await AsyncStorage.removeItem("image");
        // await AsyncStorage.removeItem("points");

        await AsyncStorage.multiRemove([
          "storeLogin",
          "loginTime",
          "id",
          "username",
          "email",
          "userType",
          "image",
          "points",
        ]);
        authEventEmitter.emit("logout");
        
        setTimeout(() => {
          navigation.replace("Login");
        }, 500);
      } else {
        Alert.alert("Logout Failed! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  };

  // Logout button
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View>
          {isLoggedIn && (
            <View>
              {logoutLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <TouchableOpacity
                  style={styles.logoutButton}
                  onPress={logoutHandler}
                >
                  <Text style={styles.logoutText}>Logout</Text>
                  <MaterialCommunityIcons
                    name="logout"
                    size={11}
                    color="#fff"
                    style={styles.logoutIcon}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      ),
    });
  }, [isLoggedIn]);

  // Get user participated handler
  const participatedHandler = async () => {
    const storeUserId = await AsyncStorage.getItem("id");
    const storedUserId = parseInt(storeUserId, 10);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/participated/getUserParticipatedData.php",
        {
          userId: storedUserId,
        }
      );

      if (response.data.status === "success") {
        const storeParticipated = response.data.data[0].participated;
        await AsyncStorage.setItem("participated", storeParticipated);
        setParticipated(storeParticipated);
      }
      // else {
      //   Alert.alert("Error! ❌", response.data.message);
      // }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    }
  };
  useEffect(() => {
    participatedHandler();
  }, []);

  // Check time function for displaying timer/countdown
  const checkTimeFunction = () => {
    const now = moment();
    const currentHour = now.hour();
    // const currentMinute = now.minute();
    // const currentSecond = now.second();

    setHour(currentHour);
    // setMinute(currentMinute);
    // setSecond(currentSecond);
  };
  useEffect(() => {
    checkTimeFunction();
  }, []);

  // Get session expiration upon login through AsyncStorage
  useFocusEffect(
    useCallback(() => {
      const interval = setInterval(() => {
        // fetch stored user's points call function
        fetchStoredUserPoints();

        // fetch user's last updated data call function
        fetchUserDataLastUpdate();

        // Participated call function
        participatedHandler();

        // Check time call function
        checkTimeFunction();

        // fetch user's quiz activated
        fetchStoredQuizVisibility();
        
      }, 3000);

      return () => {
        setScore(0);
        clearInterval(interval);
      };
    }, [])
  );

  // Fetch Quiz Youtube Video Link
  const fetchYouTubeLink = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        "https://www.quizcash.com.ng/controllers/fetchYouTubeLink.php"
      );

      if (response.data.status === "success") {
        const data = response.data.data[0].youTubeVideoLink;
        const youTubeLink = data;
        setYouTubeLink(youTubeLink);
      } else {
        Alert.alert("Error", response.data.message);
      }
    } catch (err) {
      Alert.alert("Error", "Unable to connect to the server."); // Handle network errors
    } finally {
      setLoading(false);
    }
  };
  // Call YouTube Link on mount
  useEffect(() => {
    fetchYouTubeLink();
  }, []);

  // Quiz YouTube link
  const youtubeVideoLink = videoLink;
  const watchHandler = () => {
    Linking.openURL(youtubeVideoLink).catch((err) =>
      console.error("An error occurred", err)
    );

    setTimeout(async() => {
      await AsyncStorage.setItem("storedQuizVisibility", "true");
    }, 3000);
  };

  // Info Button Handler
  const infoHandler = () => {
    Alert.alert(
      "NOTICE!",
      "Please endeavour to subscribe to our youtube channel if you haven't, that's how we keep staying in business. Plus, there's a robot in the app that detects and usher out users that haven't subscribed, and subscription is FREE!!! Thank you, and good luck! 👍"
    );
  };

  // Profile Image -> profile screen handler
  const profileImageNavigateHandler = () => {
    navigation.navigate("Profile", { screen: "ProfileScreen" });
  };

  // Trophy withdraw button -> wallet screen
  const homeNavigateHandler = () => {
    setScore(0);
    setIsQuizFinished(false);
    setShowScoreModal(false);
  };

  // Info Button Handler
  const withdrawNavigateHandler = () => {
    setScore(0);
    setShowScoreModal(false);
    setIsQuizFinished(false);
    navigation.navigate("Wallet", { screen: "WalletScreen" });
  };

  // Main Component view upon login
  let content;
  if (isLoggedIn) {
    // Show congratulatory message after quiz is finished
    const winLossTextStyle = () => {
      return score === 0
        ? styles.trophyLossTextStyle
        : styles.trophyWinTextStyle;
    };
    content = (
      <View style={styles.rootContainer}>
        {/* Finished quiz Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showPointsModal}
        >
          <DarkScreenWrapper>
            {/* Audio sound player component */}
            <AudioPlayer ref={audioPlayerRef} soundFile={audioSound} />
            <View style={styles.trophyHeaderContainer}>
              <SlideAnimationWrapper slideValue={-210}>
                <Text style={styles.trophyHeaderText}>
                  You got <Text>{score === 0 ? "lower" : "higher"}</Text> point
                  than{" "}
                  <Text style={winLossTextStyle()}>
                    {score === 0
                      ? "5"
                      : score === 1
                      ? "10"
                      : score === 2
                      ? "30"
                      : score === 3
                      ? "50"
                      : score === 4
                      ? "70"
                      : score === 5
                      ? "95"
                      : 0}
                    %
                  </Text>{" "}
                  of all users!
                </Text>
              </SlideAnimationWrapper>
              <SlideAnimationWrapper slideValue={210}>
                <Text style={styles.trophyHeader1}>
                  YOU{" "}
                  <Text style={winLossTextStyle()}>
                    {score === 0 ? "LOSS!" : "WON!"}
                  </Text>
                </Text>
              </SlideAnimationWrapper>
              <Text style={styles.trophyPointText}>
                POINTS:{" "}
                <Text style={styles.trophyPoint}>
                  {score === 0
                    ? 0
                    : score === 1
                    ? "50.00"
                    : score === 2
                    ? "100.00"
                    : score === 3
                    ? "150.00"
                    : score === 4
                    ? "200.00"
                    : score === 5
                    ? "300.00"
                    : NaN}
                </Text>
              </Text>
            </View>
            <View>
              {score === 0 ? (
                <Image
                  source={require("../assets/images/trophy.png")}
                  resizeMode="cover"
                  style={styles.trophyImage}
                />
              ) : (
                <JumpingAnimationWrapper toValue={-30}>
                  <Image
                    source={require("../assets/images/trophy.png")}
                    resizeMode="cover"
                    style={styles.trophyImage}
                  />
                </JumpingAnimationWrapper>
              )}
              <Image
                source={require("../assets/images/shine.png")}
                style={styles.trophyShine}
              />
            </View>
            <View style={styles.trophyButtonsContainer}>
              <TouchableOpacity
                style={styles.trophyButton}
                onPress={homeNavigateHandler}
              >
                <Text style={styles.trophyButtonText}>Home Page</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.trophyButton1}
                onPress={withdrawNavigateHandler}
              >
                <Text style={styles.trophyButton1Text}>Withdraw</Text>
              </TouchableOpacity>
            </View>
          </DarkScreenWrapper>
        </Modal>

        {/* User's details header section */}
        <View style={styles.profileImgContainer}>
          <Pressable
            style={({ pressed }) => pressed && styles.pressed}
            onPress={profileImageNavigateHandler}
          >
            {profileImage != "null" ? (
              <Image
                source={{ uri: `data:image/png;base64,${profileImage}` }}
                style={styles.image}
              />
            ) : (
              <Image
                source={require("../assets/images/personIcon.jpg")}
                style={styles.image}
              />
            )}
          </Pressable>
          <FadeInWrapper>
            <View style={styles.userPointContainer}>
              <FontAwesome
                name="trophy"
                size={24}
                color={GlobalStyles.colors.accent500}
              />
              <Text style={styles.text}>{points}.00</Text>
            </View>
          </FadeInWrapper>
        </View>

        {/* Username greetings */}
        <View>
          <FadeInWrapper>
            <Text style={styles.text1}>Hi!</Text>
          </FadeInWrapper>
          <SlideAnimationWrapper slideValue={300}>
            <Text style={styles.text1}>{username}</Text>
          </SlideAnimationWrapper>
        </View>

        {/* Start quiz button */}
        <TransparentWrapper>
          {/* User's Section */}
          {participated == "false" &&
            !((hour > 6 && hour < 8) || (hour > 18 && hour < 20)) &&
            userType === "user" && (
              <LargeButton
                bgColor={{
                  backgroundColor: "rgb(0, 123, 255)",
                  marginBottom: 20,
                }}
                onPress={watchHandler}
                icon="play-circle"
                scaleValue={1.5}
                scaleDuration={500}
                initialValue={1}
                initialDuration={500}
              >
                <Text style={styles.largeButtonTexts}>Question of the Day</Text>
              </LargeButton>
            )}

          {/* Set Quiz Button */}
          {/* Admin/sAdmin Section */}
          {(userType === "admin" || userType === "sAdmin") &&
            ((hour > 6 && hour < 8) || (hour > 18 && hour < 20)) && (
              <LargeButton
                bgColor={{ backgroundColor: "#007BFF", marginBottom: 20 }}
                onPress={() => setIsSetQuiz(true)}
                icon="note-text"
                scaleValue={1.5}
                scaleDuration={500}
                initialValue={1}
                initialDuration={500}
              >
                <Text style={styles.largeButtonTexts}>Set Quiz</Text>
              </LargeButton>
            )}

          {/* Show quiz remaining time countdown conditionally between users and admins */}
          {/* Users at participated */}
          {participated == "true" && userType === "user" && (
            <NextQuizCountdown />
          )}

          {/* Users at time due */}
          {participated == "false" &&
            userType === "user" &&
            ((hour > 6 && hour < 8) || (hour > 18 && hour < 20)) && (
              <NextQuizCountdown />
            )}

          {/* Admin/sAdmin at time not due */}
          {(userType === "admin" || userType === "sAdmin") &&
            !((hour > 6 && hour < 8) || (hour > 18 && hour < 20)) && (
              <NextQuizCountdown />
            )}

          {/* Info button */}
          <LargeButton
            icon="information"
            bgColor={{ backgroundColor: "#f7bc0c" }}
            onPress={infoHandler}
            scaleValue={1.5}
            scaleDuration={800}
            initialValue={1}
            initialDuration={800}
          >
            <Text style={styles.largeButtonTexts}>Information</Text>
          </LargeButton>
        </TransparentWrapper>
      </View>
    );
  }

  // Redirect to Quiz Page if button has been clicked and video been watched
  if (isQuizVisible != null) {
    content = (
      <QuizOutput
        setIsQuizFinished={setIsQuizFinished}
        setScore={setScore}
        score={score}
      />
    );
  }

  // sAdmin/Admin set quiz section
  if ((userType == "admin" || userType == "sAdmin") && isSetQuiz) {
    content = <AdminPage setIsSetQuiz={setIsSetQuiz} />;
  }

  // Play congratulatory sound function
  const finishedQuizWinSound = () => {
    setTimeout(() => {
      setAudioSound(require("../assets/audio/win.mp3"));
    }, 100);

    setTimeout(() => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.playSound();
      }
    }, 300);
  };

  // Play congratulatory sound if user is done with quiz and score is 1 and above
  if (isQuizFinished && score !== 0) {
    finishedQuizWinSound();
  }
  // Show if quiz is completed and finished
  useEffect(() => {
    if (isQuizFinished) {
      // TODO: Fetch user's point from db, and add up he/her current point to the db
      const updatePoints = async () => {
        let storeScore;
        if (score == 0) {
          storeScore = 0;
        } else if (score == 1) {
          storeScore = 50;
        } else if (score == 2) {
          storeScore = 100;
        } else if (score == 3) {
          storeScore = 150;
        } else if (score == 4) {
          storeScore = 200;
        } else if (score == 5) {
          storeScore = 300;
        }
        const id = parseInt(userId, 10);
        const point = storeScore + parseInt(points, 10);
        try {
          const response = await axios.post(
            "https://www.quizcash.com.ng/controllers/updatePoints.php",
            {
              id,
              point,
            }
          );

          if (response.data.status === "success") {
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
        }
      };
      updatePoints();

      setShowScoreModal(true);
    }
  }, [isQuizFinished]);

  return <ScreenWrapper>{content}</ScreenWrapper>;
};

export default HomeScreen;

const styles = StyleSheet.create({
  rootContainer: {
    padding: 24,
  },
  profileImgContainer: {
    marginBottom: 45,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  image: {
    width: 64,
    height: 70,
    resizeMode: "stretch",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#FFFFFF",
  },
  userPointContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  text: {
    color: "#ffff",
    marginLeft: 8,
    fontWeight: "bold",
    fontSize: 20,
  },
  text1: {
    color: "#ffff",
    fontWeight: "bold",
    fontSize: 25,
    marginBottom: 5,
  },
  largeButton: {
    marginBottom: 20,
  },
  pressed: {
    opacity: 0.75,
  },
  trophyHeaderText: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 15,
  },
  trophyHeaderContainer: {
    alignItems: "center",
  },
  trophyHeader1: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 60,
  },
  trophyPointText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 30,
  },
  trophyPoint: {
    color: "#f7bc0c",
  },
  trophyImage: {
    width: 350,
    height: 350,
    resizeMode: "cover",
  },
  trophyShine: {
    width: 350,
    height: 380,
    position: "absolute",
  },
  trophyButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  trophyButton: {
    backgroundColor: "transparent",
    borderColor: "#007BFF",
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 46,
  },
  trophyButton1: {
    backgroundColor: "#007BFF",
    paddingVertical: 14,
    paddingHorizontal: 47,
  },
  trophyButtonText: {
    color: "#007BFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  trophyButton1Text: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  trophyWinTextStyle: {
    color: "green",
  },
  trophyLossTextStyle: {
    color: "red",
  },
  logoutButton: {
    backgroundColor: "rgba(0, 0, 5, 0.2)",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 3,
    marginRight: 18,
    flexDirection: "row",
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
  },
  logoutIcon: {
    justifyContent: "center",
    alignSelf: "center",
    marginLeft: 2,
  },
  largeButtonTexts: {
    fontSize: 19,
  },
});
