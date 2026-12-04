import { StyleSheet, View, TextInput } from "react-native";

const SetQuizOption = ({ number, optionsInput, handleOptionChange }) => {
      
  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.options, styles.optionCorrect]}
        placeholder="Correct Option"
        value={optionsInput[0]}
        onChangeText={(value) => handleOptionChange(number, 0, value)}
      />
      <TextInput
        style={[styles.options, styles.optionWrong]}
        placeholder="Wrong Option"
        value={optionsInput[1]}
        onChangeText={(value) => handleOptionChange(number, 1, value)}
      />
      <TextInput
        style={[styles.options, styles.optionWrong]}
        placeholder="Wrong Option"
        value={optionsInput[2]}
        onChangeText={(value) => handleOptionChange(number, 2, value)}
      />
      <TextInput
        style={[styles.options, styles.optionWrong]}
        placeholder="Wrong Option"
        value={optionsInput[3]}
        onChangeText={(value) => handleOptionChange(number, 3, value)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 340,
  },
  options: {
    width: "100%",
    maxWidth: 340,
    height: 45,
    borderRadius: 16,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderWidth: 2,
    justifyContent: "center",
    marginTop: 15,
    color: "#ffff",
    fontWeight: "bold",
  },
  optionCorrect: {
    borderColor: "green",
    backgroundColor: "rgba(0, 255, 0, 0.3)",
  },
  optionWrong: {
    borderColor: "red",
    backgroundColor: "rgba(255, 0, 0, 0.3)",
  },
});

export default SetQuizOption;
