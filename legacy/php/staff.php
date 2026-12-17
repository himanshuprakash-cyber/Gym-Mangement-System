<?php


    $firstName = $_POST["firstName"];
    $lastName = $_POST["lastName"];
    $Gender = $_POST["Gender"];
    $email = $_POST["email"];
    $number = $_POST["number"];
    $address = $_POST["address"];
     
    //Database Connection
     $conn = new mysqli('localhost', 'root', '', 'managemembers');

if ($conn->connect_error) {
    die('Connection Failed: ' . $conn->connect_error);
} else {
    $stmt = $conn->prepare("INSERT INTO staffregistration (firstName, lastName, Gender, email, address, number) VALUES (?, ?, ?, ?, ?, ?)");

    $stmt->bind_param("ssssss", $firstName, $lastName, $Gender, $email, $address, $number);

    if ($stmt->execute()) {
        echo "Registered Successfully";
    } else {
        echo "Error: " . $stmt->error;
    }

    $stmt->close();
    $conn->close();
} 

?>