import { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  Alert,
  Dimensions,
  Linking,
  TouchableOpacity,
  AppState,
} from "react-native";

import { StatusBar } from "expo-status-bar";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
// import moment from "moment-timezone";

import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { GlobalStyles } from "./constants/styles";
import ScreenWrapper from "./components/wrapper/screens/ScreenWrapper";
import PulseAnimationWrapper from "./components/wrapper/animation/PulseAnimationWrapper";

import HomeScreen from "./screens/HomeScreen";
import TaskScreen from "./screens/TaskScreen";
// import ChatScreen from "./screens/ChatScreen";
import ProfileScreen from "./screens/ProfileScreen";
import WalletScreen from "./screens/WalletScreen";
import MaintenanceModeScreen from "./screens/MaintenanceMode";
import LoginScreen from "./screens/Auth/Login";

import { navigate, navigationRef } from "./components/utils/navigationRef";

// App version import
import Constants from "expo-constants";
// import * as Updates from "expo-updates";

import { authEventEmitter } from "./components/utils/eventEmitter";

import * as SplashScreen from "expo-splash-screen";

const Stack = createNativeStackNavigator();
const BottomTab = createBottomTabNavigator();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [updateRequired, setUpdateRequired] = useState(false);
  const [storedUpdatedApp, setStoredUpdatedApp] = useState();
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // Simulate loading (replace with actual resource loading)
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (error) {
        console.error("Error loading app:", error);
      } finally {
        setAppReady(true);
        await SplashScreen.hideAsync();
      }
    };

    prepareApp();
  }, []);

  // Update isLoggedIn state when app logout
  useEffect(() => {
    const logoutListener = () => {
      setIsLoggedIn(null); // Update state in root component
    };

    authEventEmitter.on("logout", logoutListener); // Listen for logout event

    return () => {
      authEventEmitter.off("logout", logoutListener); // Cleanup listener
    };
  }, []);

  // Authenticate/check if logged in
  useEffect(() => {
    const handleLoginTime = async () => {
      const storedLogin = await AsyncStorage.getItem("storeLogin");
      setIsLoggedIn(storedLogin === "true" ? "true" : null);
    };

    handleLoginTime();
  }, []);

  // Reload app function for available updates
  // const restartApp = async () => {
  //   try {
  //     await Updates.reloadAsync();
  //   } catch (error) {
  //     console.error("Error restarting app:", error);
  //   }
  // };

  // Fetch maintenance mode state
  const fetchMaintenanceMode = async () => {
    try {
      const response = await axios.get(
        "https://www.quizcash.com.ng/maintenance/fetchMode.php"
      );

      if (response.data.status === "success") {
        const data = response.data.data;
        setMaintenanceMode(data[0].status);
      } else {
        Alert.alert("Error", response.data.message);
      }
    } catch (err) {
      Alert.alert("Error", "Unable to connect to the server."); // Handle network errors
    }
  };
  // Call maintenance mode state on mount
  useEffect(() => {
    fetchMaintenanceMode();
  }, []);

  // Get session expiration upon login through AsyncStorage
  const checkSessionExpiration = async () => {
    const storedLoginTime = await AsyncStorage.getItem("loginTime");
    if (storedLoginTime) {
      const elapsedTime = Date.now() - parseInt(storedLoginTime, 10);
      const SESSION_EXP = "3600000";
      const SESSION_EXPIRED = parseInt(SESSION_EXP, 10);
      if (elapsedTime > SESSION_EXPIRED) {
        // Session is valid for 1 hour (3600000ms)
        await AsyncStorage.removeItem("loginTime");
        await AsyncStorage.removeItem("storeLogin");
        await AsyncStorage.removeItem("id");
        await AsyncStorage.removeItem("username");
        await AsyncStorage.removeItem("email");
        await AsyncStorage.removeItem("userType");
        await AsyncStorage.removeItem("image");
        await AsyncStorage.removeItem("points");
        setIsLoggedIn(null);
        // Alert.alert("Warning!", "Session expired. Please re-login.");
        try {
          const response = await axios.post(
            "https://www.quizcash.com.ng/auth/logout.php"
          );

          if (response.data.status === "success") {
            // navigation.replace("Login");
            navigate("Login");
            console.log("Session expired, logged out");
          } else {
            Alert.alert("Logout Failed! ❌", response.data.message);
          }
        } catch (error) {
          Alert.alert("Error! ❌", "Something went wrong. Please try again.");
        }
      }
    }
  };
  useEffect(() => {
    checkSessionExpiration();

    const interval = setInterval(() => {
      checkSessionExpiration();
    }, 60000);
    return () => {
      clearInterval(interval);
    };
  }, []);

  // Check for app update
  const checkForUpdate = async () => {
    try {
      const response = await axios.get(
        "https://www.quizcash.com.ng/controllers/fetchAppVersion.php"
      );
      const currentVersion = Constants.expoConfig?.version || "unknown";

      if (response.data.status === "success") {
        const data = response.data.data[0];
        setStoredUpdatedApp(data);
        if (data.version && data.version > currentVersion) {
          setUpdateRequired(true);
        } else {
          setUpdateRequired(false);
        }
      } else {
        Alert.alert("Error", response.data.message);
      }
    } catch (error) {
      console.error("Error checking for updates:", error);
    }
  };
  // Check for updates on mount
  useEffect(() => {
    checkForUpdate();
  }, []);

  // AppState - Run checkForUpdate & LoggedIn State when the app comes back into focus
  useEffect(() => {
    // Check app updates & Version on components gained focus
    // const updateAppState = AppState.addEventListener(
    //   "change",
    //   async (nextAppState) => {
    //     if (nextAppState === "active") {
    //       const isUpdateNeeded = await checkForUpdate();
    //       if (isUpdateNeeded) {
    //         restartApp();
    //       }
    //     }
    //   }
    // );

    // Check app LoggedIn state on components gained focus
    const loggedInAppState = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (nextAppState === "active") {
          const storedLogin = await AsyncStorage.getItem("storeLogin");
          setIsLoggedIn(storedLogin === "true" ? "true" : null);
        }
      }
    );

    return () => {
      // updateAppState.remove();
      loggedInAppState.remove();
    };
  }, []);

  // Logo
  let logo = (
    <Image
      source={require("./assets/tipsAppLogo.png")}
      style={styles.tipsAppLogo}
    />
  );

  // Loading section - Check if app is still loading
  if (!appReady) {
    const { width, height } = Dimensions.get("window");
    return (
      <View style={styles.maintenanceModeLoaderContainer}>
        <StatusBar style="light" />
        {/* <ActivityIndicator size="large" color="#fff" /> */}
        <PulseAnimationWrapper
          scaleValue={1.1}
          scaleDuration={500}
          initialValue={1}
          initialDuration={500}
        >
          <Image
            source={require("./assets/adaptive-icon.png")}
            style={{ width: width, height: height / 3 }}
            resizeMode="contain"
          />
        </PulseAnimationWrapper>
      </View>
    );
  }

  // Show when update is required and available
  if (updateRequired) {
    const { width, height } = Dimensions.get("window");
    return (
      <View style={styles.maintenanceModeLoaderContainer}>
        <StatusBar style="light" />
        {/* <ActivityIndicator size="large" color="#fff" /> */}
        <PulseAnimationWrapper
          scaleValue={1.1}
          scaleDuration={500}
          initialValue={1}
          initialDuration={500}
        >
          <Image
            source={require("./assets/adaptive-icon.png")}
            style={{ width: width, height: height / 3 }}
            resizeMode="contain"
          />
        </PulseAnimationWrapper>
        <View>
          <Text style={styles.updatedAppText}>
            A new update is required to continue using this app.
          </Text>
          <TouchableOpacity
            style={styles.updatedAppLinkButton}
            onPress={() => Linking.openURL(storedUpdatedApp.appLink)}
          >
            <Text style={styles.updatedAppLinkButtonText}>
              Click here to update
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Login Screen Function
  const LoginScreenFunc = () => (
    <ScreenWrapper>
      <LoginScreen />
    </ScreenWrapper>
  );

  // Bottom Tab Navigator (Main Navigation)
  const BottomTabs = () => {
    return (
      <BottomTab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: GlobalStyles.colors.primary500 },
          headerTintColor: "#fff",
          tabBarStyle: { backgroundColor: GlobalStyles.colors.primary500 },
          tabBarActiveTintColor: GlobalStyles.colors.accent500,
        }}
      >
        <BottomTab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: logo,
            tabBarLabel: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <BottomTab.Screen
          name="TaskScreen"
          component={TaskScreen}
          options={{
            title: <Text>Tasks</Text>,
            tabBarLabel: "Tasks",
            tabBarIcon: ({ color, size }) => (
              <FontAwesome5 name="tasks" size={size} color={color} />
            ),
          }}
        />
        {/* <BottomTab.Screen
            name="ChatScreen"
            component={ChatScreen}
            options={{
              title: <Text>Chats</Text>,
              tabBarLabel: "Chat",
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="chat" size={size} color={color} />
              ),
            }}
          /> */}
        <BottomTab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            title: <Text>Profile</Text>,
            tabBarLabel: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
        <BottomTab.Screen
          name="Wallet"
          component={WalletScreen}
          options={{
            title: <Text>Wallet</Text>,
            tabBarLabel: "Wallet",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="wallet" size={size} color={color} />
            ),
          }}
        />
      </BottomTab.Navigator>
    );
  };

  // In maintenance mode (Maintenance mode Navigation)
  if (appReady && maintenanceMode == "on") {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Maintenance" component={MaintenanceModeScreen} />
          <Stack.Screen name="Login" component={LoginScreenFunc} />
          <Stack.Screen name="Tabs" component={BottomTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Navigation section
  if (appReady && maintenanceMode == "off") {
    return (
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          screenOptions={{ headerShown: false }}
          initialRouteName={isLoggedIn === "true" ? "Tabs" : "Login"} // Dynamic initial route
        >
          <Stack.Screen name="Tabs" component={BottomTabs} />
          <Stack.Screen name="Login" component={LoginScreenFunc} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }
}

const styles = StyleSheet.create({
  tipsAppLogo: {
    resizeMode: "contain",
  },
  maintenanceModeLoaderContainer: {
    flex: 1,
    backgroundColor: "#3e04c3",
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  updatedAppText: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "#fff",
  },
  updatedAppLinkButton: {
    backgroundColor: "#fff",
    alignItems: "center",
    marginTop: 19,
    paddingVertical: 19,
    borderRadius: 5,
  },
  updatedAppLinkButtonText: {
    fontWeight: "bold",
    fontSize: 18,
  },
});
