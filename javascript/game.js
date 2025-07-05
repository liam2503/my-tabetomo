// auth.onAuthStateChanged(function (user) {
//   if (!user) {
//       window.location.href = '/index.html';
//   }
//   else {
//     console.log(user.uid);
//     document.getElementById("click-screen").addEventListener("click", function() {
//     anime({
//       targets: document.getElementById("click-screen"),
//       opacity: [1, 0],
//       duration: 200,
//       easing: 'easeOutQuad',
//       complete: function () {
//         document.getElementById("click-screen").remove();
//       }
//     });
// });  
//   }
// });

// let logoutBtn = document.getElementById('logout');

// logoutBtn.addEventListener('click', function() {
//   auth.signOut().then(function() {
//     window.location.href = '/index.html';
//   })
// });

// let tutorialBtn = document.getElementById('tutorial-btn');

// tutorialBtn.addEventListener('click', function() {
//   db.collection("users").doc(user.uid).set({
//     tutorialCompleted: false
//   }).then(function() {
//     window.location.href = '/game.html';
//   });
// });


// ANIMATIONS - Start
// Toolbar Entrance Animation
// document.getElementById("click-screen").addEventListener("click", function() {
//   document.getElementById('icon-toolbar').classList.remove("hidden");
//   anime({
//     targets: "#icon-toolbar",
//     translateY: [50, 0],
//     opacity: [0, 1],
//     delay: 200,
//     duration: 500,
//     easing: "easeOutExpo",
//   });

//   anime({
//     targets: "#user-icon, #date-display, #volume-icon, #setting-icon",
//     opacity: [0, 1],
//     delay: 500,
//     duration: 800,
//     easing: "easeOutExpo",
//   });

//   anime({
//     targets: "#info-icon",
//     opacity: [0, 1],
//     scale: [0, 1],
//     delay: 700,
//     duration: 150,
//     easing: "easeOutExpo",
//   });

//   anime({
//     targets: "#heart-icon, #icon-shell-1",
//     opacity: [0, 1],
//     scale: [0, 1],
//     delay: 800,
//     duration: 150,
//     easing: "easeOutExpo",
//   });

//   anime({
//     targets: "#food-icon",
//     opacity: [0, 1],
//     scale: [0, 1],
//     delay: 900,
//     duration: 150,
//     easing: "easeOutExpo",
//   });
// });

//ちょっとここ

// ▼▼▼ この新しいコードをファイルの先頭に貼り付ける ▼▼▼
// auth.onAuthStateChanged(async function (user) {
//   if (!user) {
//     window.location.href = "/index.html";
//     return;
//   }
  
//   setupUI(user);

//   const userDoc = await db.collection("users").doc(user.uid).get();
//   const isTutorialCompleted = userDoc.exists && userDoc.data().tutorialCompleted;

//   const clickScreen = document.getElementById("click-screen");
//   if (clickScreen) {
//     clickScreen.addEventListener("click", async function () {
//         if (isTutorialCompleted) {
//             showGame();
//         } else {
//             startTutorial();
//         }
//       },{ once: true }
//     );
//   } else {
//     showGame();
//   }
// });
// // ▲▲▲ 新しいコードはここまで ▲▲▲

// document.addEventListener("turbo:frame-load", function () {
//   anime({
//     targets: "#overlay-content",
//     opacity: [0, 1],
//     scale: [0, 1],
//     translateY: [30, 0],
//     duration: 500,
//     easing: "easeOutExpo",
//   });
// });
// // ANIMATIONS - End

// // CURRENT DATE - Start
// let datetext = document.getElementById("date-display");
// let date = new Date();
// datetext.textContent = date.toLocaleDateString();
// // CURRENT DATE - End

// // MUTE FUNCTIONALITY - Start
// let muteButtonSVG = document.getElementById("volume-icon");
// let isMuted = false;

// let notMuted =
//   '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume2-icon lucide-volume-2"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>';

// let muted =
//   '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-off-icon lucide-volume-off"><path d="M16 9a5 5 0 0 1 .95 2.293"/><path d="M19.364 5.636a9 9 0 0 1 1.889 9.96"/><path d="m2 2 20 20"/><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"/><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686"/></svg>';

// const mute = new Howl({
//   src: ["/sounds/mute.mp3"],
// });
// mute.volume(0.5);

