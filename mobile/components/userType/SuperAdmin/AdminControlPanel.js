import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";

const AdminControlPanel = ({ setIsAdminControlPanel }) => {
  const [loading, setLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(false);
  const [adminSearchLoading, setAdminSearchLoading] = useState(false);
  const [data, setData] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [adminId, setAdminId] = useState("");
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState([]);

  // Fetch All Admin
  const fetchAllAdmin = async () => {
    setLoading(true);
    try {
      const response = await axios.get("https://www.quizcash.com.ng/admin/fetchAllAdmin.php");

      if (response.data.status === "success") {
        const fetchAdmin = response.data.data;
        setData(fetchAdmin);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (err) {
      Alert.alert("Error! ❌", "Unable to connect to the server."); // Handle network errors
    } finally {
      setLoading(false);
    }
  };
  // Call fetchAllAdmin on mount
  useEffect(() => {
    fetchAllAdmin();
  }, [data]);

  // Attach admin id handler
  const attachAdminId = (adminId) => {
    setModalVisible(true);
    setAdminId(adminId);
  };

  // Remove Admin Api Handler
  const handleDelete = async () => {
    setAdminLoading(true);
    try {
      const response = await axios.post("https://www.quizcash.com.ng/admin/removeAdmin.php", {
        adminId,
      });
      if (response.data.status === "success") {
        Alert.alert("Success! ✅", response.data.message);

        setModalVisible(false);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (err) {
      Alert.alert("Error! ❌", "Unable to connect to the server."); // Handle network errors
    } finally {
      setAdminLoading(false);
    }
  };

  // Admin search handler
  const adminSearchHandler = async () => {
    // Email Validation
    if (searchInput == "") {
      Alert.alert("Warning! ❌", "Search box cannot be empty.");
      return;
    }

    setAdminSearchLoading(true);
    
    try {
      const response = await axios.post("https://www.quizcash.com.ng/admin/searchAdmin.php", {
        searchInput,
      });
      if (response.data.status === "success") {
        // Alert.alert("Success! ✅", response.data.message);

        const storedUserId = response.data.data[0].id;
        const storedUsername = response.data.data[0].username;
        setUserId(storedUserId);
        setUsername(storedUsername);
        setAddModalVisible(true);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (err) {
      Alert.alert("Error! ❌", "Unable to connect to the server."); // Handle network errors
    } finally {
      setAdminSearchLoading(false);
    }
  };

  // Add Admin handler
  const addAdmin = async () => {
    setUserLoading(true);
    try {
      const response = await axios.post("https://www.quizcash.com.ng/admin/addAdmin.php", {
        userId,
      });
      if (response.data.status === "success") {
        Alert.alert("Success! ✅", response.data.message);

        setSearchInput("");
        setAddModalVisible(false);
      } else {
        Alert.alert("Error! ❌", response.data.message);
      }
    } catch (err) {
      Alert.alert("Error! ❌", "Unable to connect to the server."); // Handle network errors
    } finally {
      setUserLoading(false);
    }
  };

  // Render Admin data fetched from db
  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.title}>{item.username}</Text>
      <TouchableOpacity
        style={styles.removeAdminIconButton}
        onPress={() => attachAdminId(item.id)}
      >
        <MaterialCommunityIcons name="delete" size={23} color="#fa3434" />
      </TouchableOpacity>
    </View>
  );

  // Render when no admin found in db
  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No Admin found!</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Remove Admin Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Delete Admin? ❌</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to remove this Admin?
            </Text>
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={[styles.button, styles.deleteButton]}
                onPress={handleDelete}
                disabled={adminLoading}
              >
                {adminLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.deleteButtonText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Remove Admin Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addModalVisible}
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Add Admin? ✅</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to make{" "}
              <Text style={styles.makeAdminUsername}>{username}</Text> an Admin?
            </Text>
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={[styles.button, styles.cancelButton]}
                onPress={() => setAddModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={[styles.button, styles.addButton]}
                onPress={addAdmin}
                disabled={userLoading}
              >
                {userLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.deleteButtonText}>Add</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Search for admin section */}
      <Text style={styles.header}>Admin Control Panel</Text>
      <View>
        <TextInput
          placeholder="Search for new Admin"
          placeholderTextColor="#ccc"
          value={searchInput}
          onChangeText={setSearchInput}
          style={styles.input}
        />
        <TouchableOpacity
          style={styles.searchAdminIconButton}
          onPress={adminSearchHandler}
          disabled={adminSearchLoading}
        >
          {adminSearchLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <FontAwesome5 name="search" size={19} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Fetched Admin from db */}
      <Text style={styles.subHeader}>Current Admins</Text>
      <View style={{ height: "50%" }}>
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={renderEmptyComponent}
        />
      </View>

      {/* Back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setIsAdminControlPanel(false)}
      >
        <FontAwesome5 name="arrow-alt-circle-left" size={19} color="#fff" />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AdminControlPanel;

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#ffff",
  },
  subHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 15,
    color: "#fff",
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 20,
    color: "#ffff",
    fontWeight: "bold",
    backgroundColor: "rgba(204, 204, 204, 0.1)",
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
    color: "#ffff",
    fontWeight: "bold",
    marginLeft: 5,
  },
  item: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 20,
    borderRadius: 10,
    marginVertical: 8,
    flexDirection: "row",
  },
  title: {
    fontSize: 18,
    color: "#fff",
    textTransform: "capitalize",
  },
  emptyContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 20,
    borderRadius: 10,
    marginVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  emptyText: {
    fontSize: 18,
    color: "#aaa",
    fontStyle: "italic",
  },
  searchAdminIconButton: {
    position: "absolute",
    top: 10,
    right: 8,
  },
  // Delete Admin Modal Section
  removeAdminIconButton: {
    position: "absolute",
    right: 20,
    top: 20,
  },
  showButton: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 5,
  },
  showButtonText: {
    color: "white",
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
  },
  buttonGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    padding: 10,
    borderRadius: 5,
    minWidth: 100,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#cccccc",
  },
  cancelButtonText: {
    color: "#333",
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: "red",
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  // Add user section
  addButton: {
    backgroundColor: "#2c8efe",
  },
  makeAdminUsername: {
    fontWeight: "bold",
  },
});
