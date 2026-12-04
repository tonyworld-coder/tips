<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: text/html; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $email = filter_var($_POST['email'], FILTER_SANITIZE_EMAIL);
    $reason = isset($_POST['reason']) ? htmlspecialchars($_POST['reason']) : 'No reason provided';

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo "<div style='color: red; font-weight: bold; padding: 10px; border-radius: 5px; background-color: #FFBABA; text-align: center;'>
                Invalid email format
              </div>";
        exit;
    }

    $to = "tips@quizcash.com.ng";
    $subject = "Account Deletion Request";
    $message = "User Email: $email\nReason: $reason";
    $headers = "From: no-reply@quizcash.com.ng\r\n" .
               "Reply-To: $email\r\n" .
               "Content-Type: text/plain; charset=UTF-8";

    if (mail($to, $subject, $message, $headers)) {
        echo "<div style='color: green; font-weight: bold; padding: 10px; border-radius: 5px; background-color: #DFF2BF; text-align: center;'>
                Your account deletion request has been received. We will process it within 7 days.
              </div>";
    } else {
        echo "<div style='color: red; font-weight: bold; padding: 10px; border-radius: 5px; background-color: #FFBABA; text-align: center;'>
                Failed to send request. Please try again later.
              </div>";
    }
} else {
    echo "<div style='color: red; font-weight: bold; padding: 10px; border-radius: 5px; background-color: #FFBABA; text-align: center;'>
            Invalid request method
          </div>";
}
