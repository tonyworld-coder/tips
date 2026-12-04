<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Reading Input Data from React Native app
    $inputJSON = file_get_contents('php://input');
    $input = json_decode($inputJSON, true);

    // Validate the input data
    if (!isset($input['phone_number'], $input['amount'], $input['network'])) {
        echo json_encode(['error' => 'Missing required parameters']);
        exit();
    }
    
    try {
        $phone_number = $input['phone_number'];
        $amount = $input['amount'];
        $network = $input['network'];  

        $requestId = 'Airtime_' . round(microtime(true) * 1000);

        // Withdraw Airtime
        $payload = array(
            'network' => $network,
            'phone' => $phone_number, // Ensure phone is wrapped in quotes
            'plan_type' => 'VTU',
            'bypass' => false,
            'amount' => $amount,
            'request-id' => $requestId // Ensure request-id is a string
        );
        
        $ch = curl_init();
        
        // Set cURL options
        curl_setopt($ch, CURLOPT_URL, 'https://n3tdata.com/api/topup');
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $secrets = require __DIR__ . '/secrets.php';
        $headers = [
            'Authorization: Token ' . $secrets['n3tdata_token'],
            'Content-Type: application/json'
        ];
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        
        // Execute cURL request and handle the response
        $response = curl_exec($ch);
        
        // Check for errors
        if (curl_errno($ch)) {
            // Print cURL error if there is one
            echo json_encode([
                "status" => "error",
                "message" => "Curl error: " . curl_error($ch)
            ]);
        } else {
            // Decode the response from the API
            $response_data = json_decode($response, true);
        
            // Check if the response indicates success
            if (isset($response_data['status']) && $response_data['status'] == 'success') {
                echo json_encode([
                    "status" => "success",
                    "message" => "Data withdrawal successful!",
                    "data" => $response_data
                ]);
            } else {
                echo json_encode([
                    "status" => "error",
                    "message" => "Failed to withdraw data",
                    "data" => $response_data
                ]);
            }
        }
        
        // Close cURL resource
        curl_close($ch);
        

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