<?php
// Set response headers
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

// Include database configuration
require_once('../quizAppPDODbConfig.php');

try {
    $input = json_decode(file_get_contents('php://input'), true);

    $userId = $input['userId'];

    if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
        echo json_encode(["status" => "error", "message" => "User id requires an int."]);
        exit();
    }

    // Check if the email exists
    $stmt = $conn->prepare("SELECT participated FROM users WHERE id = $userId");
    $stmt->execute();

    // Fetch result
    $participated = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Check if a result was found
    if ($participated) {
        echo json_encode([
            "status" => "success",
            "data" => $participated,
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "message" => "User not found.",
        ]);
    }
} catch (PDOException $e) {
    // Handle database exceptions
    echo json_encode([
        "status" => "error",
        "message" => "Database query failed: " . $e->getMessage(),
    ]);
} finally {
    // Close the database connection explicitly
    $conn = null;
}
?>

