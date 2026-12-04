import { useCallback, useState, useEffect, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
} from "react-native";
import {
  MaterialCommunityIcons,
  FontAwesome,
  MaterialIcons,
  FontAwesome5,
} from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import axios from "axios";
import { GlobalStyles } from "../constants/styles";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import ScreenWrapper from "../components/wrapper/screens/ScreenWrapper";
import TransparentWrapper from "../components/wrapper/elements/TransparentWrapper";
import DarkScreenWrapper from "../components/wrapper/screens/DarkScreenWrapper";
import ResetPassword from "./Auth/ResetPassword";
import AdminControlPanel from "../components/userType/SuperAdmin/AdminControlPanel";

// Push notifications import
import * as Notifications from "expo-notifications";

import { authEventEmitter } from "../components/utils/eventEmitter";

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

function ProfileScreen() {
  const navigation = useNavigation();

  // Loading States
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [returnParticipatedUsersLoading, setReturnParticipatedUsersLoading] =
    useState(false);

  // Stored Login & User Data State
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [userType, setUserType] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [point, setPoint] = useState("");

  // Change password state
  const [isChangePassword, setIsChangePassword] = useState(false);

  // Super admin control panel state
  const [isAdminControlPanel, setIsAdminControlPanel] = useState(false);

  // Edit username state
  const [isEditUsername, setIsEditUsername] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editUsernameLoading, setEditUsernameLoading] = useState(false);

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

  // Fetch stored user points
  const fetchStoredUserPoints = async () => {
    const points = await AsyncStorage.getItem("points");
    setPoint(points);
  };
  useEffect(() => {
    fetchStoredUserPoints();
  }, []);

  // User point balance
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Text style={styles.userPointBal}>Bal: {point}.00</Text>
      ),
    });
  }, [navigation, point]);

  // Get session expiration upon login through AsyncStorage
  useFocusEffect(
    useCallback(() => {
      // Check for profile image upload
      const profileImageUpload = async () => {
        const image = await AsyncStorage.getItem("image");
        setProfileImage(image);
      };

      // Check for username update
      const updateUsernameFunc = async () => {
        const username = await AsyncStorage.getItem("username");
        setUsername(username);
      };

      // Stored Login & User Data Function
      const isLoggedInFunc = async () => {
        const id = await AsyncStorage.getItem("id");
        const email = await AsyncStorage.getItem("email");
        const userType = await AsyncStorage.getItem("userType");

        setUserId(id);
        setEmail(email);
        setUserType(userType);

        profileImageUpload();
        updateUsernameFunc();
      };
      isLoggedInFunc();

      const checkDataUpdate = async () => {
        profileImageUpload();
        updateUsernameFunc();
        fetchStoredUserPoints();
      };

      const interval = setInterval(() => {
        checkDataUpdate();
      }, 3000);

      return () => {
        clearInterval(interval);
      };
    }, [])
  );

  // Logout Api Handler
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
        // await AsyncStorage.setItem("participated", "false");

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

  // Withdraw point -> Wallet screen navigator
  const withdrawHandler = () => {
    navigation.navigate("Wallet", { screen: "WalletScreen" });
  };

  // Super Admin control panel handler
  const superAdminControlPanelHandler = () => {
    setIsAdminControlPanel(true);
  };

  // Edit profile picture Api and handler
  const editProfilePictureHandler = async () => {
    const formData = new FormData();
    const storedId = parseInt(userId, 10);
    formData.append("userId", storedId);

    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission Denied",
        "You need to enable photo permissions in settings to use this feature.",
        [{ text: "OK" }]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType,
      allowsEditing: true,
      quality: 1,
    });

    if (result.canceled) {
      Alert.alert("Error! ❌", "You canceled uploading Image.");
      return;
    }

    let image;
    if (!result.canceled) {
      const selectedImageUri = result.assets[0].uri;

      const fileInfo = await FileSystem.getInfoAsync(selectedImageUri);
      if (!fileInfo.exists) {
        Alert.alert("Error! ❌", "Selected file does not exist!");
        return;
      }

      if (fileInfo.size > 5 * 1024 * 1024) {
        // 5MB limit
        Alert.alert("Error! ❌", "File size exceeds 5MB!");
        return;
      }

      // Set image if validation passes
      // setImage(selectedImageUri);
      image = selectedImageUri;
    }

    if (image) {
      formData.append("image", {
        uri: image,
        type: "image/jpeg",
        name: "profile.jpg",
      });
    }

    setImageLoading(true);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/update/profilePicture.php",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response.data.status === "success") {
        // Alert.alert("Success! ✅", response.data.message);

        await AsyncStorage.removeItem("image");
        await AsyncStorage.setItem("image", response.data.data.image);

        // setImage(null);
      } else {
        Alert.alert("Failed! ❌", response.data.message);
      }
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      Alert.alert(
        "Error! ❌",
        "An unexpected error occurred. Please try again."
      );
    } finally {
      setImageLoading(false);
    }
  };

  // Edit username icon initiate button / show modal
  const editUsernameIconButton = () => {
    setIsEditUsername(true);
  };

  // Edit password Api and Handler
  const editPasswordHandler = () => {
    setIsChangePassword(true);
  };

  // Edit username Api and Handler
  const editUsernameHandler = async () => {
    if (editUsername == "") {
      Alert.alert("Warning! ❌", "Edit Username Field cannot be empty.");
      return;
    }

    const formData = new FormData();
    const storedId = parseInt(userId, 10);
    formData.append("userId", storedId);
    formData.append("username", editUsername);

    setEditUsernameLoading(true);

    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/update/editUsername.php",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response.data.status === "success") {
        Alert.alert("Success! ✅", response.data.message);

        await AsyncStorage.removeItem("username");
        await AsyncStorage.setItem("username", response.data.data.username);

        setEditUsername("");
        setIsEditUsername(false);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setEditUsernameLoading(false);
    }
  };

  // Return users to not participated handler
  const returnUsersToNotParticipatedHandler = async () => {
    setReturnParticipatedUsersLoading(true);
    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/participated/returnParticipatedUsersCron.php"
      );

      if (response.data.status === "success") {
        ScheduleNotificationHandler();
        Alert.alert("Success! ✅", response.data.message);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error! ❌", "Something went wrong. Please try again.");
    } finally {
      setReturnParticipatedUsersLoading(false);
    }
  };

  // Return users to not participated call button
  const returnUsersToNotParticipatedButton = () => {
    Alert.alert(
      "Return Users", // Title
      "Are you sure you want to return users to not participated?", // Message
      [
        {
          text: "Cancel", // Cancel button
          // onPress: () => console.log("Cancel Pressed"),
          style: "cancel",
        },
        {
          text: "Confirm", // Confirm button
          onPress: () => returnUsersToNotParticipatedHandler(),
        },
      ],
      { cancelable: false } // You can set this to false if you don't want the alert to close when tapping outside
    );
  };

  // Initial page content when visited
  let content = <ActivityIndicator size="large" color="#fff" />;

  // Change password handler -> ResetPassword Component
  if (isChangePassword) {
    content = (
      <ResetPassword
        isChangePassword={isChangePassword}
        setIsChangePassword={setIsChangePassword}
      />
    );
  }

  // Super admin control panel handler
  if (isAdminControlPanel) {
    content = (
      <AdminControlPanel setIsAdminControlPanel={setIsAdminControlPanel} />
    );
  }

  // Main component data and content after loading
  if (!loading && !isChangePassword && !isAdminControlPanel) {
    content = (
      <View style={styles.rootContainer}>
        {/* Edit username modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={isEditUsername}
        >
          <DarkScreenWrapper>
            <View>
              <Text style={styles.editUsernameHeader}>Edit Username</Text>
              <TextInput
                placeholder="Enter New Username"
                placeholderTextColor="#ccc"
                value={editUsername}
                onChangeText={setEditUsername}
                style={styles.editUsernameInput}
              />
            </View>

            {/* Edit Buttons Section */}
            <View style={styles.updateUsernameButtonsContainer}>
              {/* Edit username back button */}
              <TouchableOpacity
                style={styles.editUsernameBackButton}
                onPress={() => setIsEditUsername(false)}
              >
                <FontAwesome5
                  name="arrow-alt-circle-left"
                  size={19}
                  color="#007BFF"
                  // style={styles.buttonIcon}
                />
                <Text style={styles.editUsernameButtonText}>Back</Text>
              </TouchableOpacity>

              {/* Edit username forward to db button */}
              <TouchableOpacity
                style={styles.editUsernameUpdateButton}
                onPress={editUsernameHandler}
                disabled={editUsernameLoading}
              >
                {editUsernameLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <View style={styles.editUsernameUpdateInnerButtonContainer}>
                    <Text style={styles.editUsernameUpdateButtonText}>
                      Update
                    </Text>
                    <MaterialCommunityIcons
                      name="update"
                      size={22}
                      color="#fff"
                      // style={styles.buttonIcon}
                    />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </DarkScreenWrapper>
        </Modal>

        {/* User's details header section */}
        <View style={styles.profileImgContainer}>
          {/* User profile picture */}
          {imageLoading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <TouchableOpacity onPress={editProfilePictureHandler}>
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
            </TouchableOpacity>
          )}

          {/* Username Section */}
          <View>
            <Text style={styles.text1}>Hi! {username}</Text>
            {userType == "admin" && (
              <Text style={styles.adminText}>(Admin)</Text>
            )}
            {userType == "sAdmin" && (
              <Text style={styles.adminText}>(Admin)</Text>
            )}
          </View>

          <View style={styles.editProfilePictureWrapper}>
            {/* Super Admin control panel icon button */}
            <View style={styles.sAdminControlPanelContainer}>
              {userType == "sAdmin" && (
                <TouchableOpacity onPress={superAdminControlPanelHandler}>
                  <MaterialIcons
                    name="admin-panel-settings"
                    color={GlobalStyles.colors.accent500}
                    size={33}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Super Admin/Admin swap user's participated button */}
            {returnParticipatedUsersLoading ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <View>
                {(userType == "sAdmin" || userType == "admin") && (
                  <TouchableOpacity
                    onPress={returnUsersToNotParticipatedButton}
                  >
                    <FontAwesome5
                      name="user-clock"
                      color={GlobalStyles.colors.accent500}
                      size={30}
                    />
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </View>

        {/* User point section */}
        <View style={styles.userPointContainer}>
          <Text style={styles.text}>Your total bal: </Text>

          <View style={styles.userPointTextContainer}>
            <FontAwesome
              name="trophy"
              color={GlobalStyles.colors.accent500}
              style={styles.trophyIcon}
            />
            <Text style={styles.text}>{point}.00</Text>
          </View>
        </View>

        {/* Withdraw Button */}
        <TouchableOpacity
          onPress={withdrawHandler}
          style={styles.withdrawButton}
        >
          <Text style={styles.withdrawButtonText}>Withdraw</Text>
        </TouchableOpacity>

        {/* Edit user details section */}
        <TransparentWrapper>
          <View style={styles.editUserDetailsWrapper}>
            <Text style={styles.editText}>{username}</Text>
            <TouchableOpacity
              style={styles.editIconWrapper}
              onPress={editUsernameIconButton}
            >
              <FontAwesome
                name="edit"
                color={GlobalStyles.colors.accent500}
                style={styles.editIcon}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.editUserDetailsWrapper}>
            <Text style={styles.editText2}>{email}</Text>
          </View>

          <View style={styles.editUserDetailsWrapper}>
            <Text style={styles.editText1}>Change Password</Text>
            <TouchableOpacity
              style={styles.editIconWrapper}
              onPress={editPasswordHandler}
            >
              <FontAwesome
                name="edit"
                color={GlobalStyles.colors.accent500}
                style={styles.editIcon}
              />
            </TouchableOpacity>
          </View>
        </TransparentWrapper>

        {/* Logout button */}
        <TouchableOpacity
          onPress={logoutHandler}
          style={styles.authButton}
          disabled={logoutLoading}
        >
          {logoutLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <View style={styles.authButtonTextContainer}>
              <Text style={styles.authBtnTxt}>Logout</Text>
              <MaterialCommunityIcons
                name="logout"
                size={15}
                color="rgba(255, 0, 0, 0.5)"
                style={styles.authBtnIcon}
              />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return <ScreenWrapper>{content}</ScreenWrapper>;
}

export default ProfileScreen;

const styles = StyleSheet.create({
  rootContainer: {
    padding: 20,
  },
  userPointBal: {
    color: "#f7bc0c",
    fontWeight: "bold",
    fontSize: 15,
    marginRight: 20,
  },
  authButton: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "rgba(255, 0, 0, 0.5)",
    borderRadius: 7,
    marginTop: 30,
  },
  authButtonTextContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  authBtnTxt: {
    color: "rgba(255, 0, 0, 0.5)",
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  authBtnIcon: {
    justifyContent: "center",
    alignSelf: "center",
    marginLeft: 3,
    // marginTop: 2,
  },
  profileImgContainer: {
    marginBottom: 45,
    flexDirection: "row",
  },
  image: {
    width: 64,
    height: 70,
    resizeMode: "stretch",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#FFFFFF",
    marginRight: 15,
  },
  editProfilePictureWrapper: {
    marginLeft: "auto",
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
    textTransform: "capitalize",
  },
  userPointContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  userPointTextContainer: {
    flexDirection: "row",
  },
  trophyIcon: {
    fontSize: 20,
    marginTop: 4,
  },
  withdrawButton: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    paddingVertical: 9,
    paddingHorizontal: 25,
    marginVertical: 15,
    borderRadius: 7,
    borderColor: GlobalStyles.colors.accent500,
    borderWidth: 1,
  },
  withdrawButtonText: {
    color: GlobalStyles.colors.accent500,
  },
  editText: {
    color: "#ffff",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 25,
    textTransform: "capitalize",
  },
  editText1: {
    color: "#ffff",
    fontWeight: "bold",
    fontSize: 16,
    textTransform: "capitalize",
  },
  editText2: {
    color: "#a0a0a0",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 25,
  },
  editUserDetailsWrapper: {
    flexDirection: "row",
  },
  editIconWrapper: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItem: "center",
    borderRadius: 30,
    marginLeft: 5,
  },
  editIcon: {
    fontSize: 13,
    marginLeft: 4,
  },
  adminText: {
    color: GlobalStyles.colors.accent500,
    fontWeight: "bold",
  },
  editUsernameHeader: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#ffff",
  },
  editUsernameInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 20,
    color: "#ffff",
    fontWeight: "bold",
    backgroundColor: "rgba(204, 204, 204, 0.1)",
  },
  updateUsernameButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  editUsernameBackButton: {
    backgroundColor: "transparent",
    borderColor: "#007BFF",
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 52,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  editUsernameUpdateButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 14,
    paddingHorizontal: 47,
    width: "49.5%",
  },
  editUsernameUpdateInnerButtonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  editUsernameButtonText: {
    color: "#007BFF",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 9,
  },
  editUsernameUpdateButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginRight: 3,
  },
  sAdminControlPanelContainer: {
    marginBottom: 20,
  },
});
