<?php
// Set response headers
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

// Include database configuration
require_once('../quizAppPDODbConfig.php');

try {
    // Prepare and execute the query
    $stmt = $conn->prepare("SELECT questions FROM quiz ORDER BY id DESC LIMIT 1");
    $stmt->execute();

    // Fetch the latest quiz
    $quizzes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if ($quizzes) {
        // Decode JSON string to an array
        foreach ($quizzes as &$quiz) {
            $quiz['questions'] = json_decode($quiz['questions'], true);
        }

        // Return success response with quiz data
        echo json_encode([
            "status" => "success",
            "data" => $quizzes,
        ]);
    } else {
        // Handle case when no quizzes are found
        echo json_encode([
            "status" => "error",
            "message" => "No quizzes found.",
        ]);
    }
} catch (PDOException $e) {
    // Handle database exceptions
    echo json_encode([
        "status" => "error",
        "message" => "Database query failed: " . $e->getMessage(),
    ]);
} finally {
    // Close the database connection
    $conn = null;
}
?>
