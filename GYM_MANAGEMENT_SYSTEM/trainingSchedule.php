<?php

   $sessionId = $_POST["sessionId"];
   $date = $_POST["date"];
   $time = $_POST["time"];
   $duration = $_POST["duration"];
   $details = $_POST["details"];

   $conn = new mysqli('localhost', 'root', '', 'managemembers');

   if ($conn->connect_error) {
        die('Connection Failed: ' . $conn->connect_error);
    }else{

        if(empty($duration)) {
        die("Error: Duration field cannot be empty.");
       }

        $stmt = $conn->prepare("INSERT INTO trainingsch (sessionId, date, time, duration, details) VALUES (?, ?, ?, ?, ?)");

        $stmt->bind_param("sssss", $sessionId, $date, $time, $duration, $details);


        if ($stmt->execute()) {
            echo "Registered Successfully";
        } else {
            echo "Error: " . $stmt->error;
        }

        $stmt->close();
        $conn->close();
    }


?>