// document.addEventListener("DOMContentLoaded", function () {
//   muteButtonSVG.addEventListener("click", function () {
//     isMuted = !isMuted;

//     if (isMuted) {
//       Howler.mute(true);
//       muteButtonSVG.innerHTML = muted;
//       muteButtonSVG.className =
//         "w-[4vh] h-[4vh] mx-3 flex items-center justify-center";
//     } else {
//       Howler.mute(false);
//       mute.play();
//       muteButtonSVG.innerHTML = notMuted;
//       muteButtonSVG.className =
//         "w-[4vh] h-[4vh] mx-3 flex items-center justify-center";
//     }
//   });
// });
// // MUTE FUNCTIONALITY - End

// // Toolbar Recoloring Logic - Start
// const popup = new Howl({
//   src: ["/sounds/popup.mp3"],
// });
// popup.volume(0.5);

// const popdown = new Howl({
//   src: ["/sounds/popdown.mp3"],
// });
// popdown.volume(0.5);

// let menustatus = -1;

// let usericon = document.getElementById("user-icon");
// let usershell = document.getElementById("user-shell");

// let foodicon = document.getElementById("food-icon");
// let foodshell = document.getElementById("icon-shell-2");

// let hearticon = document.getElementById("heart-icon");
// let heartshell = document.getElementById("icon-shell-1");

// let logicon = document.getElementById("info-icon");
// let logshell = document.getElementById("icon-shell-0");

// let settingicon = document.getElementById("setting-icon");
// let settingshell = document.getElementById("icon-shell-s");

// document.addEventListener("DOMContentLoaded", function () {
//   usershell.addEventListener("click", function () {
//     if (menustatus !== 0) {
//       activateUser();
//       anime({
//         targets: "#user-shell",
//         scale: [1, 1.3],
//         duration: 100,
//         easing: "easeInExpo",
//       });
//       popup.play();
//       menustatus = 0;
//     } else {
//       resetAllIcons();
//       anime({
//         targets: "#user-shell",
//         scale: [1.3, 1],
//         duration: 100,
//         easing: "easeOutExpo",
//       });
//       menustatus = -1;
//     }
//   });

//   foodshell.addEventListener("click", function () {
//     if (menustatus !== 1) {
//       activateFood();
//       anime({
//         targets: "#icon-shell-2",
//         scale: [1, 1.3],
//         duration: 100,
//         easing: "easeInExpo",
//       });
//       popup.play();
//       Turbo.visit("overlays/food.html", { frame: "overlay" });
//       menustatus = 1;
//     } else {
//       resetAllIcons();
//       anime({
//         targets: "#icon-shell-2",
//         scale: [1.3, 1],
//         duration: 100,
//         easing: "easeOutExpo",
//       });
//       menustatus = -1;
//     }
//   });

//   heartshell.addEventListener("click", function () {
//     if (menustatus !== 2) {
//       activateHeart();
//       anime({
//         targets: "#icon-shell-1",
//         scale: [1, 1.3],
//         duration: 100,
//         easing: "easeInExpo",
//       });
//       popup.play();
//       Turbo.visit("overlays/heart.html", { frame: "overlay" });
//       menustatus = 2;
//     } else {
//       resetAllIcons();
//       anime({
//         targets: "#icon-shell-1",
//         scale: [1.3, 1],
//         duration: 100,
//         easing: "easeOutExpo",
//       });
//       menustatus = -1;
//     }
//   });

//   logshell.addEventListener("click", function () {
//     if (menustatus !== 3) {
//       activateInfo();
//       anime({
//         targets: "#icon-shell-0",
//         scale: [1, 1.3],
//         duration: 100,
//         easing: "easeInExpo",
//       });
//       popup.play();
//       Turbo.visit("overlays/log.html", { frame: "overlay" });
//       menustatus = 3;
//     } else {
//       resetAllIcons();
//       anime({
//         targets: "#icon-shell-0",
//         scale: [1.3, 1],
//         duration: 100,
//         easing: "easeOutExpo",
//       });
//       menustatus = -1;
//     }
//   });

