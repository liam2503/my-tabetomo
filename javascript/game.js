auth.onAuthStateChanged(async function (user) {
  if (!user) {
    window.location.href = "/index.html";
  } else {
    //Don7t call the judgeUser() if user didn't set up their information setting.
    const userDocRef = db.collection("users").doc(user.uid);
    const userDoc = await userDocRef.get();
    const userData = userDoc.data();

    const tutorialCompleted = userData.tutorialCompleted || false;

    if (tutorialCompleted) {
      await judgeUser();
    } else {
      const todayStr = new Date().toISOString().slice(0, 10);
      const lastLoginDate = userData.lastLoginDate || null;
      let consecutiveDays = userData.consecutiveDays || 0;

      if (lastLoginDate !== todayStr) {
        consecutiveDays += 1;
        await userDocRef.set(
          {
            consecutiveDays,
            lastLoginDate: todayStr,
          },
          { merge: true }
        );
      }
    }

    console.log(user.uid);

    // Fetch user data including streak, status, and background from Firestore
    db.collection("users")
      .doc(user.uid)
      .get()
      .then(function (doc) {
        if (doc.exists) {
          const userData = doc.data();
          const streak = userData.consecutiveDays || 0; // Default to 0 if not set
          const petStatus = userData.petStatus || "Healthy"; // Default to "Healthy" if not set
          const selectedBackground =
            userData.selectedBackground || "Blue Living Room"; // Default background

          // Update the display elements in game.html
          document.getElementById(
            "game-streak-display"
          ).textContent = `Streak: ${streak} days`;
          document.getElementById(
            "pet-status-display"
          ).textContent = `Pet Status: ${petStatus}`;

          // Set the background image
          setBackgroundImage(selectedBackground);
        } else {
          console.log("No such user document!");
          // Set default background if user document doesn't exist
          setBackgroundImage("Blue Living Room");
        }
      })
      .catch(function (error) {
        console.error("Error getting user document:", error);
        // Fallback to default background on error
        setBackgroundImage("Blue Living Room");
      });

    document
      .getElementById("click-screen")
      .addEventListener("click", function () {
        anime({
          targets: document.getElementById("click-screen"),
          opacity: [1, 0],
          duration: 200,
          easing: "easeOutQuad",
          complete: function () {
            document.getElementById("click-screen").remove();
          },
        });
      });
  }
});

// Function to set the background image based on selection
function setBackgroundImage(backgroundName) {
  let imageUrl = "";
  switch (backgroundName) {
    case "Blue Living Room":
      imageUrl = "Graphics/game-bg1.jpeg";
      break;
    case "Pink Bedroom":
      imageUrl = "Graphics/game-bg2.jpeg";
      break;
    case "Grey Living Room":
      imageUrl = "Graphics/game-bg3.jpeg";
      break;
    case "Gamer's Room":
      imageUrl = "Graphics/game-bg4.jpeg";
      break;
    case "Medieval Castle":
      imageUrl = "Graphics/game-bg5.jpeg";
      break;
    default:
      imageUrl = "Graphics/bg-main.jpeg"; // Default fallback
  }
  document.body.style.backgroundImage = `url('${imageUrl}')`;
  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundPosition = "center";
}

let logoutBtn = document.getElementById("logout");

logoutBtn.addEventListener("click", function () {
  auth.signOut().then(function () {
    window.location.href = "/index.html";
  });
});

let tutorialBtn = document.getElementById("tutorial-btn");

tutorialBtn.addEventListener("click", function () {
  db.collection("users")
    .doc(user.uid)
    .set(
      {
        tutorialCompleted: false,
      },
      { merge: true }
    )
    .then(function () {
      window.location.href = "/game.html";
    });
});

// ANIMATIONS - Start
// Toolbar Entrance Animation
document.getElementById("click-screen").addEventListener("click", function () {
  document.getElementById("icon-toolbar").classList.remove("hidden");
  document.getElementById("topbar").classList.remove("hidden");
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
});

