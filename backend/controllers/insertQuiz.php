<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");   

$data = json_decode(file_get_contents("php://input"), true);

$err = 0;

if (isset($data['questions']) && $data['questions'] !== "") {
    $questions = json_encode($data['questions']);
} else {
    $err = 1;
    echo json_encode(["status" => "error", "message" => "Invalid questions input"]);
}

if (isset($data['quizVideoLink']) && $data['quizVideoLink'] !== "") {
    $quizVideoLink = $data['quizVideoLink'];
} else {
    $err = 1;
    echo json_encode(["status" => "error", "message" => "Invalid quiz video link input"]);
}

if ($err == 0) {
    require('../quizAppMysqliDbConfig.php');

    // Prepared statement for secure insertion
    $stmt = $db->prepare("INSERT INTO quiz (questions, youTubeVideoLink) VALUES (?, ?)");
    $stmt->bind_param("ss", $questions, $quizVideoLink);
    
    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Quiz submitted successfully."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to submit quiz."]);
    }

    $stmt->close();
    $db->close();
}

?>

