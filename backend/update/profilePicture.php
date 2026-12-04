<?php
// header("Access-Control-Allow-Origin: https://yourdomain.com"); // Restrict origin
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database connection
require_once('../quizAppMysqliDbConfig.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $userId = $_POST['userId'];
    $imagePath = null;

    // Validate User ID
    if (filter_var($userId, FILTER_VALIDATE_INT) === false) {
        echo json_encode(["status" => "error", "message" => "User ID must be an integer."]);
        exit();
    }

    // Check if an image file was uploaded
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $imageTmpName = $_FILES['image']['tmp_name'];
        $imageName = uniqid() . "_" . basename($_FILES['image']['name']);
        $imageDir = "../uploads/";
        $imagePath = $imageDir . $imageName;

        // Validate file type
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg', 'image/svg'];
        $fileMimeType = mime_content_type($imageTmpName);

        if (!in_array($fileMimeType, $allowedMimeTypes)) {
            echo json_encode(["status" => "error", "message" => "Only image files are allowed."]);
            exit();
        }

        // Create upload directory if it doesn't exist
        if (!is_dir($imageDir)) {
            mkdir($imageDir, 0755, true);
        }

        // Move the uploaded file
        if (!move_uploaded_file($imageTmpName, $imagePath)) {
            echo json_encode(["status" => "error", "message" => "Failed to move uploaded file."]);
            exit();
        }
    } else {
        echo json_encode(["status" => "error", "message" => "No image uploaded."]);
        exit();
    }

    // Update image path in the database
    $sql = "UPDATE users SET image = ? WHERE id = ?";
    $stmt = $db->prepare($sql);

    if ($stmt === false) {
        echo json_encode(["status" => "error", "message" => "Failed to prepare SQL statement."]);
        exit();
    }

    $stmt->bind_param("si", $imagePath, $userId);

    // Check if an image exists and encode it as a base64 string
    $imageBase64 = null;
    if (!empty($imagePath) && file_exists($imagePath)) {
        $imageData = file_get_contents($imagePath);
        $imageBase64 = base64_encode($imageData);
    }

    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "Profile picture uploaded successfully.",
            "data" => [
                "image" => $imageBase64,
            ],
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to upload profile picture."]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
}

$db->close();
?>