document.addEventListener("turbo:frame-load", function () {
  const petSelect = document.getElementById("pet-select");
  const musicSelect = document.getElementById("music-select");
  const backgroundSelect = document.getElementById("background-select");
  const applyButton = document.getElementById("apply-settings-button");

  if (!petSelect || !musicSelect || !backgroundSelect || !applyButton) {
    return;
  }

  const auth = window.firebaseAuth;
  const db = window.firebaseDB;

  auth.onAuthStateChanged(function(user) {
    if (!user) return;

    db.collection("users")
      .doc(user.uid)
      .get()
      .then(function (doc) {
        if (doc.exists) {
          const userData = doc.data();
          if (userData.selectedPet) {
            petSelect.value = userData.selectedPet;
          }
          if (userData.music) {
            musicSelect.value = userData.music;
          }
          if (userData.selectedBackground) {
            backgroundSelect.value = userData.selectedBackground;
          }
        }
      });

    function handleApplySettings() {
      db.collection("users")
        .doc(user.uid)
        .set({
          selectedPet: petSelect.value,
          music: musicSelect.value,
          selectedBackground: backgroundSelect.value,
        }, {
          merge: true
        }).then(function() {
          window.location.href = "/game.html";
        });
    }

    applyButton.removeEventListener("click", handleApplySettings);
    applyButton.addEventListener("click", handleApplySettings);
  });
});