document.addEventListener("turbo:frame-load", function () {
  anime({
    targets: "#overlay-content",
    opacity: [0, 1],
    scale: [0, 1],
    translateY: [30, 0],
    duration: 500,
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
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-off-icon lucide-volume-off"><path d="M16 9a5 5 0 0 1 .95 2.293"/><path d="m2 2 20 20"/><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"/><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686"/></svg>';

const mute = new Howl({
  src: ["/sounds/mute.mp3"],
});
mute.volume(0.5);

document.addEventListener("DOMContentLoaded", function () {
  muteButtonSVG.addEventListener("click", function () {
    isMuted = !isMuted;

    if (isMuted) {
      Howler.mute(true);
      muteButtonSVG.innerHTML = muted;
      muteButtonSVG.className =
        "w-[4vh] h-[4vh] mx-3 flex items-center justify-center";
    } else {
      Howler.mute(false);
      mute.play();
      muteButtonSVG.innerHTML = notMuted;
      muteButtonSVG.className =
        "w-[4vh] h-[4vh] mx-3 flex items-center justify-center";
    }
  });
});
// MUTE FUNCTIONALITY - End

// Toolbar Recoloring Logic - Start
const popup = new Howl({
  src: ["/sounds/popup.mp3"],
});
popup.volume(0.5);

const popdown = new Howl({
  src: ["/sounds/popdown.mp3"],
});
popdown.volume(0.5);

let menustatus = -1;

let usericon = document.getElementById("user-icon");
let usershell = document.getElementById("user-shell");

let foodicon = document.getElementById("food-icon");
let foodshell = document.getElementById("icon-shell-2");

let hearticon = document.getElementById("heart-icon");
let heartshell = document.getElementById("icon-shell-1");

let logicon = document.getElementById("info-icon");
let logshell = document.getElementById("icon-shell-0");

let settingicon = document.getElementById("setting-icon");
let settingshell = document.getElementById("icon-shell-s");

document.addEventListener("DOMContentLoaded", function () {
  usershell.addEventListener("click", function () {
    if (menustatus !== 0) {
      activateUser();
      anime({
        targets: "#user-shell",
        scale: [1, 1.3],
        duration: 100,
        easing: "easeInExpo",
      });
      popup.play();
      Turbo.visit("overlays/user.html", { frame: "overlay" });
      menustatus = 0;
    } else {
      resetAllIcons();
      anime({
        targets: "#user-shell",
        scale: [1.3, 1],
        duration: 100,
        easing: "easeOutExpo",
      });
      menustatus = -1;
    }
  });

  foodshell.addEventListener("click", function () {
    if (menustatus !== 1) {
      activateFood();
      anime({
        targets: "#icon-shell-2",
        scale: [1, 1.3],
        duration: 100,
        easing: "easeInExpo",
      });
      popup.play();
      Turbo.visit("overlays/food.html", { frame: "overlay" });
      menustatus = 1;
    } else {
      resetAllIcons();
      anime({
        targets: "#icon-shell-2",
        scale: [1.3, 1],
        duration: 100,
        easing: "easeOutExpo",
      });
      menustatus = -1;
    }
  });

  heartshell.addEventListener("click", function () {
    if (menustatus !== 2) {
      activateHeart();
      anime({
        targets: "#icon-shell-1",
        scale: [1, 1.3],
        duration: 100,
        easing: "easeInExpo",
      });
      popup.play();
      Turbo.visit("overlays/log.html", { frame: "overlay" });
      menustatus = 2;
    } else {
      resetAllIcons();
      anime({
        targets: "#icon-shell-1",
        scale: [1.3, 1],
        duration: 100,
        easing: "easeOutExpo",
      });
      menustatus = -1;
    }
  });

  logshell.addEventListener("click", function () {
    if (menustatus !== 3) {
      activateInfo();
      anime({
        targets: "#icon-shell-0",
        scale: [1, 1.3],
        duration: 100,
        easing: "easeInExpo",
      });
      popup.play();
      Turbo.visit("overlays/meal.html", { frame: "overlay" });
      menustatus = 3;
    } else {
      resetAllIcons();
      anime({
        targets: "#icon-shell-0",
        scale: [1.3, 1],
        duration: 100,
        easing: "easeOutExpo",
      });
      menustatus = -1;
    }
  });

  settingshell.addEventListener("click", function () {
    if (menustatus !== 4) {
      activateSetting();
      anime({
        targets: "#icon-shell-s",
        scale: [1, 1.3],
        duration: 100,
        easing: "easeInExpo",
      });
      popup.play();
      Turbo.visit("overlays/settings.html", { frame: "overlay" });
      menustatus = 4;
    } else {
      resetAllIcons();
      anime({
        targets: "#icon-shell-s",
        scale: [1.3, 1],
        duration: 100,
        easing: "easeOutExpo",
      });
      menustatus = -1;
    }
  });
});

function activateUser() {
  anime({
    targets: usershell,
    scale: 1.3,
    duration: 100,
    easing: "easeInExpo",
  });
  anime({
    targets: [foodshell, heartshell, logshell, settingshell],
    scale: 1,
    duration: 100,
    easing: "easeOutExpo",
  });

  usericon.setAttribute("class", "h-[4vh] text-[#FFFFFF]");
  usershell.setAttribute(
    "class",
    "group bg-[#444444] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none shadow-md transition-transform duration-200"
  );

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none"
  );

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.setAttribute(
    "class",
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none"
  );

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none"
  );

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );
}

function activateFood() {
  anime({
    targets: foodshell,
    scale: 1.3,
    duration: 100,
    easing: "easeInExpo",
  });
  anime({
    targets: [usershell, heartshell, logshell, settingshell],
    scale: 1,
    duration: 100,
    easing: "easeOutExpo",
  });

  foodicon.setAttribute("class", "h-[3vh] text-[#FFFFFF]");
  foodshell.setAttribute(
    "class",
    "group bg-[#fbb03c] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none shadow-md transition-transform duration-200"
  );

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.setAttribute(
    "class",
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none"
  );

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none"
  );

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );
}

