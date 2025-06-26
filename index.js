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
document.addEventListener('DOMContentLoaded', () => {
  const createBtn = document.getElementById('login-btn');
  if (createBtn) {
    createBtn.addEventListener('click', () => {
      window.location.href = 'game.html'; 
    });
  }
});

document.addEventListener('turbo:frame-load', () => {
  const createBtn = document.getElementById('login-btn');
  if (createBtn) {
    createBtn.addEventListener('click', () => {
      window.location.href = 'game.html'; 
    });
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const createBtn = document.getElementById('create-btn');
  createBtn.addEventListener('click', () => {
    Turbo.visit('signup.html', { frame: 'page' });
  });
});

document.addEventListener('turbo:frame-load', () => {
  const createBtn = document.getElementById('create-btn');
  createBtn.addEventListener('click', () => {
    Turbo.visit('signup.html', { frame: 'page' });
  });
});

document.addEventListener('turbo:frame-load', () => {
  const createBtn = document.getElementById('login-rtr-btn');
  createBtn.addEventListener('click', () => {
    Turbo.visit('index.html', { frame: 'page' });
  });
});
//Login Box Logic - End

// ANIMATIONS - Start
//Page Transitions
document.addEventListener('turbo:before-fetch-request', (event) => {
  const frame = event.target;
  if (frame.tagName.toLowerCase() === 'turbo-frame') {
    frame.style.opacity = 0;
    anime({
      targets: frame,
      opacity: 0,
      duration: 300,
      easing: 'easeInOutQuad',
    });
  }
});

document.addEventListener('turbo:frame-load', (event) => {
  const frame = event.target;
  if (frame.tagName.toLowerCase() === 'turbo-frame') {
    frame.style.opacity = 0;
    anime({
      targets: frame,
      opacity: [0, 1],
      duration: 300,
      easing: 'easeInOutQuad',
    });
  }
});

//Logo Animation
const logo = document.getElementById("logo");

logo.addEventListener("mouseenter", () => {
  anime({
    targets: logo,
    rotate: [
      { value: -3, duration: 100 },
      { value: 3, duration: 100 },
      { value: -1, duration: 100 },
      { value: 0, duration: 100 },
    ],
    easing: "easeInOutSine",
  });
});

function wiggleLogo() {
  anime({
    targets: logo,
    rotate: [
      { value: -3, duration: 100 },
      { value: 3, duration: 100 },
      { value: -1, duration: 100 },
      { value: 0, duration: 100 },
    ],
    easing: "easeInOutSine",
  });
}

const mstiming = (60000 / 90) * 4;
setInterval(wiggleLogo, mstiming);

//Login Form Animation
let initdelay = 200;

window.addEventListener("DOMContentLoaded", () => {
  anime({
    targets: "#login-box, #info",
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


