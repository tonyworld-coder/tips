<?php
// Set response headers
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

// Include database configuration
require_once('../quizAppPDODbConfig.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    $searchAdmin = filter_var(trim($input['searchInput'] ?? ''), FILTER_SANITIZE_EMAIL);
    // Validate Email Address
    if (filter_var($searchAdmin, FILTER_VALIDATE_EMAIL) === false) {
        echo json_encode(["status" => "error", "message" => "Invalid email address"]);
        exit();
    }

    try {
        // Fetch the most recent YouTube video link
        $stmt = $conn->prepare('SELECT id, username, email FROM users WHERE email = "' . $searchAdmin . '"');
        $stmt->execute();

        // Fetch the result
        $searchResult = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Check if a result was found
        if ($searchResult) {
            echo json_encode([
                "status" => "success",
                "message" => "User found.",
                "data" => $searchResult,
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
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
}
?>