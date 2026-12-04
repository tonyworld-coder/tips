<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
// Database connection
require_once('../quizAppMysqliDbConfig.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    $userId = $input['userId'];
    // Validate User ID
    if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
        echo json_encode(["status" => "error", "message" => "User ID must be an integer."]);
        exit();
    }

    $points = htmlspecialchars(trim($input['points'] ?? ''));
    
    $setAirtimeLastWithdrawDateTime = trim($input['setAirtimeLastWithdrawDateTime'] ?? '');

    // Update username path in the database
    $sql = "UPDATE users SET points = ?, lastAirtimeWithdraw = ? WHERE id = ?";
    $stmt = $db->prepare($sql);

    if ($stmt === false) {
        echo json_encode(["status" => "error", "message" => "Failed to prepare SQL statement."]);
        exit();
    }

    $stmt->bind_param("ssi", $points, $setAirtimeLastWithdrawDateTime, $userId);

    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "Points updated successfully.",
            "data" => [
                "points" => $points,
                "setAirtimeLastWithdrawDateTime" => $setAirtimeLastWithdrawDateTime
            ],
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to update points."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
}

$db->close();
?>