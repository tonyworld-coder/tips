<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once('../quizAppMysqliDbConfig.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = htmlspecialchars(trim($_POST['username'] ?? ''));
    $email = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
    $password = trim($_POST['password'] ?? '');
    $imagePath = null;
    $pushToken = htmlspecialchars(trim($_POST['pushToken'] ?? ''));

    $deviceId = htmlspecialchars(trim($_POST['deviceId'] ?? ''));

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(["status" => "error", "message" => "Invalid email address"]);
        exit();
    }

    // Check if email already exists
    $emailCheckStmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $emailCheckStmt->bind_param("s", $email);
    $emailCheckStmt->execute();
    $emailCheckStmt->store_result();

    if ($emailCheckStmt->num_rows > 0) {
        echo json_encode(["status" => "error", "message" => "Email already exists"]);
        $emailCheckStmt->close();
        exit();
    }
    $emailCheckStmt->close();

    // Hash the password
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    // Check if an image file was uploaded
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $imageTmpName = $_FILES['image']['tmp_name'];
        $imageName = uniqid() . "_" . basename($_FILES['image']['name']);
        $imageDir = "../uploads/";
        $imagePath = $imageDir . $imageName;

        if (!is_dir($imageDir)) {
            mkdir($imageDir, 0755, true);
        }

        if (move_uploaded_file($imageTmpName, $imagePath)) {
            $imagePath = $db->real_escape_string($imagePath);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to move uploaded file"]);
            exit();
        }
    }

    // Check if this Device ID already exists
    $deviceIdCheckStmt = $db->prepare("SELECT id FROM users WHERE device_id = ?");
    $deviceIdCheckStmt->bind_param("s", $deviceId);
    $deviceIdCheckStmt->execute();
    $deviceIdCheckStmt->store_result();

    if ($deviceIdCheckStmt->num_rows() > 0) {
        echo json_encode(["status" => "error", "message" => "This device has already registered an account."]);
        $deviceIdCheckStmt->close();
        exit();
    }

    // Save user info and image path to the database
    $stmt = $db->prepare("INSERT INTO users (username, email, password, image, push_token, device_id) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $username, $email, $hashedPassword, $imagePath, $pushToken, $deviceId);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Login to continue."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to register user."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

$db->close();
?>