//   settingshell.addEventListener("click", function () {
//     if (menustatus !== 4) {
//       activateSetting();
//       anime({
//         targets: "#icon-shell-s",
//         scale: [1, 1.3],
//         duration: 100,
//         easing: "easeInExpo",
//       });
//       popup.play();
//       menustatus = 4;
//     } else {
//       resetAllIcons();
//       anime({
//         targets: "#icon-shell-s",
//         scale: [1.3, 1],
//         duration: 100,
//         easing: "easeOutExpo",
//       });
//       menustatus = -1;
//     }
//   });
// });

document.addEventListener("DOMContentLoaded", () => {
  auth.onAuthStateChanged(async function (user) {
    if (!user) {
      window.location.href = "/index.html";
      return;
    }

    setupUI(user);

    try {
      const userDoc = await db.collection("users").doc(user.uid).get();
      const isTutorialCompleted =
        userDoc.exists && userDoc.data().tutorialCompleted;

      const clickScreen = document.getElementById("click-screen");
      if (clickScreen) {
        clickScreen.addEventListener(
          "click",
          async function () {
            if (isTutorialCompleted) {
              showGame();
            } else {
              startTutorial();
            }
          },
          { once: true }
        );
      } else {
        showGame();
      }
    } catch (error) {
      console.error("Error checking tutorial status:", error);
      showGame();
    }
  });
});

function startTutorial() {
  const clickScreen = document.getElementById("click-screen");
  if (clickScreen) clickScreen.remove();

  const toolbar = document.getElementById("icon-toolbar");
  if (toolbar) toolbar.classList.add("hidden");

  Turbo.visit("overlays/tutorial.html", { frame: "tutorial" });
}

async function showGame() {
  const clickScreen = document.getElementById("click-screen");

  if (clickScreen) {
    anime({
      targets: clickScreen,
      opacity: [1, 0],
      duration: 200,
      easing: "easeOutQuad",
      complete: () => clickScreen.remove(),
    });
  }

  const toolbar = document.getElementById("icon-toolbar");
  if (toolbar) toolbar.classList.remove("hidden");

  anime({
    targets: "#icon-toolbar",
    translateY: [50, 0],
    opacity: [0, 1],
    delay: 200,
    duration: 500,
    easing: "easeOutExpo",
  });
  anime({
    targets: "#user-icon, #date-display, #volume-icon, #setting-icon",
    opacity: [0, 1],
    delay: 500,
    duration: 800,
    easing: "easeOutExpo",
  });
  anime({
    targets: "#info-icon",
    opacity: [0, 1],
    scale: [0, 1],
    delay: 700,
    duration: 150,
    easing: "easeOutExpo",
  });
  anime({
    targets: "#heart-icon, #icon-shell-1",
    opacity: [0, 1],
    scale: [0, 1],
    delay: 800,
    duration: 150,
    easing: "easeOutExpo",
  });
  anime({
    targets: "#food-icon",
    opacity: [0, 1],
    scale: [0, 1],
    delay: 900,
    duration: 150,
    easing: "easeOutExpo",
  });

  try {
    const status = await window.updateUserPetStatus();
    window.initPixiApp(status);
  } catch (error) {
    console.error("Failed to initialize pet:", error);
    window.initPixiApp("healthy");
  }
}

function setupUI(user) {
  const logoutBtn = document.getElementById("logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      auth.signOut().then(() => {
        window.location.href = "/index.html";
      });
    });
  }

  const tutorialBtn = document.getElementById("tutorial-btn");
  if (tutorialBtn) {
    tutorialBtn.addEventListener("click", function () {
      db.collection("users")
        .doc(user.uid)
        .set({ tutorialCompleted: false }, { merge: true })
        .then(() => {
          window.location.href = "/game.html";
        });
    });
  }

  const datetext = document.getElementById("date-display");
  if (datetext) {
    const date = new Date();
    datetext.textContent = date.toLocaleDateString();
  }

  setupMuteButton();
  setupToolbarActions();
}

