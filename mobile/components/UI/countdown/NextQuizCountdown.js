import { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { FontAwesome } from "@expo/vector-icons";
import moment from "moment-timezone";
import JumpingAnimationWrapper from "../../wrapper/animation/JumpAnimationWrapper";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Push notifications import
import * as Notifications from "expo-notifications";

// Push Notifications setup
Notifications.setNotificationHandler({
  handleNotification: async () => {
    return {
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowAlert: true,
    };
  },
});

// Utility function to get the next 8 AM or 8 PM based on the current time zone
const getNextQuizTime = () => {
  const now = moment(); // Current time using Moment.js
  const currentHour = now.hour();

  let nextQuizTime = moment(now); // Start with current moment

  // If current time is before 8 AM today
  if (currentHour < 8) {
    nextQuizTime.set("hour", 8).set("minute", 0).set("second", 0); // Set to 8:00 AM today
  }
  // If current time is between 8 AM and 8 PM
  else if (currentHour >= 8 && currentHour < 20) {
    nextQuizTime.set("hour", 20).set("minute", 0).set("second", 0); // Set to 8:00 PM today
  }
  // If current time is after 8 PM, set it for 8 AM the next day
  else {
    nextQuizTime.add(1, "day").set("hour", 8).set("minute", 0).set("second", 0); // Set to 8:00 AM next day
  }

  return nextQuizTime;
};

const NextQuizCountdown = () => {
  const [timeRemaining, setTimeRemaining] = useState("");
  const [nextQuizTime, setNextQuizTime] = useState(getNextQuizTime());
  const [progress, setProgress] = useState(100); // Start with full progress
  const [participated, setParticipated] = useState("");

  // Get user participated handler
  const participatedHandler = async () => {
    const storeParticipated = await AsyncStorage.getItem("participated");
    setParticipated(storeParticipated);
    // console.log(storeParticipated);
  };
  participatedHandler();

  // Local / in app push notifications format
  const ScheduleNotificationHandler = () => {
    Notifications.scheduleNotificationAsync({
      content: {
        title: "Tips Alert!",
        body: "The quiz section began at 8:00.",
      },
      trigger: {
        seconds: 5,
      },
    });
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      const now = moment(); // Current time using Moment.js
      const timeDiff = nextQuizTime.diff(now); // Difference in milliseconds

      // Calculate remaining time in hours, minutes, and seconds
      const duration = moment.duration(timeDiff);
      const hours = duration.hours();
      const minutes = duration.minutes();
      const seconds = duration.seconds();

      // Calculate percentage of time remaining
      const totalTime = nextQuizTime.diff(moment().startOf("day")); // Total time from midnight to next quiz time
      const timeElapsed = totalTime - timeDiff;
      const progressPercentage = Math.max(
        0,
        Math.min(100, (timeElapsed / totalTime) * 100)
      );

      // setRemainingQuizTime(progressPercentage);

      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
      setProgress(progressPercentage);

      // If the countdown reaches zero, set the next quiz time
      if (timeDiff <= 0) {
        setNextQuizTime(getNextQuizTime());

        // Remove participated from user when countdown is over.
        await AsyncStorage.setItem("participated", "false");
        ScheduleNotificationHandler();
      }
    }, 1000);

    // Cleanup on component unmount
    return () => clearInterval(interval);
  }, [nextQuizTime]);

  return (
    <View>
      <Text style={styles.startQuizText}>Next Quiz Starts in</Text>

      <View style={styles.loaderContainer}>
        {/* Arrow down countdown pointer */}
        <View style={styles.arrowDownPointerContainer}>
          <JumpingAnimationWrapper toValue={-7}>
            <FontAwesome
              name="arrow-down"
              size={40}
              color="white"
              style={styles.arrowDownPointer}
            />
          </JumpingAnimationWrapper>
        </View>

        {/* Circular Progress Loader */}
        <Svg height="80" width="100" viewBox="0 0 100 100">
          <Circle
            cx="50"
            cy="50"
            r="45"
            stroke="#e6e6e6"
            strokeWidth="5"
            fill="none"
          />
          <Circle
            cx="50"
            cy="50"
            r="45"
            stroke="#4caf50" // Color of the loader
            strokeWidth="5"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${(1 - progress / 100) * 2 * Math.PI * 45}`}
            strokeLinecap="round"
          />
        </Svg>
      </View>

      <Text style={styles.countdownText}>{timeRemaining}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  startQuizText: {
    fontSize: 20,
    color: "white",
    fontWeight: "bold",
    alignSelf: "center",
  },
  loaderContainer: {
    alignItems: "center",
    marginVertical: 10,
  },
  arrowDownPointer: {
    alignSelf: "center",
  },
  arrowDownPointerContainer: {
    position: "absolute",
    top: 25,
  },
  countdownText: {
    fontSize: 24,
    color: "white",
    fontWeight: "bold",
    marginBottom: 10,
    alignSelf: "center",
  },
});

export default NextQuizCountdown;
