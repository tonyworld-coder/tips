import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Dimensions,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import PulseAnimationWrapper from "../../components/wrapper/animation/PulseAnimationWrapper";

import { useNavigation } from "@react-navigation/native";

import Registration from "./Registration";
import ForgotPassword from "./ForgotPassword";
import ValidateOtp from "./ValidateOtp";

import * as Notifications from "expo-notifications";

const Login = () => {
  const navigation = useNavigation();

  const [loading, setLoading] = useState(false);
  const [isRegistration, setIsRegistration] = useState(false);
  const [isForgetPassword, setIsForgetPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  //   Passwords hide text
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);
  const [pushToken, setPushToken] = useState("");
  const [isStoreOtp, setStoreOtp] = useState(null);
  const [checkStoredOtpLoading, setCheckStoredOtpLoading] = useState(true);

  const handleLoginTime = async () => {
    const loginTime = Date.now();
    await AsyncStorage.setItem("loginTime", loginTime.toString());
    await AsyncStorage.setItem("storeLogin", "true");
  };

  //   Hide Password Handler
  const toggleHidePasswordHandler = () => {
    setIsPasswordHidden((prev) => !prev);
  };

  // Create new push notifications token
  useEffect(() => {
    const createTokenHandler = async () => {
      // Store push notification token
      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      setPushToken(pushTokenData.data);
    };
    createTokenHandler();
  }, []);

  // Create new push notifications token
  useEffect(() => {
    const checkStoredOtp = async () => {
      const fetchStoredOtp = await AsyncStorage.getItem("isStoredOtpValid");
      setStoreOtp(fetchStoredOtp);
      setCheckStoredOtpLoading(false);
    };
    checkStoredOtp();
  }, []);

  //   Login Api Handler
  const handleLogin = async () => {
    // Email Validation
    if (email == "") {
      Alert.alert("Warning! ❌", "Email input field cannot be empty.");
      return;
    }

    // Password Validation
    if (password == "") {
      Alert.alert("Warning! ❌", "Password field cannot be empty.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/auth/login.php",
        {
          email,
          password,
        }
      );
      if (response.data.status === "success") {
        // Alert.alert("Login successful! ✅", response.data.message);

        await AsyncStorage.setItem("id", JSON.stringify(response.data.data.id));
        await AsyncStorage.setItem("username", response.data.data.username);
        await AsyncStorage.setItem("email", response.data.data.email);
        await AsyncStorage.setItem("userType", response.data.data.userType);

        if (response.data.data.lastAirtimeWithdraw) {
          await AsyncStorage.setItem("airtimeLastWithdrawTime", response.data.data.lastAirtimeWithdraw);
        } else {
          await AsyncStorage.setItem("airtimeLastWithdrawTime", "null");
        }

        await AsyncStorage.setItem(
          "participated",
          response.data.data.participated
        );

        await AsyncStorage.setItem(
          "points",
          JSON.stringify(response.data.data.points)
        );
        if (response.data.data.image) {
          await AsyncStorage.setItem("image", response.data.data.image);
        } else {
          await AsyncStorage.setItem("image", "null");
        }

        // Compare and contrast token to validate and update with valid token
        try {
          const storedUserId = await AsyncStorage.getItem("id");
          const userId = parseInt(storedUserId, 10);
          const response = await axios.post(
            "https://www.quizcash.com.ng/notifications/fetchPushToken.php",
            {
              userId: userId,
            }
          );
          if (response.data.status === "success") {
            const fetchedUserPushToken = response.data.data[0].push_token;
            if (fetchedUserPushToken != pushToken) {
              const response = await axios.post(
                "https://www.quizcash.com.ng/notifications/updatePushToken.php",
                {
                  userId: userId,
                  pushToken: pushToken,
                }
              );
              if (response.data.status === "success") {
                console.log("Push token updated");
              } else {
                console.log("Push token not updated");
              }
            }
          } else {
            Alert.alert("Error", response.data.message);
          }
        } catch (error) {
          Alert.alert("Error! ❌", "Something went wrong. Please try again.");
        }

        handleLoginTime();
        setEmail("");
        setPassword("");
        navigation.replace("Tabs");
      } else {
        Alert.alert("Login Failed! ❌", response.data.message);
        setPassword("");
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  let content;
  content = (
    <View style={styles.container}>
      <Text style={styles.header}>Welcome Back!</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#ccc"
        value={email}
        onChangeText={(text) => setEmail(text)}
        keyboardType="email-address"
      />
      {/* Password Section */}
      <View>
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#ccc"
          value={password}
          onChangeText={(text) => setPassword(text)}
          secureTextEntry={isPasswordHidden}
        />
        <TouchableOpacity
          style={styles.hidePasswordIconBtn}
          onPress={toggleHidePasswordHandler}
        >
          <MaterialCommunityIcons
            name={isPasswordHidden ? "eye" : "eye-off"}
            size={40}
            color={isPasswordHidden ? "#fff" : "#ccc"}
          />
        </TouchableOpacity>
      </View>

      {/* Login Button */}
      <TouchableOpacity
        onPress={handleLogin}
        style={styles.authBtn}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <View style={styles.authButtonTextContainer}>
            <Text style={styles.authBtnTxt}>Login</Text>
            <MaterialCommunityIcons
              name="login"
              size={33}
              color="#fff"
              style={styles.authBtnIcon}
            />
          </View>
        )}
      </TouchableOpacity>
      {/* Auth Swap Button Section */}
      <View style={styles.authSwapFormContainer}>
        <Text style={styles.authSwapFormText}>Don't have an account yet?</Text>
        <PulseAnimationWrapper
          scaleValue={1.1}
          scaleDuration={500}
          initialValue={1}
          initialDuration={500}
        >
          <TouchableOpacity
            style={styles.authSwapBtn}
            onPress={() => setIsRegistration(true)}
          >
            <Text style={styles.authSwapBtnText}>Register</Text>
          </TouchableOpacity>
        </PulseAnimationWrapper>
      </View>

      {/* Forgot password section */}
      <View style={styles.forgotPasswordContainer}>
        <Text style={styles.forgotPasswordText}>Forgot Your Password?</Text>
        <TouchableOpacity onPress={() => setIsForgetPassword(true)}>
          <Text style={styles.forgotPasswordButtonText}>Reset Password</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  // Registration Content
  {
    isRegistration && (content = <Registration />);
  }
  // Forgot Password Content
  {
    isForgetPassword && (content = <ForgotPassword />);
  }
  // Forgot Password Content
  {
    isStoreOtp && (content = <ValidateOtp />);
  }
  // Check for otp valid loader
  {
    const { width, height } = Dimensions.get("window");
    checkStoredOtpLoading &&
      (content = (
        <View style={styles.maintenanceModeLoaderContainer}>
          <PulseAnimationWrapper
            scaleValue={1.1}
            scaleDuration={500}
            initialValue={1}
            initialDuration={500}
          >
            <Image
              source={require("../../assets/adaptive-icon.png")}
              style={{ width: width, height: height / 3 }}
              resizeMode="contain"
            />
          </PulseAnimationWrapper>
        </View>
      ));
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#ffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 15,
    marginBottom: 20,
    color: "#ffff",
    fontWeight: "bold",
    fontSize: 16,
    backgroundColor: "rgba(204, 204, 204, 0.1)",
  },
  authBtn: {
    backgroundColor: "#2c8efe",
    marginTop: 5,
    paddingVertical: 15,
    borderRadius: 3,
    elevation: 9,
  },
  authButtonTextContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  authBtnTxt: {
    color: "#ffff",
    textTransform: "uppercase",
    fontWeight: "bold",
    fontSize: 23,
  },
  authBtnIcon: {
    justifyContent: "center",
    alignSelf: "center",
  },
  authSwapFormContainer: {
    flexDirection: "row",
    marginTop: 13,
    justifyContent: "center",
  },
  authSwapFormText: {
    marginRight: 7,
    color: "#ffff",
    fontSize: 17,
  },
  authSwapBtn: {
    backgroundColor: "#2c8efe",
    paddingVertical: 12,
    paddingHorizontal: 23,
    borderRadius: 3,
    elevation: 9,
  },
  authSwapBtnText: {
    color: "#ffff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 18,
  },
  hidePasswordIconBtn: {
    position: "absolute",
    top: 5,
    right: 8,
  },
  forgotPasswordContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 13,
  },
  forgotPasswordText: {
    marginRight: 7,
    color: "#ffff",
    fontSize: 17,
  },
  forgotPasswordButtonText: {
    fontWeight: "bold",
    textAlign: "center",
    textDecorationLine: "underline",
    color: "#f7bc0c",
    fontSize: 17,
  },
});

export default Login;
