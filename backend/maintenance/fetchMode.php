<?php
// Set response headers
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

// Include database configuration
require_once('../quizAppPDODbConfig.php');

try {
    // Fetch the most recent YouTube video link
    $stmt = $conn->prepare("SELECT status FROM maintenance");
    $stmt->execute();

    // Fetch the result
    $status = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Check if a result was found
    if ($status) {
        echo json_encode([
            "status" => "success",
            "data" => $status,
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "message" => "Status not found.",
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
