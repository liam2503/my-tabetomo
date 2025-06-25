// PIXI Canvas - Start
  (async () => {     
      const app = new PIXI.Application();

      await app.init({
        resizeTo: window,
        antialias: true,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundAlpha: 0,
      });
      document.getElementById('pixi').appendChild(app.view);
      app.view.style.position = 'absolute';
  })();
// PIXI Canvas - End


// ANIMATIONS - Start

    // Toolbar Entrance Animation
    window.addEventListener('DOMContentLoaded', () => {
      anime({
        targets: '#icon-toolbar',
        translateY: [50, 0], 
        opacity: [0, 1],
        delay: 1000,
        duration: 800,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#logo, #user-icon, #date-display',
        opacity: [0, 1],
        delay: 1500,
        duration: 800,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#info-icon',
        opacity: [0, 1],
        delay: 2500,
        duration: 150,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#heart-icon , #icon-shell-1',
        opacity: [0, 1], 
        delay: 2600,
        duration: 150,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#food-icon',
        opacity: [0, 1],
        delay: 2700,
        duration: 150,
        easing: 'easeOutExpo'
      });

      anime({
        targets: "#mute-button-img",
        opacity: [0, 1],
        delay: 2900, 
        duration: 150,
        easing: "easeOutExpo",
      });
    });
// ANIMATIONS - End


// CURRENT DATE - Start
const dateElement = document.querySelector("#left-items #date-display");
if (dateElement) {
  const today = new Date();
  const options = { year: "numeric", month: "long", day: "numeric" };
  dateElement.textContent = today.toLocaleDateString(undefined, options);
}
// CURRENT DATE - end

// MUTE FUNCTIONALITY - Start
const muteButtonImage = document.getElementById("mute-button-img");
let isMuted = false;
const speakerOnSrc = "Graphics/volume-on.png";
const speakerOffSrc = "Graphics/volume-off.png";

if (muteButtonImage) {
    muteButtonImage.addEventListener("click", () => {
        isMuted = !isMuted;

        if (isMuted) {
            Howler.mute(true);
            muteButtonImage.src = speakerOffSrc;
        } else {
            Howler.mute(false);
            muteButtonImage.src = speakerOnSrc;
        }
    });
}
// MUTE FUNCTIONALITY - End