// ANIMATIONS - Start

// Toolbar Entrance Animation
window.addEventListener("DOMContentLoaded", function () {
  anime({
    targets: "#icon-toolbar",
    translateY: [50, 0],
    opacity: [0, 1],
    delay: 1000,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#logo, #user-icon, #date-display",
    opacity: [0, 1],
    delay: 1500,
    duration: 800,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#info-icon",
    opacity: [0, 1],
    delay: 2500,
    duration: 150,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#heart-icon , #icon-shell-1",
    opacity: [0, 1],
    delay: 2600,
    duration: 150,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#food-icon",
    opacity: [0, 1],
    delay: 2700,
    duration: 150,
    easing: "easeOutExpo",
  });

  anime({
    targets: "#volume-icon",
    opacity: [0, 1],
    delay: 2900,
    duration: 150,
    easing: "easeOutExpo",
  });
});
// ANIMATIONS - End

// CURRENT DATE - Start
let datetext = document.getElementById("date-display");
let date = new Date();
datetext.textContent = date.toLocaleDateString();
// CURRENT DATE - End

// MUTE FUNCTIONALITY - Start
let muteButtonSVG = document.getElementById("volume-icon");
let isMuted = false;

let notMuted =
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume2-icon lucide-volume-2"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>';

let muted =
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-off-icon lucide-volume-off"><path d="M16 9a5 5 0 0 1 .95 2.293"/><path d="M19.364 5.636a9 9 0 0 1 1.889 9.96"/><path d="m2 2 20 20"/><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"/><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686"/></svg>';

document.addEventListener("DOMContentLoaded", function () {
  muteButtonSVG.addEventListener("click", function () {
    isMuted = !isMuted;

    if (isMuted) {
      Howler.mute(true);
      muteButtonSVG.innerHTML = muted;
      muteButtonSVG.className =
        "group w-[4vh] h-[4vh] mx-3 flex items-center justify-center";
    } else {
      Howler.mute(false);
      muteButtonSVG.innerHTML = notMuted;
      muteButtonSVG.className =
        "group w-[4vh] h-[4vh] mx-3 flex items-center justify-center";
    }
  });
});
// MUTE FUNCTIONALITY - End

// OVERLAY LOGIC - Start

// Log Overlay
let log_active = 0;

document.addEventListener("DOMContentLoaded", function () {
  const icon = document.getElementById("info-icon");

  icon.addEventListener("click", () => {
    if (log_active == 0) {
      Turbo.visit("log.html", { frame: "overlay" });
      log_active = 1;
    }
  });
});

document.addEventListener("turbo:frame-load", function () {
  const icon = document.getElementById("info-icon");

  icon.addEventListener("click", () => {
    if (log_active == 0) {
      Turbo.visit("log.html", { frame: "overlay" });
      log_active = 1;
    }
  });

  if (log_active == 1) {
    const close = document.getElementById("close-button");
    icon.addEventListener("click", () => {
      Turbo.visit("game.html", { frame: "overlay" });
      log_active = 0;
    });
    close.addEventListener("click", () => {
      Turbo.visit("game.html", { frame: "overlay" });
      log_active = 0;
    });
  }
});

// Food Overlay
let food_active = 0;

document.addEventListener("DOMContentLoaded", function () {
  const icon = document.getElementById("food-icon");

  icon.addEventListener("click", () => {
    if (food_active == 0) {
      Turbo.visit("food.html", { frame: "overlay" });
      food_active = 1;
    }
  });
});

document.addEventListener("turbo:frame-load", function () {
  const icon = document.getElementById("food-icon");

  icon.addEventListener("click", () => {
    if (food_active == 0) {
      Turbo.visit("food.html", { frame: "overlay" });
      food_active = 1;
    }
  });

  if (food_active == 1) {
    const close = document.getElementById("close-button");
    icon.addEventListener("click", () => {
      Turbo.visit("game.html", { frame: "overlay" });
      food_active = 0;
    });
    close.addEventListener("click", () => {
      Turbo.visit("game.html", { frame: "overlay" });
      food_active = 0;
    });
  }
});
