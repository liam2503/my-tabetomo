/**
 * Main function to check and update the user's pet status.
 * @returns {Promise<string>} The pet's current status ("healthy", "superhealthy", "unhealthy").
 */
async function updateUserPetStatus() {
  const auth = window.firebaseAuth;
  const db = window.firebaseDB;
  const user = auth.currentUser;

  if (!user) {
    console.error("User not logged in. Cannot update pet status.");
    return "healthy";
  }

  const userRef = db.collection("users").doc(user.uid);
  const userDoc = await userRef.get();
  if (!userDoc.exists) {
    console.error("User document not found.");
    return "healthy";
  }

  const userData = userDoc.data();
  const targetCalories = userData.targetCalories || 2000;

  const today = new Date().toLocaleDateString();
  const lastCheckedDate = userData.lastCheckedDate || null;

  if (today === lastCheckedDate) {
    return userData.petStatus || "healthy";
  }

  const yesterdayIntake = getCaloriesForYesterday();

  let score = userData.petScore || 0;
  let days = userData.petDays || 0;
  let status = userData.petStatus || "healthy";

  const lowerBound = targetCalories * 0.9;
  const upperBound = targetCalories * 1.1;
  const isCorrectIntake =
    yesterdayIntake >= lowerBound && yesterdayIntake <= upperBound;

  if (status === "superhealthy") {
    if (isCorrectIntake) {
      score++;
    } else {
      score--;
      status = "healthy";
    }
  } else {
    if (isCorrectIntake) {
      score++;
    } else {
      score--;
    }
  }
  days++;

  if (days >= 7) {
    if (score >= 7) {
      status = "superhealthy";
    } else if (score >= 1) {
      status = "healthy";
    } else {
      status = "unhealthy";
    }
    days = 0;
    score = 0;
  }

  await userRef.update({
    petStatus: status,
    petScore: score,
    petDays: days,
    lastCheckedDate: today,
  });

  console.log(`Pet status updated: ${status}, Score: ${score}, Days: ${days}`);
  return status;
}

/**
 * ★ Dummy Function: Gets the calorie intake for yesterday.
 * This needs to be changed in the future to get the actual value from the user's food log.
 * @returns {number} Yesterday's calorie intake.
 */
function getCaloriesForYesterday() {
  const user = window.firebaseAuth.currentUser;
  if (window.lastCalculatedTarget) {
    return window.lastCalculatedTarget;
  }
  return 2000; // Default value
}

window.updateUserPetStatus = updateUserPetStatus;
