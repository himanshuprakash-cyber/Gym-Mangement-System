let loginButton = document.getElementById("loginBtn");

loginButton.addEventListener("click", function (event) {
  event.preventDefault(); // ⛔ Prevent form submission

  let emailValue = document.getElementById("email").value.trim();
  let passwordValue = document.getElementById("password").value.trim();

  let emailError = document.getElementById("emailError");
  let passwordError = document.getElementById("passwordError");

  let isValid = true;

  let emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  //Email Verification
  if (emailValue === "") {
    emailError.innerText = "Email Cannot be Empty";
    isValid = false;
  } else if (!emailPattern.test(emailValue)) {
    alert("Please enter a valid email address.");
    return;
  } else {
    emailError.innerText = "";
  }

  //Password Verification
  if (passwordValue === "") {
    passwordError.innerText = "Password cannot be Empty";
    isValid = false;
  } else if (passwordValue.length < 6) {
    passwordError.innerText = "Password must be atleast 6 characters";
    isValid = false;
  } else {
    passwordError.innerText = "";
  }

  //If All Validations Pass, log success
  if (isValid) {
    console.log("Login Successful!");
    window.location.href = "homepage.html";
  }
});
