let intro = new Howl({
  src: ["sounds/createintro.mp3"],
  onend: function() {
    bgm.play();
  },
});

let bgm = new Howl({
  src: ["sounds/createpet.mp3"],
  loop: true,
});

let clickSound = new Howl({
  src: ["sounds/click.mp3"],
});
clickSound.volume(0.5);

let clickScreenHandled = false;

function handleClickScreen() {
  if (clickScreenHandled) return;
  clickScreenHandled = true;

  const clickScreenElem = document.getElementById("click-screen");
  
  if (clickScreenElem) {
      anime({
        targets: clickScreenElem,
        opacity: [1, 0],
        duration: 200,
        easing: "easeOutQuad",
        complete: function() {
          clickScreenElem.remove();
        },
      });
  }

  document.getElementById("page").classList.remove("hidden");
  document.getElementById("main-header").classList.remove("hidden");
  document.getElementById("main-footer").classList.remove("hidden");
  intro.play();

  function wiggleLogo() {
    let logo = document.getElementById("logo");
    if (logo) {
        anime({
          targets: logo,
          rotate: [{
            value: -3,
            duration: 100
          }, {
            value: 3,
            duration: 100
          }, {
            value: -1,
            duration: 100
          }, {
            value: 0,
            duration: 100
          }, ],
          easing: "easeInOutSine",
        });
    }
  }

  let mstiming = (60000 / 90) * 4;
  setInterval(wiggleLogo, mstiming);

  let initdelay = 167;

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
}

function setupButtonListeners() {
  let createBtn = document.getElementById("create-btn");
  if (createBtn) {
      createBtn.addEventListener("click", function() {
        if (typeof Turbo !== 'undefined') {
            Turbo.visit("signup.html", { frame: "page" });
        }
      });
  }

  let loginRtrBtn = document.getElementById("login-rtr-btn");
  if (loginRtrBtn) {
      loginRtrBtn.addEventListener("click", function() {
        if (typeof Turbo !== 'undefined') {
            Turbo.visit("index.html", { frame: "page" });
        }
      });
  }

  let clickScreen = document.getElementById("click-screen");
  if (clickScreen) {
      clickScreen.addEventListener("click", handleClickScreen);
  }

  let logo = document.getElementById("logo");
  if (logo) {
      logo.addEventListener("mouseenter", function() {
        anime({
          targets: logo,
          rotate: [{
            value: -3,
            duration: 100
          }, {
            value: 3,
            duration: 100
          }, {
            value: -1,
            duration: 100
          }, {
            value: 0,
            duration: 100
          }, ],
          easing: "easeInOutSine",
        });
      });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setupButtonListeners();
  if (location.hash === "#signup") Turbo.visit("signup.html", { frame: "page" });
});

document.addEventListener("turbo:before-fetch-request", function(event) {
  let frame = event.target;
  if (frame.tagName && frame.tagName.toLowerCase() == "turbo-frame") {
    frame.style.opacity = 0;
    anime({
      targets: frame,
      opacity: 0,
      duration: 300,
      easing: "easeInOutQuad",
    });
    clickSound.play();
  }
});

document.addEventListener("turbo:frame-load", function(event) {
  let frame = event.target;
  if (frame.tagName && frame.tagName.toLowerCase() == "turbo-frame") {
    frame.style.opacity = 0;
    anime({
      targets: frame,
      opacity: [0, 1],
      duration: 300,
      easing: "easeInOutQuad",
    });
  }
  setupButtonListeners();
});