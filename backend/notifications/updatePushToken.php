<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    // Get POST data from the React Native app
    $userId = $input['userId'];
    $pushToken = $input['pushToken'];

    // Validate data (ensure they're not empty and are valid)
    if (!empty($userId) && !empty($pushToken)) {
        // Update the points in the database
        $sql = "UPDATE users SET push_token = ? WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->bind_param("si", $pushToken, $userId);

        if ($stmt->execute()) {
            echo json_encode([
                "status" => "success",
                "message" => "Push token updated successfully.",
                "data" => ["updatedPushToken" => $pushToken]
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Error updating push token."]);
        }

        $stmt->close();
    } else {
        echo json_encode(["status" => "error", "message" => "Invalid input"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>