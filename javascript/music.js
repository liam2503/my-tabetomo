let tutorial = new Howl({
  src: ["sounds/tutorial.mp3"],
  loop: true,
});

let bgm1 = new Howl({
  src: ["sounds/bgm1.mp3"],
  loop: true,
});

let bgm2 = new Howl({
  src: ["sounds/bgm2.mp3"],
  loop: true,
});

let petsound = new Howl({
  src: ["sounds/meow.mp3"],
});

let gamestart = new Howl({
  src: ["sounds/start.mp3"],
});
gamestart.volume(0.5);

// Function to play the selected background music
function playBackgroundMusic(selectedMusic) {
  // Stop all currently playing background music
  bgm1.stop();
  bgm2.stop();
  tutorial.stop(); // Ensure tutorial music is stopped if it was playing

  if (selectedMusic === "Default") {
    bgm1.play();
  } else if (selectedMusic === "Piano") {
    bgm2.play();
  }
  // If "None" is selected, no music will play
}

auth.onAuthStateChanged(function (user) {
  if (user) { // Ensure user is logged in
    db.collection("users")
      .doc(user.uid)
      .get()
      .then(function (doc) {
        // Get the selected music from Firestore, default to "Default" if not set
        const selectedMusic = doc.data()?.music || "Default";

        document
          .getElementById("click-screen")
          .addEventListener("click", function () {
            gamestart.play();
            if (doc.data().tutorialCompleted !== true) {
              tutorial.play();
            } else {
              // Play music only after the initial click-screen is dismissed
              playBackgroundMusic(selectedMusic);
            }
          });
      })
      .catch(function(error) {
        console.error("Error fetching user music setting:", error);
        // Fallback to default music if there's an error fetching from Firestore
        playBackgroundMusic("Default");
      });
  } else {
    // If no user is logged in, perhaps play default music or nothing
    // This case might apply to the login/signup screen if music is desired there.
    // For now, it will play nothing if no user is authenticated.
    playBackgroundMusic("None");
  }
});

let pet = document.getElementById("pet");
if (pet) {
  pet.addEventListener("click", function () {
    petsound.play();
  });
}
