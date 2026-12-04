import { View } from "react-native";

import SetQuizQuestion from "./SetQuizQuestion";
import SetQuizOption from "./SetQuizOption";

const SetQuizAssembled = ({
  number,
  questionInput,
  handleQuestionChange,
  optionsInput,
  handleOptionChange,
}) => {
  return (
    <View style={{ marginRight: 30 }}>
      <SetQuizQuestion
        number={number}
        questionInput={questionInput}
        handleQuestionChange={handleQuestionChange}
      />
      <SetQuizOption
        number={number}
        handleOptionChange={handleOptionChange}
        optionsInput={optionsInput}
      />
    </View>
  );
};

export default SetQuizAssembled;
