// Firebase Initialzation
const firebaseConfig = {
    apiKey: "AIzaSyCPDgySQE3Oqu3IXgxbWXLQhjZPhbCNvQY",
    authDomain: "my-tabetomo.firebaseapp.com",
    projectId: "my-tabetomo",
    storageBucket: "my-tabetomo.firebasestorage.app",
    messagingSenderId: "780129124738",
    appId: "1:780129124738:web:01a30311719b87d0368f9b",
    measurementId: "G-NSGBD8ZKQ0"
  };

const app = firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics(app); 
const auth = firebase.auth();
const db = firebase.firestore();

// LOG IN FORM - Start
document.addEventListener('DOMContentLoaded', () => {  
    const loginForm = document.getElementById('login-form');
    const errorMsg = document.getElementById('login-error');

    if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const loginemail = document.getElementById('login-email').value.trim();
            const loginpassword = document.getElementById('login-password').value;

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
    const loginForm = document.getElementById('login-form');
    const errorMsg = document.getElementById('login-error');

    if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const loginemail = document.getElementById('login-email').value.trim();
            const loginpassword = document.getElementById('login-password').value;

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
    const signupForm = document.getElementById('signup-form');
    const errorMsg = document.getElementById('signup-error');

    if (signupForm) {
    signupForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const nickname = document.getElementById('nickname').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                error.textContent = 'Passwords do not match.';
                return;
            }
            errorMsg.textContent = '';

            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                const user = userCredential.user;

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

