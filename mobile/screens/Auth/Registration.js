import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import axios from "axios";
import * as Notifications from "expo-notifications";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";

import AsyncStorage from "@react-native-async-storage/async-storage";
import DeviceInfo from "react-native-device-info";
// import * as Application from "expo-application";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import PulseAnimationWrapper from "../../components/wrapper/animation/PulseAnimationWrapper";
import Login from "./Login";

const Registration = () => {
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(false);

  // Input form state management
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [image, setImage] = useState(null);

  const [pushToken, setPushToken] = useState("");
  const [deviceId, setDeviceId] = useState(null);

  //   Passwords hide text
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);
  const [isConfirmPasswordHidden, setIsConfirmPasswordHidden] = useState(true);


  //   Profile Image upload select handler
  const selectImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert(
        "Warning! ❌",
        "You've refused to allow this app to access your photos!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const selectedImageUri = result.assets[0].uri;

      // Check if the file exists using FileSystem
      const fileInfo = await FileSystem.getInfoAsync(selectedImageUri);
      if (!fileInfo.exists) {
        Alert.alert("Error ❌", "Selected file does not exist!");
        return;
      }
      // Set image if it passes validation
      setImage(selectedImageUri);
    }
  };

  // Push Notifications
  useEffect(() => {
    const createTokenHandler = async () => {
      // Store push notification token
      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      setPushToken(pushTokenData.data);
      // console.log(pushTokenData.data);
    };
    createTokenHandler();
  }, []);

  // Generate a unique device ID
  useEffect(() => {
    const fetchDeviceId = async () => {
      try {
        let storedId = await AsyncStorage.getItem("device_id");

        if (!storedId) {
          // For Testing
          // storedId = Application.androidId || "unknown-device"; 

          // For Production
          storedId = await DeviceInfo.getUniqueId();

          await AsyncStorage.setItem("device_id", storedId);
          console.log("New Device ID Stored:", storedId);
        } else {
          console.log("Existing Device ID:", storedId);
        }

        setDeviceId(storedId);
      } catch (error) {
        console.error("Error fetching device ID:", error);
      }
    };

    fetchDeviceId();
  }, []);

  //   Registration form validator & Api Handler
  const handleRegister = async () => {
    const formData = new FormData();
    formData.append("username", username);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("pushToken", pushToken);
    formData.append("deviceId", deviceId);

    // Username Validation
    if (username.trim() == "") {
      Alert.alert("Warning! ❌", "Username input cannot be empty.");
      return;
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email == "") {
      Alert.alert("Warning! ❌", "Email input field cannot be empty.");
      return;
    } else if (!emailRegex.test(email)) {
      Alert.alert("Warning! ❌", "Invalid email address.");
      return;
    }

    // Password Validation
    if (password == "") {
      Alert.alert("Warning! ❌", "Password field cannot be empty.");
      return;
    } else if (password.length < 6) {
      Alert.alert(
        "Warning! ❌",
        "Oops! Passwords should be at least 6 characters long. Please try again."
      );
      return;
    }

    // Confirm Password Validation
    if (confirmPassword == "") {
      Alert.alert("Warning! ❌", "Confirm Password field cannot be empty.");
      return;
    } else if (password !== confirmPassword) {
      Alert.alert("Warning! ❌", "Passwords does not match!");
      return;
    }

    // Image Validation check
    if (image) {
      formData.append("image", {
        uri: image,
        type: "image/jpeg",
        name: "profile.jpg",
      });
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/auth/register.php",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data.status === "success") {
        Alert.alert("Registration Successful! ✅", response.data.message);
        setIsLogin(true);
      } else {
        Alert.alert("Registration Failed! ❌", response.data.message);
        setIsLogin(true);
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
    <KeyboardAwareScrollView
      enableOnAndroid={true}
      style={styles.container}
    >
      <Text style={styles.header}>Join Us Today!</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#ccc"
        value={username}
        onChangeText={(text) => setUsername(text)}
      />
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
      {/* Confirm Password Section */}
      <View>
        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          placeholderTextColor="#ccc"
          value={confirmPassword}
          onChangeText={(text) => setConfirmPassword(text)}
          secureTextEntry={isConfirmPasswordHidden}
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

      {/* Select image button */}
      <TouchableOpacity style={styles.selectImageBtn} onPress={selectImage}>
        {/* Preview selected image */}
        {image && (
          <Image source={{ uri: image }} style={styles.selectImagePreview} />
        )}
        <Text style={styles.selectImageText}>Select Image</Text>
      </TouchableOpacity>

      {/* Submit form button section */}
      <TouchableOpacity
        onPress={handleRegister}
        style={styles.authBtn}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <View style={styles.buttonTextContainer}>
            <Text style={styles.authBtnTxt}>Register</Text>
            <MaterialCommunityIcons
              name="send"
              size={33}
              color="#fff"
              style={styles.authBtnIcon}
            />
          </View>
        )}
      </TouchableOpacity>

      {/* Auth Swap Button Section */}
      <View style={styles.authSwapFormContainer}>
        <Text style={styles.authSwapFormText}>Already have an account?</Text>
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
    </KeyboardAwareScrollView>
  );

  // Login content
  {
    isLogin && (content = <Login />);
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  content: {
    flexGrow: 1,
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
    marginBottom: 13,
    color: "#ffff",
    fontWeight: "bold",
    backgroundColor: "rgba(204, 204, 204, 0.1)",
    fontSize: 16,
  },
  authBtn: {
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
  authBtnTxt: {
    color: "#ffff",
    textTransform: "uppercase",
    fontWeight: "bold",
    fontSize: 23,
  },
  authBtnIcon: {
    justifyContent: "center",
    alignSelf: "center",
    marginLeft: 7,
    marginTop: 1,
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
    color: "#ffff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 17,
  },
  selectImageBtn: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 15,
    marginBottom: 9,
    color: "#ffff",
    fontWeight: "bold",
    backgroundColor: "rgba(204, 204, 204, 0.5)",
  },
  selectImageText: {
    textAlign: "center",
    color: "#ccc",
    fontSize: 17,
  },
  selectImagePreview: {
    width: 80,
    height: 80,
    borderRadius: 3,
    alignSelf: "center",
  },
  hidePasswordIconBtn: {
    position: "absolute",
    top: 5,
    right: 8,
  },
});

export default Registration;
