import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import Login from "./Login";

const ResetPassword = ({
  // setIsForgotPassword,
  setIsChangePassword,
  isChangePassword,
}) => {
  // const navigation = useNavigation();

  // Loading State
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(false);

  // Form TextInputs States
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Passwords hide text state
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);
  const [isConfirmPasswordHidden, setIsConfirmPasswordHidden] = useState(true);

  // User id state
  const [id, setId] = useState("");

  // Fetch user's id for resetting password
  useEffect(() => {
    const fetchUserDetails = async () => {
      const storedId = await AsyncStorage.getItem("id");
      setId(storedId);
    };
    fetchUserDetails();
  }, []);

  // Reset Password Api & Validation
  const handleResetPassword = async () => {
    if (newPassword == "") {
      Alert.alert("Warning! ❌", "New Password field cannot be empty.");
      return;
    } else if (newPassword.length < 6) {
      Alert.alert(
        "Warning! ❌",
        "Oops! Passwords should be at least 6 characters long. Please try again."
      );
      return;
    }

    if (confirmPassword == "") {
      Alert.alert("Warning! ❌", "Confirm Password field cannot be empty.");
      return;
    } else if (newPassword !== confirmPassword) {
      Alert.alert("Warning! ❌", "Passwords does not match!");
      return;
    }

    // Handle password reset API call here and change new password
    setLoading(true);
    const userId = parseInt(id, 10);
    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/auth/resetPassword.php",
        {
          userId,
          newPassword,
        }
      );
      if (response.data.status === "success") {
        Alert.alert("Password Changed! ✅", response.data.message);

        setNewPassword("");
        setConfirmPassword("");

        if (isChangePassword) {
          setIsChangePassword(false);
        } else {
          // Coming from ForgotPassword
          setIsLogin(true);
        }

        // navigation.navigate("Home", { screen: "HomeScreen" });
      } else {
        Alert.alert("Password Reset Failed! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  //   Hide Password Handler
  const toggleHidePasswordHandler = () => {
    setIsPasswordHidden((prev) => !prev);
  };

  //   Hide Confirm Password Handler
  const toggleHideConfirmPasswordHandler = () => {
    setIsConfirmPasswordHidden((prev) => !prev);
  };

  let content;
  content = (
    <View style={styles.container}>
      <Text style={styles.header}>Enter your new password:</Text>

      {/* Password Section */}
      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="New Password"
          placeholderTextColor="#ccc"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry={isPasswordHidden}
          style={styles.input}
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

      {/* Confirm Password Section */}
      <View>
        <TextInput
          placeholder="Confirm Password"
          placeholderTextColor="#ccc"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={isConfirmPasswordHidden}
          style={styles.input}
        />
        <TouchableOpacity
          style={styles.hidePasswordIconBtn}
          onPress={toggleHideConfirmPasswordHandler}
        >
          <MaterialCommunityIcons
            name={isConfirmPasswordHidden ? "eye" : "eye-off"}
            size={40}
            color={isConfirmPasswordHidden ? "#fff" : "#ccc"}
          />
        </TouchableOpacity>
      </View>

      {/* Submit form button section */}
      <TouchableOpacity
        onPress={handleResetPassword}
        style={styles.button}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <View style={styles.buttonTextContainer}>
            <Text style={styles.buttonTxt}>Reset Password</Text>
            <MaterialCommunityIcons
              name="lock-reset"
              size={33}
              color="#fff"
              style={styles.buttonIcon}
            />
          </View>
        )}
      </TouchableOpacity>

      {isChangePassword && (
        <TouchableOpacity
          style={styles.profileBackButton}
          onPress={() => setIsChangePassword(false)}
        >
          <FontAwesome5
            name="arrow-alt-circle-left"
            size={19}
            color="#fff"
            // style={styles.buttonIcon}
          />
          <Text style={styles.profileBackButtonText}>Back</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // Login Content
  {
    isLogin && (content = <Login />);
  }

  return content;
};

export default ResetPassword;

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
  hidePasswordIconBtn: {
    position: "absolute",
    top: 5,
    right: 8,
  },
  profileBackButton: {
    width: "30%",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#2c8efe",
    borderRadius: 7,
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  profileBackButtonText: {
    color: "#ffff",
    fontWeight: "bold",
    marginLeft: 5,
  },
});
