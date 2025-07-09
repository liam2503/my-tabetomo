const click = new Howl({
  src: ["/sounds/start.mp3"],
});
click.volume(0.5);

document.addEventListener("turbo:frame-load", function () {
  document.querySelectorAll("button").forEach(function (button) {
    button.addEventListener("click", function () {
      click.play();
    });
  });
});

const toolbar = document.getElementById("icon-toolbar");
toolbar.classList.add("hidden");

auth.onAuthStateChanged(function (user) {
  if (user) {
    db.collection("users")
      .doc(user.uid)
      .get()
      .then(function (doc) {
        if (doc.data().tutorialCompleted !== true) {
          document
            .getElementById("click-screen")
            .addEventListener("click", function () {
              toolbar.classList.add("hidden");
              Turbo.visit("overlays/tutorial.html", { frame: "tutorial" });
            });
        }
      });
  } else {
    toolbar.classList.remove("hidden");
  }
});

let tutorialstage = 0;
let activeStageId = null;
let typingTimeouts = [];

const tutorialStages = [
  { contentId: "stage-1" },
  { contentId: "stage-2", field: "age" },
  { contentId: "stage-3", field: "height" },
  { contentId: "stage-4", field: "weight" },
  { contentId: "stage-5" },
  { contentId: "stage-6" },
  { contentId: "stage-7" },
];

const typing = new Howl({
  src: ["/sounds/pop.mp3"],
});
typing.volume(0.15);

const button = new Howl({
  src: ["/sounds/bloop.mp3"],
});
button.volume(0.8);

function animateTextInStage(stageElement) {
  typingTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
  typingTimeouts = [];

  const textElements = stageElement.querySelectorAll(".animated-text");

  textElements.forEach((textEl) => {
    const text = textEl.textContent;
    const lettersHTML = text.replace(/\S/g, "<span class='letter'>$&</span>");
    textEl.innerHTML = lettersHTML;
  });

  const letters = stageElement.querySelectorAll(".letter");

  anime({
    targets: letters,
    opacity: [0, 1],
    translateY: [10, 0],
    easing: "easeOutExpo",
    duration: 600,
    delay: anime.stagger(50),
  });

  letters.forEach((letter, index) => {
    const timeoutId = setTimeout(() => {
      typing.play();
    }, index * 50);
    typingTimeouts.push(timeoutId);
  });
}

function showStage(stageId) {
  const nextStage = document.getElementById(stageId);

  function showNextStage() {
    nextStage.classList.remove("hidden");
    animateTextInStage(nextStage);
    anime({
      targets: nextStage,
      opacity: [0, 1],
      scale: [0.5, 1],
      duration: 400,
      easing: "easeOutExpo",
    });
    activeStageId = stageId;
  }

  if (activeStageId != null && activeStageId !== stageId) {
    const prevStage = document.getElementById(activeStageId);
    anime({
      targets: prevStage,
      opacity: [1, 0],
      scale: [1, 0.5],
      duration: 300,
      easing: "easeInExpo",
      complete: function () {
        prevStage.classList.add("hidden");
        showNextStage();
      },
    });
  } else {
    showNextStage();
  }
}

async function validateInputOrFirestore(fieldName) {
  let hasValidInput = false;

  if (fieldName === "height") {
    const heightCm = document.getElementById("height").value;
    const heightFt = document.getElementById("ft").value;
    if ((heightCm && parseFloat(heightCm) > 0) || (heightFt && parseFloat(heightFt) > 0)) {
      hasValidInput = true;
    }
  } else {
    const inputElement = document.getElementById(fieldName);
    if (inputElement && inputElement.value && parseFloat(inputElement.value) > 0) {
      hasValidInput = true;
    }
  }

  if (hasValidInput) {
    return true;
  }

  const user = auth.currentUser;
  if (user) {
    try {
      const doc = await db.collection("users").doc(user.uid).get();
      if (doc.exists && doc.data()[fieldName] != null) {
        return true;
      }
    } catch (error) {
      console.error("Error fetching user data for validation:", error);
      return false;
    }
  }

  return false;
}

document.addEventListener("turbo:frame-load", function () {
  if (!document.getElementById("tutorial-content-container")) return;

  const container = document.getElementById("tutorial-content-container");
  showStage(tutorialStages[tutorialstage].contentId);

  container.addEventListener("click", async function (event) {
    if (event.target.classList.contains("launch")) {
      button.play();

      let canProceed = true;
      const currentStageInfo = tutorialStages[tutorialstage];

      if (currentStageInfo.field) {
        canProceed = await validateInputOrFirestore(currentStageInfo.field);
      }

      if (!canProceed) {
        return;
      }

      tutorialstage++;

      if (tutorialstage < tutorialStages.length) {
        showStage(tutorialStages[tutorialstage].contentId);
      } else {
        anime({
          targets: "#tutorial-content-container",
          opacity: [1, 0],
          duration: 400,
          easing: "easeInExpo",
        });

        const toolbar = document.getElementById("icon-toolbar");
        toolbar.classList.remove("hidden");

        db.collection("users").doc(user.uid).set(
          {
            tutorialCompleted: true,
          },
          { merge: true }
        );

        window.location.href = "/game.html";

        resetAllIcons();
              anime({
                targets: "#user-shell",
                scale: [1.3, 1],
                duration: 100,
                easing: "easeOutExpo",
              });

        anime({
          targets: "#icon-toolbar",
          translateY: [50, 0],
          opacity: [0, 1],
          delay: 1000,
          duration: 800,
          easing: "easeOutExpo",
        });

        anime({
          targets: "#logo, #user-icon, #date-display, #volume-icon, #setting-icon",
          opacity: [0, 1],
          delay: 1500,
          duration: 800,
          easing: "easeOutExpo",
        });

        anime({
          targets: "#info-icon",
          opacity: [0, 1],
          scale: [0, 1],
          delay: 2500,
          duration: 150,
          easing: "easeOutExpo",
        });

        anime({
          targets: "#heart-icon , #icon-shell-1",
          opacity: [0, 1],
          scale: [0, 1],
          delay: 2600,
          duration: 150,
          easing: "easeOutExpo",
        });

        anime({
          targets: "#food-icon",
          opacity: [0, 1],
          scale: [0, 1],
          delay: 2700,
          duration: 150,
          easing: "easeOutExpo",
        });

        anime({
          targets: "#pet",
          opacity: [0, 1],
          duration: 400,
          easing: "easeInExpo",
          complete: function () {
            const turboFrame = document.getElementById("tutorial");
            if (turboFrame) {
              turboFrame.innerHTML = "";
            }
          },
        });
      }
    }
  });
});