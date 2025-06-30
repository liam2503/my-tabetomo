// Firebase Initialzation
let firebaseConfig = {
  apiKey: "AIzaSyCPDgySQE3Oqu3IXgxbWXLQhjZPhbCNvQY",
  authDomain: "my-tabetomo.firebaseapp.com",
  projectId: "my-tabetomo",
  storageBucket: "my-tabetomo.firebasestorage.app",
  messagingSenderId: "780129124738",
  appId: "1:780129124738:web:01a30311719b87d0368f9b",
  measurementId: "G-NSGBD8ZKQ0",
};

firebase.initializeApp(firebaseConfig);

document.addEventListener("turbo:frame-load", function () {
  document
    .getElementById("signup-form")
    .addEventListener("submit", signupsubmit);
});

function signupsubmit(event) {
  event.preventDefault();
  let su_nickname = document.getElementById("nickname").value.trim();
  let su_email = document.getElementById("email").value.trim();
  let su_pass = document.getElementById("password").value.trim();
  let su_confirm = document.getElementById("confirm-password").value.trim();

  if (su_confirm != su_pass) {
    document.getElementById("signup-error").textContent =
      "Your passwords do not match. Please try again.";
  } else {
    firebase
      .auth()
      .createUserWithEmailAndPassword(su_email, su_pass)
      .then((userCredential) => {
        var user = userCredential.user;
      })
      .catch((error) => {
        var errorCode = error.code;
      });
  }
}
