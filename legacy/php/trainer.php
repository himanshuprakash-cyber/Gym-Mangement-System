<?php
    $firstName = $_POST["firstName"];
    $lastName = $_POST["lastName"];
    $gender = $_POST["gender"];
    $email = $_POST["email"];
    $number = $_POST["number"];
    $address = $_POST["address"];

    $conn = new mysqli('localhost', 'root', '', 'managemembers');

    if ($conn->connect_error) {
        die('Connection Failed: ' . $conn->connect_error);
    } else {
        $stmt = $conn->prepare("INSERT INTO trainerreg (firstName, lastName, Gender, email, address, number) VALUES (?, ?, ?, ?, ?, ?)");

        $stmt->bind_param("sssssi", $firstName, $lastName, $gender, $email, $address, $number);

        if ($stmt->execute()) {
            echo "Registered Successfully";
        } else {
            echo "Error: " . $stmt->error;
        }

        $stmt->close();
        $conn->close();
    }
?>



