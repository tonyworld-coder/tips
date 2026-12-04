<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
// Database connection
require_once('../quizAppMysqliDbConfig.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $userId = $_POST['userId'];
    // Validate User ID
    if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
        echo json_encode(["status" => "error", "message" => "User ID must be an integer."]);
        exit();
    }

    $username = htmlspecialchars(trim($_POST['username'] ?? ''));

    // Update username path in the database
    $sql = "UPDATE users SET username = ? WHERE id = ?";
    $stmt = $db->prepare($sql);

    if ($stmt === false) {
        echo json_encode(["status" => "error", "message" => "Failed to prepare SQL statement."]);
        exit();
    }

    $stmt->bind_param("si", $username, $userId);

    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "Username updated successfully.",
            "data" => [
                "username" => $username,
            ],
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to update username."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
}

$db->close();
?>