<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    // Get POST data from the React Native app
    $userId = $input['userId'];
    $password = trim($input['newPassword'] ?? '');

    if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
        echo json_encode(["status" => "error", "message" => "User id requires an int."]);
        exit();
    }

    // Hash the password
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    // Update the points in the database
    $sql = "UPDATE users SET password = ? WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->bind_param("si", $hashedPassword, $userId);

    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "Login with your new password.",
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error resetting password. Please try again later."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>