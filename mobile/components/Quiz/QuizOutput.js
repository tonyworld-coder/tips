import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";

import DarkScreenWrapper from "../wrapper/screens/DarkScreenWrapper";
import BounceAnimationWrapper from "../wrapper/animation/BounceAnimationWrapper";
import JumpingAnimationWrapper from "../wrapper/animation/JumpAnimationWrapper";
import Countdown from "../UI/countdown/countdown";
import QuizGame from "./QuizGame";

const QuizOutput = ({ setIsQuizFinished, setScore, score }) => {
  const [startGame, setStartGame] = useState(false);
  const [countdownCompleted, setCountdownCompleted] = useState(0);

  const startQuizHandler = () => {
    setStartGame(true);
    setTimeout(() => {
      setCountdownCompleted(1);
    }, 5000);
  };

  let content = (
    <DarkScreenWrapper>
      <JumpingAnimationWrapper toValue={-30} addFlex={true}>
        <BounceAnimationWrapper
          onPress={startQuizHandler}
          bgColor={{
            backgroundColor: "#007BFF",
            alignItems: "center",
            minWidth: "60%",
          }}
          icon="play-circle"
          scaleValue={1.2}
          scaleDuration={500}
          initialValue={1}
          initialDuration={500}
        >
          <Text style={styles.startQuizText}>Start Quiz?</Text>
        </BounceAnimationWrapper>
      </JumpingAnimationWrapper>
    </DarkScreenWrapper>
  );

  if (startGame) {
    content = (
      <View >
        {countdownCompleted <= 0 ? (
          <DarkScreenWrapper>
            <Countdown />
          </DarkScreenWrapper>
        ) : (
          <QuizGame
            setStartGame={setStartGame}
            setCountdownCompleted={setCountdownCompleted}
            setIsQuizFinished={setIsQuizFinished}
            setScore={setScore}
            score={score}
          />
        )}
      </View>
    );
  }

  return <View>{content}</View>;
};

export default QuizOutput;

const styles = StyleSheet.create({
  startQuizText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffff",
  },
});
