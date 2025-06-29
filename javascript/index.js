// MUSIC - Start
let intro = new Howl({
  src: ["sounds/createintro.ogg"],
  onend: function () {
    bgm.play();
  },
});

let bgm = new Howl({
  src: ["sounds/createpet.ogg"],
  loop: true,
});

intro.play();

let click = new Howl({
  src: ["sounds/click.mp3"],
});
// MUSIC - End


// Login Box Logic - Start
document.addEventListener('DOMContentLoaded', function () {
  let createBtn = document.getElementById('create-btn');
  createBtn.addEventListener('click', function () {
    Turbo.visit('signup.html', { frame: 'page' });
  });
});

document.addEventListener('turbo:frame-load', function () {
  let createBtn = document.getElementById('create-btn');
  createBtn.addEventListener('click', function () {
    Turbo.visit('signup.html', { frame: 'page' });
  });
});

document.addEventListener('turbo:frame-load', function () {
  let createBtn = document.getElementById('login-rtr-btn');
  createBtn.addEventListener('click', function () {
    Turbo.visit('index.html', { frame: 'page' });
  });
});

document.addEventListener('DOMContentLoaded', function () {
  let createBtn = document.getElementById('login-btn');
  createBtn.addEventListener('click', function () {
    window.location.href = "game.html";
  });
});

document.addEventListener('turbo:frame-load', function () {
  let createBtn = document.getElementById('login-btn');
  createBtn.addEventListener('click', function () {
    window.location.href = "game.html";;
  });
});
// Login Box Logic - End


// ANIMATIONS - Start
// Page Transitions
document.addEventListener('turbo:before-fetch-request', function (event) {
  let frame = event.target;
  if (frame.tagName.toLowerCase() === 'turbo-frame') {
    frame.style.opacity = 0;
    anime({
      targets: frame,
      opacity: 0,
      duration: 300,
      easing: 'easeInOutQuad',
    });
    click.play();
  }
});

document.addEventListener('turbo:frame-load', function (event) {
  let frame = event.target;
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

// Logo Animation
let logo = document.getElementById("logo");

logo.addEventListener("mouseenter", function () {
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

let mstiming = (60000 / 90) * 4;
setInterval(wiggleLogo, mstiming);

// Login Form Animation
let initdelay = 167;

window.addEventListener("DOMContentLoaded", function () {
  anime({
    targets: "#login-box, #info",
    translateY: [50, 0],
    opacity: [0, 1],
    delay: initdelay,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#login-email",
    opacity: [0, 1],
    delay: initdelay + 167,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#login-password",
    opacity: [0, 1],
    delay: initdelay + (167 + 333),
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#login-btn",
    opacity: [0, 1],
    delay: initdelay + (333 + 333 + 167),
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#create-btn",
    opacity: [0, 1],
    delay: initdelay + (333 + 333 + 167 + 50),
    duration: 800,
    easing: "easeOutExpo",
  });
});
// ANIMATIONS - End