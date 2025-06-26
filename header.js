// ANIMATIONS - Start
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
