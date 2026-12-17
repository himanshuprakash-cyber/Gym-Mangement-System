import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-analytics.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCrJFQDl-u-OlysVcoWfbPmkokpF8yLfPo",
  authDomain: "my-gym-1032233876.firebaseapp.com",
  projectId: "my-gym-1032233876",
  storageBucket: "my-gym-1032233876.appspot.com", // Corrected line
  messagingSenderId: "412752198285",
  appId: "1:412752198285:web:d483bff83b37035a1b00c4",
  measurementId: "G-9BEPSFYHDG",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const auth = getAuth(app);
auth.languageCode = "en";

const provider = new GoogleAuthProvider();

const googlelogin = document.getElementById("google-login-btn");
if (googlelogin) {
  googlelogin.addEventListener("click", function (event) {
  event.preventDefault(); // Prevent default behavior

  signInWithPopup(auth, provider)
    .then((result) => {
      console.log("✅ Google Sign-In Success:", result.user);
      alert("Login Successful! Redirecting...");
      window.location.href = "../index.html"; // Redirect on success
    })
    .catch((error) => {
      console.error("❌ Google Sign-In Error:", error);
      alert("Error: " + error.message);
    });
  });
}
