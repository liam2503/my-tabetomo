let tutorial = new Howl({
  src: ["sounds/tutorial.ogg"],
  loop: true,
});

let bgm = new Howl({
  src: ["sounds/bgm1.ogg"],
  loop: true,
});

let petsound = new Howl({
  src: ["sounds/meow.mp3"],
});

auth.onAuthStateChanged(function (user) {
  db.collection("users").doc(user.uid).get().then(function (doc) {
    if (doc.data().tutorialCompleted !== true) {
      tutorial.play();
    } else {
      bgm.play();
    }
  });
});

window.addEventListener("turbo:frame-load", function () {
  const launchButtons = document.querySelectorAll("button.launch");

  launchButtons.forEach((button) => {
    button.addEventListener("click", function () {
      if (button.textContent.trim() === "Finish") {
        if (tutorial) {
          tutorial.fade(tutorial.volume(), 0, 2000);
        }
        bgm.play();
        bgm.fade(0, 1, 2000);
      }
    });
  });
});

let pet = document.getElementById("pet");
if (pet) {
  pet.addEventListener("click", function () {
    petsound.play();
  });
}