<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $email = filter_var(trim($input['email'] ?? ''), FILTER_SANITIZE_EMAIL);

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(["status" => "error", "message" => "Invalid email address"]);
        exit();
    }

    // Check if the email exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows === 0) {
        echo json_encode(["status" => "error", "message" => "Email not found"]);
        $stmt->close();
        exit();
    }

    // Fetch user data
    $stmt->bind_result($id);
    $stmt->fetch();

    // Generate a unique token
    // $token = bin2hex(random_bytes(50));

    // Generate a 6-digit OTP
    $otp = random_int(100000, 999999); // Generates a secure random number between 100000 and 999999
    
    // Hash the OTP using bcrypt
    $hashedOtp = password_hash($otp, PASSWORD_BCRYPT);
    $stmt->close();

    // Store token in the database with an expiration (e.g., 1 hour)
    // $expiry = date("Y-m-d H:i:s", strtotime("+1 hour"));

    // Store otp in the database with an expiration (e.g., 10 minutes)
    $expiry = date("Y-m-d H:i:s", strtotime("+10 minutes")); // OTP valid for 10 minutes
    $stmt = $db->prepare("INSERT INTO password_reset (email, otp, expires_at) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $email, $hashedOtp, $expiry);
    $stmt->execute();
    $stmt->close();

    // Send reset link with the valid otp to user's email
    mail($email, "Your OTP Code", "Your OTP is: $otp. It will expire in 10 minutes.");

    echo json_encode([
        "status" => "success",
        "message" => "An OTP has been sent to your email.\n\nCheck your spam, if not found in your inbox.",
        "data" => [
            "id" => $id,
            "email" => $email
        ]
    ]);
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>