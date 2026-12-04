<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");   

$data = json_decode(file_get_contents("php://input"), true);

$err = 0;

if (isset($data['transaction']) && $data['transaction'] !== "") {
    $transaction = json_encode($data['transaction']);
} else {
    $err = 1;
    echo json_encode(["status" => "error", "message" => "Invalid transaction input"]);
}

if (isset($data['amount']) && $data['amount'] !== "") {
    $amount = $data['amount'];
} else {
    $err = 1;
    echo json_encode(["status" => "error", "message" => "Invalid amount input"]);
}

if (isset($data['userId']) && $data['userId'] !== "") {
    $userId = $data['userId'];
} else {
    $err = 1;
    echo json_encode(["status" => "error", "message" => "Invalid userId input"]);
}

if ($err == 0) {
    require('../quizAppMysqliDbConfig.php');

    // Prepared statement for secure insertion
    $stmt = $db->prepare("INSERT INTO transactions (transaction, amount, userId) VALUES (?, ?, ?)");
    $stmt->bind_param("ssi", $transaction, $amount, $userId);
    
    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Transaction submitted successfully."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to submit transaction."]);
    }

    $stmt->close();
    $db->close();
}

?>

