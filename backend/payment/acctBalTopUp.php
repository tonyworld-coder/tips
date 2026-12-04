<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $secrets = require __DIR__ . '/secrets.php';

        // Authenticate user
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, "https://n3tdata.com/api/user");
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        curl_setopt(
            $ch,
            CURLOPT_HTTPHEADER,
            [
                "Authorization: Basic " . base64_encode($secrets['n3tdata_user'] . ':' . $secrets['n3tdata_password']),
            ]
        );
        $json = curl_exec($ch);

        echo json_encode([
            "status" => "success",
            "message" => "Top-up Balance fetched successfully!",
            "data" => $json
        ]);

    } catch (PDOException $e) {
        // Handle database exceptions
        echo json_encode([
            "status" => "error",
            "message" => "Data topup failed: " . $e->getMessage(),
        ]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}
?>