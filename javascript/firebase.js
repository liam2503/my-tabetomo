// Firebase Initialzation
let firebaseConfig = {
    apiKey: "AIzaSyCPDgySQE3Oqu3IXgxbWXLQhjZPhbCNvQY",
    authDomain: "my-tabetomo.firebaseapp.com",
    projectId: "my-tabetomo",
    storageBucket: "my-tabetomo.firebasestorage.app",
    messagingSenderId: "780129124738",
    appId: "1:780129124738:web:01a30311719b87d0368f9b",
    measurementId: "G-NSGBD8ZKQ0"
  };

let app = firebase.initializeApp(firebaseConfig);
let analytics = firebase.analytics(app); 
let auth = firebase.auth();
let db = firebase.firestore();

// LOG IN FORM - Start
document.addEventListener('DOMContentLoaded', () => {  
    let loginForm = document.getElementById('login-form');
    let errorMsg = document.getElementById('login-error');

    if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            let loginemail = document.getElementById('login-email').value.trim();
            let loginpassword = document.getElementById('login-password').value;

            errorMsg.textContent = '';

            auth.signInWithEmailAndPassword(loginemail, loginpassword)
                .then((userCredential) => {
                    window.location.href = 'game.html';
                })

            .catch((error) => {
                console.error('Error:', error.code, error.message);

                if (error.code === 'auth/invalid-login-credentials') {
                    errorMsg.textContent = 'Email or Password is incorrect. Please try again.';
                }
                else {
                    errorMsg.textContent = 'Unable to log in. Please try again.';
                }
            });
        });
    }
});

document.addEventListener('turbo:frame-load', () => {  
    let loginForm = document.getElementById('login-form');
    let errorMsg = document.getElementById('login-error');

    if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            let loginemail = document.getElementById('login-email').value.trim();
            let loginpassword = document.getElementById('login-password').value;

            errorMsg.textContent = '';

            auth.signInWithEmailAndPassword(loginemail, loginpassword)
                .then((userCredential) => {
                    window.location.href = 'game.html';
                })

            .catch((error) => {
                console.error('Error:', error.code, error.message);

                if (error.code === 'auth/invalid-login-credentials') {
                    errorMsg.textContent = 'Email or Password is incorrect. Please try again.';
                }
                else {
                    errorMsg.textContent = 'Unable to log in. Please try again.';
                }
            });
        });
    }
});
// LOG IN FORM - End


// SIGN UP FORM - Start
document.addEventListener('turbo:frame-load', () => {  
    let signupForm = document.getElementById('signup-form');
    let errorMsg = document.getElementById('signup-error');

    if (signupForm) {
    signupForm.addEventListener('submit', (event) => {
            event.preventDefault();

            let nickname = document.getElementById('nickname').value.trim();
            let email = document.getElementById('email').value.trim();
            let password = document.getElementById('password').value;
            let confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                error.textContent = 'Passwords do not match.';
                return;
            }
            errorMsg.textContent = '';

            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                let user = userCredential.user;

            return db.collection('users').doc(user.uid).set({
                nickname: nickname,
                email: email,
                password: password,
                createdAt: new Date()
            });
            })
            .then(() => {
                Turbo.visit('index.html');
            })

            .catch((error) => {
                console.error('Error:', error.code, error.message);

                if (error.code === 'auth/weak-password') {
                    errorMsg.textContent = 'Your password is too short. It should be at least 6 characters long.';
                } 
                else if (error.code === 'auth/email-already-in-use') {
                    errorMsg.textContent = 'This email address is already in use.';
                }
                else {
                    errorMsg.textContent = 'Unable to sign up. Please try again.';
                }
            });
        });
    }
});
// SIGN UP FORM - End

