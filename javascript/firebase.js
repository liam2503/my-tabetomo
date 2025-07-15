// Firebase Initialzation
const firebaseConfig = {
  apiKey: "AIzaSyCPDgySQE3Oqu3IXgxbWXLQhjZPhbCNvQY",
  authDomain: "my-tabetomo.firebaseapp.com",
  projectId: "my-tabetomo",
  storageBucket: "my-tabetomo.firebasestorage.app",
  messagingSenderId: "780129124738",
  appId: "1:780129124738:web:01a30311719b87d0368f9b",
  measurementId: "G-NSGBD8ZKQ0",
};

//Firebase Auth
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

//Firestore
const db = firebase.firestore();

// Sign Up Form / Login Form Finders
document.addEventListener("DOMContentLoaded", function () {
  let liform = document.getElementById("login-form");
  if (liform) {
    liform.addEventListener("submit", loginsubmit);
  }
});

document.addEventListener("turbo:frame-load", function () {
  const suform = document.getElementById("signup-form");
  if (suform) {
    suform.addEventListener("submit", signupsubmit);
  }

  liform = document.getElementById("login-form");
  if (liform) {
    liform.addEventListener("submit", loginsubmit);
  }
});

// Firebase Sign Up Processing
function signupsubmit(event) {
  event.preventDefault();

  const su_nickname = document.getElementById("nickname").value.trim();
  const su_email = document.getElementById("email").value.trim();
  const su_pass = document.getElementById("password").value.trim();
  const su_confirm = document.getElementById("confirm-password").value.trim();
  const su_errorMsg = document.getElementById("signup-error");

  if (su_confirm !== su_pass) {
    su_errorMsg.textContent = "Your passwords do not match. Please try again.";
    return;
  }

  auth
    .createUserWithEmailAndPassword(su_email, su_pass)
    .then(function (userCredential) {
      const user = userCredential.user;
      su_errorMsg.textContent = "";

      // Get current date in YYYY-MM-DD format
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0'); 
      const day = String(today.getDate()).padStart(2, '0');
      const joinDate = `${year}-${month}-${day}`;

      db.collection("users")
        .doc(user.uid)
        .set({
          tutorialCompleted: false,
          'join-date': joinDate, 
          name: su_nickname,
          selectedBackground: "default",
          selectedPet: "cat",
          music: "Default",
          consecutiveDays: 0,
        lastLoginDate: joinDate,
        healthStatus: "Healthy",
        gender: 1,
        age: 0,
        exerciseLevel: 1,
        goal: 0,
        height: 0,
        targetCalories: 0,
        tdee: 0,
        weight: 0,
        })
        .then(function () {
          window.location.href = "/game.html";
        })
        .catch(function (error) {
          su_errorMsg.textContent = error.message;
        });
    })
    .catch(function (error) {
      su_errorMsg.textContent = error.message;
    });
}

// Firebase Log In Processing
function loginsubmit(event) {
  event.preventDefault();

  const li_email = document.getElementById("login-email").value.trim();
  const li_pass = document.getElementById("login-password").value.trim();
  const li_errorMsg = document.getElementById("login-error");

  auth
    .signInWithEmailAndPassword(li_email, li_pass)
    .then((userCredential) => {
      const user = userCredential.user;
      li_errorMsg.textContent = "";

      window.location.href = "/game.html";
    })
    .catch((error) => {
      const errorMessage = error.message;
      li_errorMsg.textContent = errorMessage;
      console.log(errorMessage);
    });
}

// Globally Available Firebase
window.firebaseAuth = auth;
window.firebaseDB = db;
window.user = null;

auth.onAuthStateChanged(function (u) {
  window.user = u;
});