import React, { useState } from "react";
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
import ResetPassword from "./ResetPassword";

import Login from "./Login";
import PulseAnimationWrapper from "../../components/wrapper/animation/PulseAnimationWrapper";

const ValidateOtp = ({ setIsForgotPassword }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isResetPassword, setIsResetPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(false);

  // Fetch user email from AsyncStorage
  const fetchEmail = async () => {
    const storedEmail = await AsyncStorage.getItem("email");
    setEmail(storedEmail);
  };
  fetchEmail();

  // Forgot Password Api & Form Validator Handler
  const handleValidateOtp = async () => {
    if (otp == "") {
      Alert.alert("Warning! ❌", "OTP input field cannot be empty.");
      return;
    }

    if (otp.length !== 6 || isNaN(otp)) {
      Alert.alert("Warning! ❌", "OTP must be a 6-digit number.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/auth/validateOtp.php",
        {
          email,
          otp,
        }
      );

      if (response.data.status === "success") {
        // Alert.alert("Success! ✅", response.data.message);

        await AsyncStorage.removeItem("isStoredOtpValid");
        setOtp("");
        setIsResetPassword(true);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cancelValidOtpFunc = async () => {
    await AsyncStorage.removeItem("isStoredOtpValid");
    setIsLogin(true);
  }

  //   Initial component state
  let content = (
    <View style={styles.container}>
      <Text style={styles.header}>Verify Your OTP!</Text>
      <TextInput
        placeholder="Enter OTP"
        placeholderTextColor="#ccc"
        value={otp}
        onChangeText={setOtp}
        // keyboardType="numeric"
        style={styles.input}
      />

      {/* Verify OTP Button */}
      <TouchableOpacity
        onPress={handleValidateOtp}
        style={styles.button}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <View style={styles.buttonTextContainer}>
            <Text style={styles.buttonTxt}>Send OTP</Text>
            <MaterialCommunityIcons
              name="send"
              size={23}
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
            onPress={cancelValidOtpFunc}
          >
            <Text style={styles.authSwapBtnText}>Login</Text>
          </TouchableOpacity>
        </PulseAnimationWrapper>
      </View>
    </View>
  );

  //   Redirect to OTP form when true
  if (isResetPassword) {
    content = <ResetPassword setIsForgotPassword={setIsForgotPassword} />;
  }

  // Login Content
  {
    isLogin && (content = <Login />);
  }

  return content;
};

export default ValidateOtp;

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
    textAlign: "center",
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
    fontSize: 18,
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
