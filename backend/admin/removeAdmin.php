<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
// Database connection
require_once('../quizAppMysqliDbConfig.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $post = json_decode(file_get_contents("php://input"), true);

    $userId = $post['adminId'];
    // Validate User ID
    if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
        echo json_encode(["status" => "error", "message" => "User ID must be an integer."]);
        exit();
    }

    $userType = 'user';

    // Update username path in the database
    $sql = "UPDATE users SET userType = ? WHERE id = ?";
    $stmt = $db->prepare($sql);

    if ($stmt === false) {
        echo json_encode(["status" => "error", "message" => "Failed to prepare SQL statement."]);
        exit();
    }

    $stmt->bind_param("si", $userType, $userId);

    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "Admin removed successfully.",
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to remove admin."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
}

$db->close();
?>