import { useCallback, useState } from "react";
import { Image, StyleSheet, View, Text } from "react-native";
import axios from "axios";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import JumpingAnimationWrapper from "../components/wrapper/animation/JumpAnimationWrapper";

function MaintenanceMode() {
  const navigation = useNavigation();

  const [maintenanceLoading, setMaintenanceLoading] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState("");

  useFocusEffect(
    useCallback(() => {
      // Fetch maintenance mode state from db
      const fetchMaintenanceMode = async () => {
        setMaintenanceLoading(true);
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
        } finally {
          setMaintenanceLoading(false);
        }
      };

      const interval = setInterval(() => {
        fetchMaintenanceMode();

        if (maintenanceMode == "off") {
          return navigation.replace("Login");
        }
      }, 10000);

      return () => {
        clearInterval(interval);
      };
    }, [maintenanceMode])
  ); 

  //   Main page view
  return (
    <View style={styles.maintenanceModeContainer}>
      <StatusBar style="light" />
      <Image
        source={require("../assets/tipsAppLogo.png")}
        style={styles.maintenanceModeTipsAppLogo1}
      />

      <View style={styles.maintenanceModeInnerWrapper}>
        <Image
          source={require("../assets/adaptive-icon.png")}
          style={styles.maintenanceModeTipsAppLogo}
        />
      </View>

      <JumpingAnimationWrapper toValue={-30}>
        <Text style={styles.maintenanceModeMessage}>
          Our app is under maintenance. Please check back soon.
        </Text>
      </JumpingAnimationWrapper>
    </View>
  );
}

export default MaintenanceMode;

const styles = StyleSheet.create({
  maintenanceModeTipsAppLogo1: {
    resizeMode: "contain",
    position: "absolute",
    top: 25,
    left: 15,
  },
  maintenanceModeContainer: {
    flex: 1,
    backgroundColor: "#3e04c3",
    padding: 10,
  },
  maintenanceModeLoaderContainer: {
    flex: 1,
    backgroundColor: "#3e04c3",
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  maintenanceModeInnerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  maintenanceModeMessage: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    fontFamily: "serif",
  },
  maintenanceModeTipsAppLogo: {
    resizeMode: "center",
  },
});
