const click = new Howl({
  src: ["/sounds/start.mp3"],
});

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
  { contentId: "stage-2" },
  { contentId: "stage-3" },
  { contentId: "stage-4" },
  { contentId: "stage-5" },
  { contentId: "stage-6" },
  { contentId: "stage-7" },
];

// Typing Sound Effect
const typing = new Howl({
  src: ["/sounds/pop.mp3"],
});
typing.volume(0.15);

// Button Sound Effect
const button = new Howl({
  src: ["/sounds/bloop.mp3"],
});
button.volume(0.8);

// TEXT ANIMATION - Start
// Adapted from Tobias Ahlin's Text Animations - see resources document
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
// TEXT ANIMATION - End

// Display Message Box Logic - START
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
// Display Message Box Logic - END

// Message Box Progression Logic - START
document.addEventListener("turbo:frame-load", function () {
  const container = document.getElementById("tutorial-content-container");

  showStage(tutorialStages[tutorialstage].contentId);

  container.addEventListener("click", function (event) {
    if (event.target.classList.contains("launch")) {
      button.play();
      tutorialstage++;

      // if (tutorialstage < 7) {
      //   showStage(tutorialStages[tutorialstage].contentId);
      // } else {
      //   anime({
      //     targets: "#tutorial-content-container",
      //     opacity: [1, 0],
      //     duration: 400,
      //     easing: "easeInExpo",
      //   });

      //   const toolbar = document.getElementById("icon-toolbar");
      //   toolbar.classList.remove("hidden");

      //   db.collection("users").doc(user.uid).set(
      //     {
      //       tutorialCompleted: true,
      //     },
      //     { merge: true }
      //   );
      if (tutorialstage < 7) {
        showStage(tutorialStages[tutorialstage].contentId);
      } else {
        // ▼▼▼ このelseブロックを丸ごと置き換える ▼▼▼
        // チュートリアルが完了したことをデータベースに保存
        const user = window.firebaseAuth.currentUser;
        if (user) {
          db.collection("users")
            .doc(user.uid)
            .set(
              {
                tutorialCompleted: true,
              },
              { merge: true }
            )
            .then(() => {
              // 保存が完了したら、ページをリロードしてゲームを正しく開始する
              window.location.reload();
            });
        }

        // anime({
        //   targets: "#icon-toolbar",
        //   translateY: [50, 0],
        //   opacity: [0, 1],
        //   delay: 1000,
        //   duration: 800,
        //   easing: "easeOutExpo",
        // });

        // anime({
        //   targets:
        //     "#logo, #user-icon, #date-display, #volume-icon, #setting-icon",
        //   opacity: [0, 1],
        //   delay: 1500,
        //   duration: 800,
        //   easing: "easeOutExpo",
        // });

        // anime({
        //   targets: "#info-icon",
        //   opacity: [0, 1],
        //   scale: [0, 1],
        //   delay: 2500,
        //   duration: 150,
        //   easing: "easeOutExpo",
        // });

        // anime({
        //   targets: "#heart-icon , #icon-shell-1",
        //   opacity: [0, 1],
        //   scale: [0, 1],
        //   delay: 2600,
        //   duration: 150,
        //   easing: "easeOutExpo",
        // });

        // anime({
        //   targets: "#food-icon",
        //   opacity: [0, 1],
        //   scale: [0, 1],
        //   delay: 2700,
        //   duration: 150,
        //   easing: "easeOutExpo",
        // });

        // // NOT WORKING - update to pixi sprite
        // anime({
        //   targets: "#pet",
        //   opacity: [0, 1],
        //   duration: 400,
        //   easing: "easeInExpo",
        //   complete: function () {
        //     const turboFrame = document.getElementById("tutorial");
        //     if (turboFrame) {
        //       turboFrame.innerHTML = "";
        //     }
        //   },
        // });
      }
    }
  });
});
// Message Box Progression Logic - END
