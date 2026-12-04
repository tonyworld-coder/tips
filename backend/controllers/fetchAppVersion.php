<?php
// Set response headers
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

// Include database configuration
require_once('../quizAppPDODbConfig.php');

try {
    // Fetch Latest App version
    $stmt = $conn->prepare("SELECT * FROM appVersion");
    $stmt->execute();

    // Fetch result
    $appVersion = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Check if a result was found
    if ($appVersion) {
        echo json_encode([
            "status" => "success",
            "data" => $appVersion,
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "message" => "App version not found.",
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

