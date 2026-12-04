<?php

try {
    session_start();
    session_unset();
    session_destroy();
    echo json_encode(["status" => "success", "message" => "Logout successful."]);
} catch (\Throwable $th) {
    echo json_encode(["status" => "error", "message" => "Logout failed."]);
}


// echo 200;
?>