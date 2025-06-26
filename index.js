//MUSIC - Start
const intro = new Howl({
  src: ["createintro.ogg"],
  onend: function () {
    bgm.play();
  },
});

const bgm = new Howl({
  src: ["createpet.ogg"],
  loop: true,
  html5: false,
});

intro.play();
//MUSIC - End

//Login Box Logic - Start
new Vue({
  el: "#login-box",
  data: {
    showLogin: true,
    login: {
      email: "",
      password: "",
    },
    signup: {
      email: "",
      password: "",
    },
  },
  methods: {
    toggleForm() {
      this.showLogin = !this.showLogin;
    },
    submitLogin() {
      console.log("Login submitted:", this.login);
      window.location.href = "game.html";
    },
    submitSignup() {
      console.log("Signup submitted:", this.signup);
    },
  },
});
//Login Box Logic - End

//Login Form Animation
let initdelay = 500;

window.addEventListener("DOMContentLoaded", () => {
  anime({
    targets: "#login-box",
    translateY: [50, 0],
    opacity: [0, 1],
    delay: initdelay,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#email",
    opacity: [0, 1],
    delay: initdelay+200,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#passw",
    opacity: [0, 1],
    delay: initdelay+400,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#login-btn",
    opacity: [0, 1],
    delay: initdelay+600,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#create-btn",
    opacity: [0, 1],
    delay: initdelay+800,
    duration: 800,
    easing: "easeOutExpo",
  });
});
// ANIMATIONS - End
