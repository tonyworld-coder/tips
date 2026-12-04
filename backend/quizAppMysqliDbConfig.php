<?php
$db = new mysqli('localhost', 'root', '', 'quizapp');

if ($db->connect_error) {
    // die('Database connection error. Please try again later!');
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    // exit;
}
?>