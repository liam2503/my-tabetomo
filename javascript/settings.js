document.addEventListener("turbo:frame-load", function () {
  // Check if the settings page elements are present
  if (document.getElementById("settings-title")) {
    const petSelect = document.getElementById("pet-select");
    const musicSelect = document.getElementById("music-select");
    const backgroundSelect = document.getElementById("background-select");
    const applyButton = document.getElementById("apply-settings-button");

    // Access Firebase auth and db from the global window object
    const auth = window.firebaseAuth;
    const db = window.firebaseDB;
    const user = auth.currentUser;

    // Function to load settings from Firestore and populate the dropdowns
    function loadSettingsFromFirestore() {
      if (user) {
        db.collection("users").doc(user.uid).get().then(function(doc) {
          if (doc.exists) {
            const userData = doc.data();
            if (userData.selectedPet) {
              petSelect.value = userData.selectedPet;
            }
            if (userData.music) { // Using 'music' as the variable name for consistency
              musicSelect.value = userData.music;
            }
            if (userData.selectedBackground) {
              backgroundSelect.value = userData.selectedBackground;
            }
          } else {
            console.log("No user settings found in Firestore.");
          }
        }).catch(function(error) {
          console.error("Error fetching user settings from Firestore:", error);
        });
      }
    }

    // Load settings when the frame loads
    loadSettingsFromFirestore();

    // Event listener for the Apply Settings button
    applyButton.addEventListener("click", function() {
      if (user) {
        // Save selected values to Firestore
        db.collection("users").doc(user.uid).set({
          selectedPet: petSelect.value,
          music: musicSelect.value, // Save music setting
          selectedBackground: backgroundSelect.value
        }, { merge: true }) // Use merge: true to update only these fields
        .then(function() {
          console.log("User settings successfully written to Firestore!");
          // Redirect to game.html after saving
          window.location.href = "/game.html";
        })
        .catch(function(error) {
          console.error("Error writing user settings to Firestore:", error);
          // Still redirect even if there's an error, but log it
          window.location.href = "/game.html";
        });
      } else {
        console.warn("No user logged in. Cannot save settings to Firestore.");
        window.location.href = "/game.html"; // Redirect even if not logged in
      }
    });
  }
});
