<?php

$err = 0;

if (isset($_POST['title']) && $_POST['title'] != "") {
    $title = $_POST['title'];
} else {
    $err = 1;
}
if (isset($_POST['body']) && $_POST['body'] != "") {
    $body = $_POST['body'];
} else {
    $err = 1;
}
if ($err == 0) {

    require_once('../quizAppPDODbConfig.php');

    try {
        $stmt = $conn->prepare("SELECT push_token FROM users");
        $stmt->execute();
        $tokens = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Prepare the Expo push notification endpoint
        $url = 'https://exp.host/--/api/v2/push/send';

        // Initialize multi-cURL
        $multiCurl = [];
        $mh = curl_multi_init();
        
        // Loop through each token and set up the cURL requests
        foreach ($tokens as $token) {
            $message = [
                'to' => $token['push_token'],
                'sound' => 'default',
                'title' => $title,
                'body' => $body,
                'data' => ['extra_data' => 'value']  // Optional additional data
            ];

            // Initialize cURL for each request
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
            ]);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($message));

            // Add the cURL handle to the multi-cURL
            curl_multi_add_handle($mh, $ch);
            $multiCurl[] = $ch;
        }

        // Execute all the requests in parallel
        $running = null;
        do {
            curl_multi_exec($mh, $running);
            curl_multi_select($mh);
        } while ($running > 0);

        // Process the responses
        foreach ($multiCurl as $ch) {
            $response = curl_multi_getcontent($ch);
            $response_data = json_decode($response, true);

            // Handle response, e.g., log success/failure
            if (isset($response_data['data']['status']) && $response_data['data']['status'] === 'ok') {
                echo 'Push notification sent successfully' . "\n";
            } else {
                // Handle error or invalid tokens here
                echo 'Error: ' . print_r($response_data, true) . "\n";
            }

            // Close the cURL handle
            curl_multi_remove_handle($mh, $ch);
            curl_close($ch);
        }

        // Close the multi-cURL handle
        curl_multi_close($mh);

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
}

?>
