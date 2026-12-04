<?php
// Set response headers
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

// Include database configuration
require_once('../quizAppPDODbConfig.php');

$input = json_decode(file_get_contents("php://input"), true);

$userId = $input['userId'];

// // Validate User ID
if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
    echo json_encode(["status" => "error", "message" => "User ID must be an integer."]);
    exit();
}

try {
    // Fetch the most recent YouTube video link
    $stmt = $conn->prepare('SELECT push_token FROM users WHERE id = "' . $userId . '"');
    $stmt->execute();

    // Fetch the result
    $pushToken = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Check if a result was found
    if ($pushToken) {
        echo json_encode([
            "status" => "success",
            "data" => $pushToken,
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "message" => "No transaction found.",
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