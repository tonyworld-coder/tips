<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);

    // Sanitize inputs
    $email = filter_var(trim($input['email'] ?? ''), FILTER_SANITIZE_EMAIL);
    $password = trim($input['password'] ?? '');

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(["status" => "error", "message" => "Invalid email address"]);
        exit();
    }

    // Validate password
    if (empty($password)) {
        echo json_encode(["status" => "error", "message" => "Password cannot be empty"]);
        exit();
    }

    // Check if the email exists
    $stmt = $db->prepare("SELECT id, username, password, userType, image, points, participated, lastAirtimeWithdraw FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows === 0) {
        echo json_encode(["status" => "error", "message" => "Email does not exist"]);
        $stmt->close();
        exit();
    }

    // Fetch user data
    $stmt->bind_result($id, $username, $hashedPassword, $userType, $imagePath, $points, $participated, $lastAirtimeWithdraw);
    $stmt->fetch();

    // Verify password
    if (!password_verify($password, $hashedPassword)) {
        echo json_encode(["status" => "error", "message" => "Incorrect password"]);
        $stmt->close();
        exit();
    }

    // Check if an image exists and encode it as a base64 string
    $imageBase64 = null;
    if (!empty($imagePath) && file_exists($imagePath)) {
        $imageData = file_get_contents($imagePath);
        $imageBase64 = base64_encode($imageData);
    }

    // Successful login
    echo json_encode([
        "status" => "success",
        "message" => "Logged In Successfully.",
        "data" => [
            "id" => $id,
            "username" => $username,
            "email" => $email,
            "userType" => $userType,
            "image" => $imageBase64, // Base64-encoded image for easy transfer
            "points" => $points,
            "participated" => $participated,
            "lastAirtimeWithdraw" => $lastAirtimeWithdraw
        ]
    ]);

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>
