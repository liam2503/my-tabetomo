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
  el: '#login-box',
  data: {
    showLogin: true,
    login: {
      email: '',
      password: ''
    },
    signup: {
      email: '',
      password: ''
    }
  },
  methods: {
    toggleForm() {
      this.showLogin = !this.showLogin;
    },
    submitLogin() {
      console.log('Login submitted:', this.login);
      window.location.href = "game.html";
    },
    submitSignup() {
      console.log('Signup submitted:', this.signup);
    }
  }
});
//Login Box Logic - End


// ANIMATIONS - Start
  //Logo Animation
  const logo = document.getElementById('logo')

  logo.addEventListener('mouseenter', () => {
    anime({
      targets: logo,
      rotate: [
        { value: -3, duration: 100 },
        { value: 3, duration: 100 },
        { value: -1, duration: 100 },
        { value: 0, duration: 100 }
      ],
      easing: 'easeInOutSine'
    });
  });

  function wiggleLogo() {
    anime({
      targets: logo,
      rotate: [
        { value: -3, duration: 100 },
        { value: 3, duration: 100 },
        { value: -1, duration: 100 },
        { value: 0, duration: 100 }
      ],
      easing: 'easeInOutSine'
    });
  }

  const mstiming = (60000 / 90) * 4;
  setInterval(wiggleLogo, mstiming);

  //Login Form Animation
  window.addEventListener('DOMContentLoaded', () => {
    anime({
      targets: '#header',
      translateY: [0, 5], 
      opacity: [0, 1],
      delay: 500,
      duration: 800,
      easing: 'easeOutExpo'
    });
    
    anime({
      targets: '#login-box',
      translateY: [50, 0], 
      opacity: [0, 1],
      delay: 1000,
      duration: 800,
      easing: 'easeOutExpo'
    });

    anime({
      targets: '#email',
      opacity: [0, 1],
      delay: 1200,
      duration: 800,
      easing: 'easeOutExpo'
    });

    anime({
      targets: '#passw',
      opacity: [0, 1],
      delay: 1400,
      duration: 800,
      easing: 'easeOutExpo'
    });

    anime({
      targets: '#login-btn',
      opacity: [0, 1],
      delay: 1600,
      duration: 800,
      easing: 'easeOutExpo'
    });

    anime({
      targets: '#create-btn',
      opacity: [0, 1],
      delay: 1800,
      duration: 800,
      easing: 'easeOutExpo'
    });
  });
// ANIMATIONS - End


  