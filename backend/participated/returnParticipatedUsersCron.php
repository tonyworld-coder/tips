<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $participated = "true";
    $notParticipated = "false";
    $userType = "user";

    $sql = "UPDATE users SET participated = ? WHERE participated = ? AND userType = ?";
    $stmt = $db->prepare($sql);
    $stmt->bind_param("sss", $notParticipated, $participated, $userType);

    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "User participation updated successfully.",
            "data" => ["participated" => $notParticipated]
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error updating users participation."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>