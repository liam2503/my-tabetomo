document.addEventListener("turbo:frame-load", function () {
  // Check if the settings page elements are present
  if (document.getElementById("settings-title")) {
    const petSelect = document.getElementById("pet-select");
    const musicSelect = document.getElementById("music-select");
    const backgroundSelect = document.getElementById("background-select");
    const applyButton = document.getElementById("apply-settings-button");

    // Access Firebase auth and db from the global window object
    // These are assumed to be initialized and available from your main app setup
    const auth = window.firebaseAuth;
    const db = window.firebaseDB;
    const user = auth.currentUser; // Get the currently logged-in user

    // Function to load settings from Firestore and populate the dropdowns
    function loadSettingsFromFirestore() {
      if (user) {
        // Get the user's document from the "users" collection
        db.collection("users").doc(user.uid).get().then(function(doc) {
          if (doc.exists) {
            const userData = doc.data();
            // Populate the pet selection dropdown if data exists
            if (userData.selectedPet) {
              petSelect.value = userData.selectedPet;
            }
            // Populate the music selection dropdown
            if (userData.music) {
              musicSelect.value = userData.music;
            }
            // Populate the background selection dropdown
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

    // Load settings when the Turbo Frame loads
    loadSettingsFromFirestore();

    // Event listener for the Apply Settings button
    applyButton.addEventListener("click", function() {
      if (user) {
        // Save selected values to Firestore
        db.collection("users").doc(user.uid).set({
          // --- THIS LINE SAVES THE SELECTED PET TO FIRESTORE ---
          selectedPet: petSelect.value, // Get the value from the pet-select dropdown
          // ----------------------------------------------------
          music: musicSelect.value, // Save music setting
          selectedBackground: backgroundSelect.value
        }, { merge: true }) // Use merge: true to update only these fields without overwriting others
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