function activateHeart() {
  anime({
    targets: heartshell,
    scale: 1.1,
    duration: 100,
    easing: "easeInExpo",
  });
  anime({
    targets: [usershell, foodshell, logshell, settingshell],
    scale: 1,
    duration: 100,
    easing: "easeOutExpo",
  });

  hearticon.setAttribute("class", "h-[4.5vh] text-[#ed2079]");
  heartshell.setAttribute(
    "class",
    "group bg-[#EEEEEE] w-[7vh] h-[7vh] rounded-full flex items-center justify-center select-none shadow-md transition-transform duration-200"
  );

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none"
  );

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none"
  );

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );
}

function activateInfo() {
  anime({ targets: logshell, scale: 1.3, duration: 100, easing: "easeInExpo" });
  anime({
    targets: [usershell, foodshell, heartshell, settingshell],
    scale: 1,
    duration: 100,
    easing: "easeOutExpo",
  });

  logicon.setAttribute("class", "h-[4vh] text-[#FFFFFF]");
  logshell.setAttribute(
    "class",
    "group bg-[#2BAAE2] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none shadow-md transition-transform duration-200"
  );

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none"
  );

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.setAttribute(
    "class",
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none"
  );

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );
}

function activateSetting() {
  anime({
    targets: settingshell,
    scale: 1.3,
    duration: 100,
    easing: "easeInExpo",
  });
  anime({
    targets: [usershell, foodshell, heartshell, logshell],
    scale: 1,
    duration: 100,
    easing: "easeOutExpo",
  });

  settingicon.setAttribute("class", "h-[4vh] text-[#FFFFFF]");
  settingshell.setAttribute(
    "class",
    "group bg-[#444444] w-[5vh] h-[5vh] rounded-full flex items-center justify-center select-none shadow-md transition-transform duration-200"
  );

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none"
  );

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.setAttribute(
    "class",
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none"
  );

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none"
  );
}

async function resetAllIcons() {
  popdown.play();

  anime({
    targets: "#overlay-content",
    opacity: [1, 0],
    translateY: [0, 30],
    duration: 500,
    easing: "easeOutExpo",
  });

  anime({
    targets: [usershell, foodshell, heartshell, logshell, settingshell],
    scale: 1,
    duration: 100,
    easing: "easeOutExpo",
  });

  await anime({
    targets: "#overlay-content",
    opacity: 0,
    duration: 500,
  }).finished;

  Turbo.visit("game.html", { frame: "overlay" });

  usericon.setAttribute(
    "class",
    "h-[4vh] text-[#000000] group-hover:text-[#FFFFFF] duration-150"
  );
  usershell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );

  foodicon.setAttribute(
    "class",
    "h-[3vh] text-[#fbb03c] group-hover:text-[#FFFFFF] duration-150"
  );
  foodshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#fbb03c] transition select-none"
  );

  hearticon.setAttribute(
    "class",
    "h-[4.5vh] text-[#FFFFFF] group-hover:text-[#ed2079] duration-150"
  );
  heartshell.setAttribute(
    "class",
    "group w-[7vh] h-[7vh] rounded-full bg-[#ed2079] flex items-center justify-center hover:bg-[#EEEEEE] transition select-none"
  );

  logicon.setAttribute(
    "class",
    "h-[4vh] text-[#2BAAE2] group-hover:text-[#FFFFFF] duration-150"
  );
  logshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#2BAAE2] transition select-none"
  );

  settingicon.setAttribute(
    "class",
    "h-[4vh] text-[#444444] group-hover:text-[#FFFFFF] duration-150"
  );
  settingshell.setAttribute(
    "class",
    "group w-[5vh] h-[5vh] rounded-full flex items-center justify-center hover:bg-[#444444] transition select-none"
  );
}
// Toolbar Recoloring Logic - End
