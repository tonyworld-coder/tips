<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once("../quizAppMysqliDbConfig.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Validate OTP
    $input = json_decode(file_get_contents('php://input'), true);
    $email = filter_var($input['email'], FILTER_SANITIZE_EMAIL);
    $otp = trim($input['otp']);

    $stmt = $db->prepare("SELECT otp, expires_at FROM password_reset WHERE email = ? ORDER BY created_at DESC LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();
    $stmt->bind_result($storedOtp, $expiresAt);
    $stmt->fetch();

    $storedHashedOtp = password_verify($otp, $storedOtp);

    if ($stmt->num_rows === 0 || !$storedHashedOtp || strtotime($expiresAt) < time()) {
        echo json_encode(["status" => "error", "message" => "Invalid or expired OTP."]);
    } else {
        echo json_encode([
            "status" => "success",
            "message" => "OTP verified successfully.",
        ]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>