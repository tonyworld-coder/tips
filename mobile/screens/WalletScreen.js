import { useCallback, useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  Alert,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  Platform,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { FontAwesome, FontAwesome5 } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Picker } from "@react-native-picker/picker";
import moment from "moment";
import { useNavigation } from "@react-navigation/native";
import { GlobalStyles } from "../constants/styles";
import ScreenWrapper from "../components/wrapper/screens/ScreenWrapper";
import DarkScreenWrapper from "../components/wrapper/screens/DarkScreenWrapper";

function WalletScreen() {
  const navigation = useNavigation();

  const [point, setPoint] = useState("");

  // Loaders states
  const [loading, setLoading] = useState(false);
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [totalUsersLoading, setTotalUsersLoading] = useState(false);
  const [topUpBalLoading, setTopUpBalLoading] = useState(false);
  const [allTransactionLoading, setAllTransactionLoading] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [network, setNetwork] = useState("1");
  const [amount, setAmount] = useState("");
  const [plan, setPlan] = useState("");

  // Top-up states
  const [isData, setIsData] = useState(false);
  const [isAirtime, setIsAirtime] = useState(false);
  const [isTransaction, setIsTransaction] = useState(false);

  const [userId, setUserId] = useState("");
  const [userType, setUserType] = useState("");

  const [fetchedTopUpBal, setFetchedTopUpBal] = useState([]);
  const [fetchedAllUsers, setFetchedAllUsers] = useState([]);
  const [fetchAllTransaction, setFetchAllTransaction] = useState([]);

  // Fetch stored user points
  const fetchStoredUserPoints = async () => {
    const points = await AsyncStorage.getItem("points");
    setPoint(points);
  };
  // Call Fetch stored user points function
  useEffect(() => {
    fetchStoredUserPoints();
  }, []);

  // Get session expiration upon login through AsyncStorage
  useFocusEffect(
    useCallback(() => {
      const checkDataUpdate = async () => {
        const storedUserId = await AsyncStorage.getItem("id");
        setUserId(storedUserId);

        const storedUserType = await AsyncStorage.getItem("userType");
        setUserType(storedUserType);

        // Call Fetch stored user points function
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

  // Handle data top-up
  const handleDataWithdrawal = async () => {
    if (phoneNumber == "") {
      Alert.alert("Warning! ❌", "Please input the number you want to top-up");
      return;
    }

    if (plan == "") {
      Alert.alert("Warning! ❌", "Please select a data plan.");
      return;
    }

    // Network providers and pricing
    // MTN
    let dataPlanAmount;
    if (network == "1" && plan == "101") {
      dataPlanAmount = 4000;
    } else if (network == "1" && plan == "102") {
      dataPlanAmount = 6000;
    } else if (network == "1" && plan == "105") {
      dataPlanAmount = 8000;
    } else if (network == "1" && plan == "103") {
      dataPlanAmount = 40000;
      // Airtel
    } else if (network == "2" && plan == "85") {
      dataPlanAmount = 4000;
    } else if (network == "2" && plan == "86") {
      dataPlanAmount = 8000;
    } else if (network == "2" && plan == "87") {
      dataPlanAmount = 12000;
    } else if (network == "2" && plan == "88") {
      dataPlanAmount = 28000;
    } else if (network == "2" && plan == "89") {
      dataPlanAmount = 40000;
      // GLO
    } else if (network == "3" && plan == "90") {
      dataPlanAmount = 4000;
    } else if (network == "3" && plan == "91") {
      dataPlanAmount = 8000;
    } else if (network == "3" && plan == "92") {
      dataPlanAmount = 14000;
    } else if (network == "3" && plan == "93") {
      dataPlanAmount = 40000;
    } else {
      dataPlanAmount = 4000;
    }

    if (parseInt(dataPlanAmount, 10) > parseInt(point, 10)) {
      Alert.alert(
        "Warning! ❌",
        "Insufficient point, participate in more quiz to increase your point."
      );
      return;
    }

    const storePointBal = parseInt(point, 10);
    const storeDataPlanAmount = parseInt(dataPlanAmount, 10);

    const storePointBalAfterWithdraw = storePointBal - storeDataPlanAmount;

    const dataPlan = parseInt(plan, 10);
    const selectedNetwork = parseInt(network, 10);

    setTopUpLoading(true);

    // Data top-up withdraw
    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/payment/dataTopUpServer.php",
        {
          phone_number: phoneNumber,
          plan: dataPlan,
          network: selectedNetwork,
        }
      );
      if (response.data.status === "success") {
        //   Alert.alert("Success! ✅", "Data Top-up request successful");
        // console.log(response.data.data);

        // Update new point balance on successful withdraw
        try {
          const response1 = await axios.post(
            "https://www.quizcash.com.ng/payment/updatePointBal.php",
            {
              points: storePointBalAfterWithdraw,
              userId: userId,
            }
          );
          if (response1.data.status === "success") {
            // Alert.alert("Success! ✅", "Data Top-up request successful");
            // console.log(response1.data.data);
            setPhoneNumber("");
            setPlan("");
            setIsData(false);

            await AsyncStorage.removeItem("points");
            await AsyncStorage.setItem("points", response1.data.data.points);

            // Data transaction insertion
            try {
              const response2 = await axios.post(
                "https://www.quizcash.com.ng/transaction/insertTransaction.php",
                {
                  transaction: "Data Transaction",
                  amount: storeDataPlanAmount,
                  userId: userId,
                }
              );
              if (response2.data.status === "success") {
                Alert.alert("Success! ✅", "Data withdrawal successful.");
                // console.log(response2.data.status);
              } else {
                Alert.alert(
                  "Oops! 🚫",
                  "Transaction failed, Please try again later."
                );
              }
            } catch (error) {
              Alert.alert("Error", "Something went wrong");
              console.error(error);
            }
          } else {
            Alert.alert("Error! ❌", response1.data.error);
          }
        } catch (error) {
          Alert.alert("Error", "Something went wrong");
          console.error(error);
        }
      } else {
        Alert.alert("Oops! 🚫", "Transaction failed, Please try again later.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong");
      // console.error(error);
    } finally {
      setTopUpLoading(false);
    }
  };

  // Handle Airtime top-up
  const handleAirtimeWithdrawal = async () => {
    if (phoneNumber == "") {
      Alert.alert("Warning! ❌", "Please add the number you want to top-up");
      return;
    }

    if (amount == "") {
      Alert.alert("Warning! ❌", "Please add the amount you want to top-up");
      return;
    }

    // Add times two points of the amount of airtime user wants to buy
    if (parseInt(amount, 10) + parseInt(amount, 10) > parseInt(point, 10)) {
      Alert.alert(
        "Warning! ❌",
        "Insufficient point, participate in more quiz to increase your point."
      );
      return;
    }

    // Withdraw if user got up to 2000 PT
    if (parseInt(point, 10) < 2000) {
      Alert.alert(
        "Warning! ❌",
        "You must have up to 2000 PT to be able to withdraw."
      );
      return;
    }

    // Withdrawal of 300 PT worth of airtime daily
    if (parseInt(amount, 10) > 200) {
      Alert.alert(
        "Warning! ❌",
        "You can only withdraw up to 200 PT every 24 hours."
      );
      return;
    }

    // Withdraw next airtime after 24 hours
    const storedAirtimeLastWithdrawTime = await AsyncStorage.getItem(
      "airtimeLastWithdrawTime"
    );
    if (storedAirtimeLastWithdrawTime) {
      const lastWithdrawTime = parseInt(storedAirtimeLastWithdrawTime, 10);
      const now = Date.now();
      const elapsedTime = now - lastWithdrawTime;
      const WITHDRAW_EXP = 86400000; // 24 hours in ms
    
      if (elapsedTime < WITHDRAW_EXP) {
        const remainingTime = WITHDRAW_EXP - elapsedTime;
    
        const hours = Math.floor(remainingTime / (1000 * 60 * 60));
        const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
    
        const hourLabel = hours === 1 ? "hour" : "hours";
        const minuteLabel = minutes === 1 ? "minute" : "minutes";

        Alert.alert(
          "⏳ Hold on!",
          `You can only withdraw once every 24 hours. Please try again in ⏱️ ${hours} ${hourLabel.toUpperCase()} and ${minutes} ${minuteLabel.toUpperCase()}.`
        );
        return;
      }
    }

    const storePointBal = parseInt(point, 10);
    const storeAirtimeAmount = parseInt(amount, 10);
    const storePointBalAfterWithdraw =
      storePointBal - (storeAirtimeAmount + storeAirtimeAmount);

    const selectedNetwork = parseInt(network, 10);
    const airtimeAmount = parseInt(amount, 10);

    setTopUpLoading(true);

    // Try withdraw airtime top-up
    try {
      const response = await axios.post(
        "https://www.quizcash.com.ng/payment/airtimeTopUpServer.php",
        {
          phone_number: phoneNumber,
          network: selectedNetwork,
          amount: airtimeAmount,
        }
      );
      if (response.data.status === "success") {
        // Alert.alert("Success! ✅", "Airtime Top-up request successful");
        // console.log(response.data.data);

        const setAirtimeLastWithdrawDateTime = Date.now();

        // Update new point balance on successful withdraw
        try {
          const response1 = await axios.post(
            "https://www.quizcash.com.ng/payment/updatePointBal.php",
            {
              points: storePointBalAfterWithdraw,
              setAirtimeLastWithdrawDateTime: setAirtimeLastWithdrawDateTime,
              userId: userId,
            }
          );
          if (response1.data.status === "success") {
            // Alert.alert("Success! ✅", "Airtime Top-up request successful");
            // console.log(response1.data.data);

            setPhoneNumber("");
            setAmount("");
            setIsAirtime(false);

            await AsyncStorage.removeItem("points");
            await AsyncStorage.setItem("points", response1.data.data.points);
            await AsyncStorage.setItem(
              "airtimeLastWithdrawTime",
              setAirtimeLastWithdrawDateTime.toString()
            );

            // Airtime transaction insertion
            try {
              const response2 = await axios.post(
                "https://www.quizcash.com.ng/transaction/insertTransaction.php",
                {
                  transaction: "Airtime Transaction",
                  amount: amount,
                  userId: userId,
                }
              );
              if (response2.data.status === "success") {
                Alert.alert("Success! ✅", "Airtime withdrawn successfully.");
                // console.log(response2.data.status);
              } else {
                Alert.alert(
                  "Oops! 🚫",
                  "Transaction failed, Please try again later."
                );
              }
            } catch (error) {
              Alert.alert("Error", "Something went wrong");
              console.error(error);
            }
          } else {
            Alert.alert("Error! ❌", response1.data.error);
          }
        } catch (error) {
          Alert.alert("Error", "Something went wrong");
          console.error(error);
        }
      } else {
        Alert.alert("Oops! 🚫", "Transaction failed, Please try again later.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong");
      console.error(error);
    } finally {
      setTopUpLoading(false);
    }
  };

  // User point balance
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Text style={styles.userPointBal}>Bal: {point}.00</Text>
      ),
    });
  }, [navigation, point]);

  // Fetch Top-up Bal
  useEffect(() => {
    const fetchTopUpBalHandler = async () => {
      setTopUpBalLoading(true);
      try {
        const response = await axios.post(
          "https://www.quizcash.com.ng/payment/acctBalTopUp.php"
        );
        if (response.data.status === "success") {
          // Alert.alert("Success! ✅", "Top-up Balance fetched successfully.");

          const fetchTopUpBal = JSON.parse(response.data.data);
          setFetchedTopUpBal(fetchTopUpBal.balance);
        } else {
          Alert.alert("Error! ❌", response.data.error);
        }
      } catch (error) {
        Alert.alert("Error", "Something went wrong");
        console.error(error);
      } finally {
        setTopUpBalLoading(false);
      }
    };
    fetchTopUpBalHandler();
  }, []);

  // Fetch All Users
  useEffect(() => {
    const fetchAllUsers = async () => {
      setTotalUsersLoading(true);
      try {
        const response = await axios.get(
          "https://www.quizcash.com.ng/admin/fetchAllUsers.php"
        );

        if (response.data.status === "success") {
          const fetchedUsers = response.data.data.length;
          setFetchedAllUsers(fetchedUsers);
        } else {
          Alert.alert("Error! ❌", response.data.message);
        }
      } catch (error) {
        Alert.alert("Error! ❌", "Unable to connect to the server."); // Handle network errors
        console.error(error);
      } finally {
        setTotalUsersLoading(false);
      }
    };
    fetchAllUsers();
  }, []);

  // Fetch All Transactions
  useEffect(() => {
    const fetchAllTransactionHandler = async () => {
      setAllTransactionLoading(true);
      const id = parseInt(userId, 10);
      if (userId) {
        try {
          const response = await axios.post(
            "https://www.quizcash.com.ng/transaction/viewTransactions.php",
            {
              userId: id,
            }
          );
          if (response.data.status === "success") {
            const storeFetchTransactions = response.data.data;
            setFetchAllTransaction(storeFetchTransactions);
          } else {
            // Alert.alert("Error! ❌", response.data.message);
            console.log("Error!", response.data.message);
          }
        } catch (error) {
          Alert.alert("Error! ❌", "Unable to connect to the server."); // Handle network errors
          console.error(error);
        } finally {
          setAllTransactionLoading(false);
        }
      }
    };
    fetchAllTransactionHandler();
  }, [userId, isTransaction]);

  // Data top-up Cancel button
  const dataTopUpCancelButton = () => {
    setIsData(false);
    setPhoneNumber("");
    setPlan("");
  };

  // Airtime top-up Cancel button
  const airtimeTopUpCancelButton = () => {
    setIsAirtime(false);
    setPhoneNumber("");
    setAmount("");
  };

  // Render all transactions fetched from db
  const renderItem = ({ item }) => {
    const relativeTime = moment(item.created_at).fromNow();
    return (
      <View style={styles.item}>
        <FontAwesome name="check-circle" size={20} color="#24eb0e" />
        <View>
          <Text style={styles.itemTransaction}>{item.transaction}</Text>
          <Text style={styles.itemTransactionTimeText}>{relativeTime}</Text>
        </View>
        <Text style={styles.itemAmount}>{item.amount} PT</Text>
      </View>
    );
  };

  // Render when no transaction found in db
  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No Transaction found!</Text>
    </View>
  );

  // Initial page content when visited
  let content = <ActivityIndicator size="large" color="#fff" />;

  // Main component data and content after loading
  if (!loading) {
    content = (
      <View style={styles.container}>
        {/* All transaction icon button */}
        <TouchableOpacity
          style={styles.allTransactionButton}
          onPress={() => setIsTransaction(true)}
        >
          <FontAwesome name="list" size={40} color="#fff" />
        </TouchableOpacity>

        {/* Initial View */}
        <View>
          <Text style={styles.header}>Total Points Bal:</Text>

          <View style={styles.topUpUserPointContainer}>
            <FontAwesome
              name="trophy"
              size={50}
              color={GlobalStyles.colors.accent500}
              style={styles.topUpTrophyIcon}
            />
            <Text style={styles.topUpPointBal}>{point}.00</Text>
          </View>

          <View style={styles.topUpButtonContainer}>
            <TouchableOpacity
              style={styles.topUpButtons}
              onPress={() => setIsAirtime(true)}
            >
              <Text style={styles.topUpButtonsText}>Airtime</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.topUpButtons}
              onPress={() => setIsData(true)}
            >
              <Text style={styles.topUpButtonsText}>Data</Text>
            </TouchableOpacity>
          </View>

          {/* All users shown only to the Super Admin */}
          {userType == "sAdmin" && (
            <View>
              <View style={styles.totalUsersInnerContainer}>
                <Text style={styles.totalUsersAndTopUpBalText}>
                  Total Users:
                </Text>
                {totalUsersLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.totalUsersAndTopUpBalText}>
                    {fetchedAllUsers}
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Top-up balance shown only to the Super Admin */}
          {userType == "sAdmin" && (
            <View>
              <View style={styles.topUpBalanceInnerContainer}>
                <Text style={styles.totalUsersAndTopUpBalText}>
                  Top-up Bal:
                </Text>
                {topUpBalLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.totalUsersAndTopUpBalText}>
                    {fetchedTopUpBal}
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Data TopUp Modal */}
        <Modal animationType="slide" transparent={true} visible={isData}>
          <View
            style={
              Platform.OS === "android"
                ? styles.modalDarkScreenWrapper
                : styles.modalDarkScreenWrapperIos
            }
          >
            <Text style={styles.header}>Withdraw Points as Data</Text>
            <TextInput
              placeholder="Enter phone number"
              placeholderTextColor="#ccc"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              style={styles.input}
            />

            {/* Network Picker */}
            <Picker
              style={
                Platform.OS === "android" ? styles.picker : styles.pickerIos
              }
              selectedValue={network}
              onValueChange={(itemValue) => setNetwork(itemValue)}
            >
              <Picker.Item label="MTN" value="1" />
              <Picker.Item label="Airtel" value="2" />
              <Picker.Item label="Glo" value="3" />
            </Picker>

            {/* Data Plan Picker */}
            {/* MTN */}
            {network == "1" && (
              <Picker
                style={
                  Platform.OS === "android" ? styles.picker : styles.pickerIos
                }
                selectedValue={plan}
                onValueChange={(itemValue) => setPlan(itemValue)}
              >
                <Picker.Item label="Select Plan" value="" />
                <Picker.Item label="1GB = 4000 PT" value="101" />
                <Picker.Item label="1.5GB = 6000 PT" value="102" />
                <Picker.Item label="2GB = 8000 PT" value="105" />
                <Picker.Item label="10GB = 40000 PT" value="103" />
              </Picker>
            )}

            {/* Airtel */}
            {network == "2" && (
              <Picker
                style={
                  Platform.OS === "android" ? styles.picker : styles.pickerIos
                }
                selectedValue={plan}
                onValueChange={(itemValue) => setPlan(itemValue)}
              >
                <Picker.Item label="Select Plan" value="" />
                <Picker.Item label="1GB = 4000 PT" value="85" />
                <Picker.Item label="2GB = 8000 PT" value="86" />
                <Picker.Item label="3GB = 12000 PT" value="87" />
                <Picker.Item label="7GB = 28000 PT" value="88" />
                <Picker.Item label="10GB = 40000 PT" value="89" />
              </Picker>
            )}

            {/* GLO */}
            {network == "3" && (
              <Picker
                style={
                  Platform.OS === "android" ? styles.picker : styles.pickerIos
                }
                selectedValue={plan}
                onValueChange={(itemValue) => setPlan(itemValue)}
              >
                <Picker.Item label="Select Plan" value="" />
                <Picker.Item label="1GB = 4000 PT" value="90" />
                <Picker.Item label="2GB = 8000 PT" value="91" />
                <Picker.Item label="3.5GB = 14000 PT" value="92" />
                <Picker.Item label="10GB = 40000 PT" value="93" />
              </Picker>
            )}

            {/* Buttons */}
            <View
              style={
                Platform.OS === "android"
                  ? styles.topUpModalButtonsContainer
                  : styles.topUpModalButtonsContainerIos
              }
            >
              <TouchableOpacity
                onPress={dataTopUpCancelButton}
                style={styles.topUpModalCancelButton}
              >
                <Text style={styles.topUpModalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDataWithdrawal}
                style={styles.topUpSubmitButton}
                disabled={topUpLoading}
              >
                {topUpLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.topUpSubmitButtonText}>
                    Withdraw Data
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Airtime TopUp Modal */}
        <Modal animationType="slide" transparent={true} visible={isAirtime}>
          <View
            style={
              Platform.OS === "android"
                ? styles.modalDarkScreenWrapper
                : styles.modalDarkScreenWrapperIos
            }
          >
            <Text style={styles.header}>Withdraw Points as Airtime</Text>
            <TextInput
              placeholder="Enter phone number"
              placeholderTextColor="#ccc"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              style={styles.input}
            />
            <TextInput
              placeholder="Enter amount"
              placeholderTextColor="#ccc"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              style={styles.input}
            />

            {/* Network Picker*/}
            {Platform.OS === "android" && (
              <Picker
                selectedValue={network}
                style={
                  Platform.OS === "android" ? styles.picker : styles.pickerIos
                }
                onValueChange={(itemValue) => setNetwork(itemValue)}
              >
                <Picker.Item label="MTN" value="1" />
                <Picker.Item label="Airtel" value="2" />
                <Picker.Item label="Glo" value="3" />
              </Picker>
            )}

            {/* Buttons */}
            <View
              style={
                Platform.OS === "android"
                  ? styles.topUpModalButtonsContainer
                  : styles.topUpModalButtonsContainerIos
              }
            >
              <TouchableOpacity
                onPress={airtimeTopUpCancelButton}
                style={styles.topUpModalCancelButton}
              >
                <Text style={styles.topUpModalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleAirtimeWithdrawal}
                style={styles.topUpSubmitButton}
                disabled={topUpLoading}
              >
                {topUpLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.topUpSubmitButtonText}>
                    Withdraw Airtime
                  </Text>
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.airtimeNotice}>
              <Text style={{ fontWeight: "bold" }}>NOTE</Text>: Airtime section
              deducts times two of the amount you want to withdraw
            </Text>
          </View>
        </Modal>

        {/* All Transactions Modal */}
        <Modal animationType="slide" transparent={true} visible={isTransaction}>
          <DarkScreenWrapper>
            <Text style={styles.header}>All Transactions</Text>

            {allTransactionLoading ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <View style={{ height: "80%" }}>
                <FlatList
                  data={fetchAllTransaction}
                  renderItem={renderItem}
                  keyExtractor={(item) => item.id}
                  ListEmptyComponent={renderEmptyComponent}
                />
              </View>
            )}

            {/* Back button */}
            <View>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setIsTransaction(false)}
              >
                <FontAwesome5
                  name="arrow-alt-circle-left"
                  size={19}
                  color="#2c8efe"
                />
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            </View>
          </DarkScreenWrapper>
        </Modal>
      </View>
    );
  }

  return <ScreenWrapper>{content}</ScreenWrapper>;
}

