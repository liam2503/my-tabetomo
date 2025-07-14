document.addEventListener("turbo:frame-load", function () {
  if (document.getElementById("user-gender-display")) {
    const auth = window.firebaseAuth;
    const db = window.firebaseDB;
    const user = auth.currentUser;

    db.collection("users")
      .doc(user.uid)
      .get()
      .then(function (doc) {
        const userData = doc.data();
        populateUserData(userData);
      });

      db.collection("users")
      .doc(user.uid)
      .get()
      .then(function (doc) {
        if (doc.exists) {
          const userData = doc.data();
          const streak = userData.consecutiveDays || 0; // Default to 0 if not set
          const petStatus = userData.healthStatus || "Healthy"; // Default to "Healthy" if not set

          // Update the display elements in game.html
          document.getElementById(
            "game-streak-display"
          ).textContent = `Streak: ${streak} days`;
          document.getElementById(
            "pet-status-display"
          ).textContent = `Pet Status: ${petStatus}`;
  }
});

    document
      .getElementById("edit-profile-button")
      .addEventListener("click", function () {
        anime({
          targets: "#icon-toolbar",
          translateY: [0, 50],
          opacity: [1, 0],
          delay: 0,
          duration: 500,
          easing: "easeOutExpo",
        });
        Turbo.visit("overlays/tutorial.html", { frame: "tutorial" });
        const overlayFrame = document.getElementById("overlay");
        if (overlayFrame) {
          overlayFrame.innerHTML = "";
        }
      });
  }
});

function populateUserData(data) {
  const genderMap = { 1: "Male", 2: "Female" };
  const activityMap = { 1: "Rarely", 2: "Occasionally", 3: "Frequently" };
  const goalMap = { 1: "Lose Weight", 2: "Maintain Weight", 3: "Gain Weight" };

  document.getElementById(
    "profile-title"
  ).textContent = `${data.name}'s Profile`;
  document.getElementById("user-gender-display").textContent =
    genderMap[data.gender] || "N/A";
  document.getElementById("user-age-display").textContent = data.age
    ? `${data.age} years`
    : "N/A";
  document.getElementById("user-height-display").textContent = data.height
    ? `${data.height.toFixed(0)} cm`
    : "N/A";
  document.getElementById("user-weight-display").textContent = data.weight
    ? `${data.weight} kg`
    : "N/A";
  document.getElementById("user-activity-display").textContent =
    activityMap[data.exerciseLevel] || "N/A";
  document.getElementById("user-goal-display").textContent =
    goalMap[data.goal] || "N/A";
  document.getElementById("user-calories-display").textContent =
    data.targetCalories ? `${data.targetCalories.toFixed(0)} kcal` : "-- kcal";
  document.getElementById("user-streak-display").textContent =
    data.consecutiveDays ? `${data.consecutiveDays} days` : "-- days";
  document.getElementById("user-join-date-display").textContent = data[
    "join-date"
  ]
    ? data["join-date"]
    : "N/A";
}
