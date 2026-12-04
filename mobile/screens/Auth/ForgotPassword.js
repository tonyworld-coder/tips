import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PulseAnimationWrapper from "../../components/wrapper/animation/PulseAnimationWrapper";
import Login from "./Login";
import ValidateOtp from "./ValidateOtp";

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [isOtpValid, setIsOtpValid] = useState(null);
  const [isLogin, setIsLogin] = useState(false);

  // Forgot Password Api & Form Validator Handler
  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert("Warning! ❌", "Please enter your email");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/auth/forgotPassword.php",
        {
          email,
        }
      );

      if (response.data.status === "success") {
        Alert.alert("Success! ✅", response.data.message);

        await AsyncStorage.setItem("id", JSON.stringify(response.data.data.id));
        await AsyncStorage.setItem("email", response.data.data.email);
        await AsyncStorage.setItem("isStoredOtpValid", "true");

        setEmail("");

      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Check if user initiated reset password/otp
  const checkIStoredOtpValidFunc = async () => {
    const checkIStoredOtpValid = await AsyncStorage.getItem("isStoredOtpValid");
    if (checkIStoredOtpValid) {
      setIsOtpValid(checkIStoredOtpValid);
    }
  };
  useEffect(() => {
    checkIStoredOtpValidFunc();

    const interval = setInterval(() => {
      checkIStoredOtpValidFunc();
    }, 3000);
    return () => {
      clearInterval(interval);
    };
  }, []);

  //   Initial component state
  let content = (
    <View style={styles.container}>
      <Text style={styles.header}>Forgot Password?</Text>
      <TextInput
        placeholder="Enter your email"
        placeholderTextColor="#ccc"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        style={styles.input}
      />
      {/* Forget Password Button */}
      <TouchableOpacity
        onPress={handleForgotPassword}
        style={styles.button}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <View style={styles.buttonTextContainer}>
            <Text style={styles.buttonTxt}>Send Reset Link</Text>
            <MaterialCommunityIcons
              name="send"
              size={33}
              color="#fff"
              style={styles.buttonIcon}
            />
          </View>
        )}
      </TouchableOpacity>

      {/* Auth Swap Button Section */}
      <View style={styles.authSwapFormContainer}>
        <Text style={styles.authSwapFormText}>Didn't forgot my password?</Text>
        <PulseAnimationWrapper
          scaleValue={1.1}
          scaleDuration={500}
          initialValue={1}
          initialDuration={500}
        >
          <TouchableOpacity
            style={styles.authSwapBtn}
            onPress={() => setIsLogin(true)}
          >
            <Text style={styles.authSwapBtnText}>Login</Text>
          </TouchableOpacity>
        </PulseAnimationWrapper>
      </View>
    </View>
  );

  // Redirect to OTP component when true
  if (isOtpValid != null) {
    content = <ValidateOtp />;
  }
  // Login Content
  {
    isLogin && (content = <Login />);
  }

  // Serve component view
  return content;
};

export default ForgotPassword;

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
  button: {
    backgroundColor: "#2c8efe",
    marginTop: 5,
    paddingVertical: 15,
    borderRadius: 3,
    elevation: 9,
  },
  buttonTextContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonTxt: {
    color: "#ffff",
    textTransform: "uppercase",
    fontWeight: "bold",
    fontSize: 23,
  },
  buttonIcon: {
    marginLeft: 5,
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
    paddingVertical: 10,
    paddingHorizontal: 29,
    borderRadius: 3,
    elevation: 9,
  },
  authSwapBtnText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16,
  },
});
