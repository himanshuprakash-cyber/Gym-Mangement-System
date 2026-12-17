<?php
 
 $equipmentId = $_POST['equipmentId'];
 $equipmentName = $_POST['equipmentName'];
 $equipmentType = $_POST['equipmentType'];
 $purchaseDate = $_POST['purchaseDate'];
 $conditionEqp = $_POST['conditionEqp']; 

 //connection
 $conn = new mysqli('localhost', 'root','', 'managemembers');
 if ($conn->connect_error) {
    die('Connection Failed: ' . $conn->connect_error);
}else {
    $stmt = $conn->prepare("INSERT INTO equipments (equipmentId, equipmentName, equipmentType, purchaseDate, conditionEqp) VALUES (?, ?, ?, ?, ?)");

    $stmt->bind_param("sssss", $equipmentId, $equipmentName, $equipmentType, $purchaseDate, $conditionEqp);

    if ($stmt->execute()) {
        echo "Registered Successfully";
    } else {
        echo "Error: " . $stmt->error;
    }

    $stmt->close();
    $conn->close();
}



?>