<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    // Get POST data from the React Native app
    $userId = $input['id'];
    $newPoints = $input['point'];

    // Validate data (ensure they're not empty and are valid)
    if (!empty($userId) && is_numeric($newPoints)) {
        // Update the points in the database
        $sql = "UPDATE users SET points = ? WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->bind_param("ii", $newPoints, $userId);

        if ($stmt->execute()) {
            echo json_encode([
                "status" => "success",
                "message" => "Points updated successfully.",
                "data" => ["updatedPoints" => $newPoints]
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Error updating points."]);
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