function setupMuteButton() {
  const muteButtonSVG = document.getElementById("volume-icon");
  if (!muteButtonSVG) return;

  let isMuted = Howler.volume() === 0;
  const mutedIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[4vh] text-[#000000]"><path d="M16 9a5 5 0 0 1 .95 2.293"/><path d="M19.364 5.636a9 9 0 0 1 1.889 9.96"/><path d="m2 2 20 20"/><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"/><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686"/></svg>';
  const notMutedIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[4vh] text-[#000000]"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>';

  muteButtonSVG.innerHTML = isMuted ? mutedIcon : notMutedIcon;
  const muteSound = new Howl({ src: ["/sounds/mute.mp3"], volume: 0.5 });

  muteButtonSVG.addEventListener("click", function () {
    isMuted = !isMuted;
    Howler.mute(isMuted);
    muteButtonSVG.innerHTML = isMuted ? mutedIcon : notMutedIcon;
    if (!isMuted) {
      muteSound.play();
    }
  });
}

function setupToolbarActions() {
  const icons = {
    food: {
      shell: document.getElementById("icon-shell-2"),
      url: "overlays/food.html",
    },
    heart: {
      shell: document.getElementById("icon-shell-1"),
      url: "overlays/heart.html",
    },
    log: {
      shell: document.getElementById("icon-shell-0"),
      url: "overlays/log.html",
    },
    user: { shell: document.getElementById("user-shell"), url: null },
    setting: { shell: document.getElementById("icon-shell-s"), url: null },
  };

  let menustatus = -1;
  const popup = new Howl({ src: ["/sounds/popup.mp3"], volume: 0.5 });
  const popdown = new Howl({ src: ["/sounds/popdown.mp3"], volume: 0.5 });

  Object.values(icons).forEach((icon, index) => {
    if (icon.shell) {
      icon.shell.addEventListener("click", function () {
        if (menustatus !== index) {
          menustatus = index;
          popup.play();
          anime({
            targets: icon.shell,
            scale: [1, 1.3, 1],
            duration: 400,
            easing: "easeOutElastic",
          });
          if (icon.url) Turbo.visit(icon.url, { frame: "overlay" });
        } else {
          menustatus = -1;
          popdown.play();
          anime({
            targets: icon.shell,
            scale: [1.3, 1],
            duration: 200,
            easing: "easeOutQuad",
          });
          const overlayFrame = document.getElementById("overlay");
          if (overlayFrame) overlayFrame.innerHTML = "";
        }
      });
    }
  });
}

document.addEventListener("turbo:frame-load", function (event) {
  const frame = event.target;
  if (frame.id === "overlay" && frame.children.length > 0) {
    anime({
      targets: "#overlay-content",
      opacity: [0, 1],
      scale: [0.95, 1],
      translateY: [20, 0],
      duration: 400,
      easing: "easeOutExpo",
    });
  }
});

function activateUser() {
  usericon.setAttribute("class", "h-[4vh] text-[#FFFFFF]");
  usershell.className =
    "group bg-[#444444] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none scale-110 shadow-md transition-transform duration-200";

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none";

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.className =
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none";

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none";

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";
}

function activateFood() {
  foodicon.setAttribute("class", "h-[3vh] text-[#FFFFFF]");
  foodshell.className =
    "group bg-[#fbb03c] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none scale-110 shadow-md transition-transform duration-200";

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.className =
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none";

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none";

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";
}

function activateHeart() {
  hearticon.setAttribute("class", "h-[4.5vh] text-[#ed2079]");
  heartshell.className =
    "group bg-[#EEEEEE] w-[7vh] h-[7vh] rounded-full flex items-center justify-center select-none scale-110 shadow-md transition-transform duration-200";

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none";

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none";

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";
}

function activateInfo() {
  logicon.setAttribute("class", "h-[4vh] text-[#FFFFFF]");
  logshell.className =
    "group bg-[#2BAAE2] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none scale-110 shadow-md transition-transform duration-200";

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none";

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.className =
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none";

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";
}

function activateSetting() {
  settingicon.setAttribute("class", "h-[4vh] text-[#FFFFFF]");
  settingshell.className =
    "group bg-[#444444] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none scale-110 shadow-md transition-transform duration-200";

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none";

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.className =
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none";

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none";
}

async function resetAllIcons() {
  popdown.play();
  await anime({
    targets: "#overlay-content",
    opacity: [1, 0],
    translateY: [0, 30],
    duration: 500,
    easing: "easeOutExpo",
  }).finished;

  Turbo.visit("game.html", { frame: "overlay" });

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none";

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.className =
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none";

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none";

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.className =
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none";
}
// Toolbar Recoloring Logic - End