export default WalletScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    fontSize: 27,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#ffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 20,
    marginBottom: 20,
    color: "#ffff",
    fontWeight: "bold",
    fontSize: 20,
    backgroundColor: "rgba(204, 204, 204, 0.1)",
  },
  userPointBal: {
    color: "#f7bc0c",
    fontWeight: "bold",
    fontSize: 15,
    marginRight: 20,
  },
  picker: {
    height: 70,
    marginBottom: 20,
    color: "#fff",
    fontWeight: "bold",
    backgroundColor: "rgba(204, 204, 204, 0.2)",
  },
  pickerIos: {
    height: 50,
    marginBottom: 20,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 90,
  },
  topUpButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  topUpButtons: {
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderRadius: 3,
    width: "30%",
    justifyContent: "center",
    alignItems: "center",
  },
  topUpButtonsText: {
    fontWeight: "bold",
    fontSize: 17,
  },
  topUpUserPointContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 70,
  },
  topUpPointBal: {
    color: GlobalStyles.colors.accent500,
    fontWeight: "bold",
    fontSize: 50,
    marginRight: 20,
  },
  topUpTrophyIcon: {
    marginTop: 7,
    marginRight: 10,
  },
  topUpModalButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  topUpModalButtonsContainerIos: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 50,
  },
  topUpModalCancelButton: {
    backgroundColor: "#fff",
    marginTop: 5,
    paddingVertical: 9,
    paddingHorizontal: 9,
    borderRadius: 3,
    elevation: 9,
    width: "40%",
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  topUpModalCancelButtonText: {
    color: "#000",
    fontWeight: "bold",
    textAlign: "center",
  },
  topUpSubmitButton: {
    backgroundColor: "#2c8efe",
    marginTop: 5,
    paddingVertical: 9,
    paddingHorizontal: 9,
    borderRadius: 3,
    elevation: 9,
    width: "40%",
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  topUpSubmitButtonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
  topUpBalanceInnerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginTop: 20,
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 3,
  },
  totalUsersInnerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginTop: 50,
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 3,
  },
  totalUsersAndTopUpBalText: {
    color: "#fff",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  allTransactionButton: {
    alignItems: "flex-end",
    marginBottom: 30,
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 17,
  },
  itemTransaction: {
    color: "#fff",
    fontSize: 15,
  },
  itemAmount: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
  itemTransactionTimeText: {
    color: "#aaa",
    fontSize: 13,
  },
  emptyContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    padding: 20,
    borderRadius: 10,
    marginVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 33,
  },
  emptyText: {
    fontSize: 18,
    color: "#fff",
    fontStyle: "italic",
  },
  backButton: {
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
  backButtonText: {
    color: "#2c8efe",
    fontWeight: "bold",
    marginLeft: 5,
  },
  modalDarkScreenWrapper: {
    height: "100%",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
  },
  modalDarkScreenWrapperIos: {
    height: "100%",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    paddingTop: 100,
  },
  airtimeNotice: {
    color: "#fff",
    fontSize: 19,
    marginTop: 28,
    textAlign: "center",
  },
});
