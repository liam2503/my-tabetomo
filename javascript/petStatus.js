// Initial pet dialogue message
window.petDialogueMessage = "What are we eating today?";

// Returns dialogue string based on nutrient intake and targets
function getCharacterLine(totalNutrients, targetNutrients) {
  const foodSuggestions = {
    "Protein": ["meat", "fish", "eggs", "beans", "tofu"],
    "Carbohydrate, by difference": ["bread", "pasta", "rice", "potatoes"],
    "Total lipid (fat)": ["nuts", "olive oil", "avocado", "seeds"],
    "Sugars, total including NLEA": ["fruits", "honey", "juice", "candy"],
    "Fiber, total dietary": ["beans", "broccoli", "berries", "avocados", "popcorn"]
  };

  if (!totalNutrients || Object.keys(totalNutrients).length === 0) {
    return "What are we eating today?";
  }

  // Collect any nutrient groups with >150% intake
  const excessGroups = [];
  for (const group in targetNutrients) {
    if (group === "Energy") continue;
    const grams = totalNutrients[group]?.value || 0;
    const target = targetNutrients[group];
    if (!target) continue;

    const percent = (grams / target) * 100;
    if (percent > 150) {
      let simpleName = group;
      if (group === "Carbohydrate, by difference") simpleName = "carbs";
      else if (group === "Total lipid (fat)") simpleName = "fats";
      else if (group === "Sugars, total including NLEA") simpleName = "sugar";
      else if (group === "Fiber, total dietary") simpleName = "fiber";
      else simpleName = simpleName.toLowerCase();

      excessGroups.push(simpleName);
    }
  }

  let direStraights = false;
  const cravings = [];

  for (let group in foodSuggestions) {
    const grams = totalNutrients[group]?.value || 0;
    const target = targetNutrients[group];
    if (!target) continue;

    const percent = (grams / target) * 100;

    if (percent > 90) {
      // Good, no craving
    } else if (percent > 50) {
      cravings.push(group);
    } else {
      cravings.push(group);
      direStraights = true;
    }
  }

  if (cravings.length === 0 && excessGroups.length === 0) {
    return "I feel amazing! Woohoo!";
  }

  // Randomize cravings array for varied dialogue
  const shuffledCravings = cravings
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);

  const selectedCravings = shuffledCravings.slice(0, 2);

  // Map groups to simpler names for dialogue
  const foodList = selectedCravings.map(group => {
    if (group === "Carbohydrate, by difference") return "carbs";
    if (group === "Total lipid (fat)") return "fats";
    if (group === "Sugars, total including NLEA") return "sugar";
    if (group === "Fiber, total dietary") return "fiber";
    return group.toLowerCase();
  });

  const petName = "I";

  // Compose craving message
  let cravingMessage = "";
  if (foodList.length === 1) {
    cravingMessage = direStraights
      ? `${petName} really need more ${foodList[0]}!`
      : `${petName}'m craving some ${foodList[0]}.`;
  } else if (foodList.length === 2) {
    cravingMessage = direStraights
      ? `${petName} really need more ${foodList[0]} and ${foodList[1]}!`
      : `${petName}'m' craving some ${foodList[0]} and ${foodList[1]}.`;
  } else {
    cravingMessage = `${petName}'m feeling good!`;
  }

  // Combine food suggestions from selected cravings
  let combinedSuggestions = [];
  selectedCravings.forEach(group => {
    if (foodSuggestions[group]) {
      combinedSuggestions = combinedSuggestions.concat(foodSuggestions[group]);
    }
  });

  function pickDistinct(arr, n) {
    const result = [];
    const usedIndices = new Set();
    const maxTries = arr.length * 2;
    let tries = 0;
    while (result.length < n && tries < maxTries) {
      const idx = Math.floor(Math.random() * arr.length);
      if (!usedIndices.has(idx)) {
        usedIndices.add(idx);
        result.push(arr[idx]);
      }
      tries++;
    }
    return result;
  }

  const [food1, food2, food3] = pickDistinct(combinedSuggestions, 3);

  cravingMessage += ` Can we eat some ${food1}, ${food2}, or ${food3}?`;

  // Compose excess messages for all excess groups
  const excessMessages = excessGroups.map(group => `I ate too much ${group}, I don't feel well.`);

  // Combine possible messages
  const possibleMessages = [];
  if (excessMessages.length > 0) possibleMessages.push(...excessMessages);
  if (cravings.length > 0) possibleMessages.push(cravingMessage);

  // If no cravings but excess messages exist, show excess messages only
  if (possibleMessages.length === 0) return "I feel amazing! Woohoo!";

  // Randomly pick one message to display
  const selectedMessage = possibleMessages[Math.floor(Math.random() * possibleMessages.length)];

  return selectedMessage;
}


// Async function to evaluate user nutrient status, update Firestore, and set dialogue message
async function judgeUser(user, db, totalNutrients, targetNutrients) {
  if (!user || !db || !totalNutrients || !targetNutrients) {
    console.error("judgeUser function called with incomplete arguments.");
    return;
  }

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  const userDocRef = db.collection("users").doc(user.uid);

  const nutrientKeys = [
    "Protein",
    "Total lipid (fat)",
    "Carbohydrate, by difference",
    "Energy",
    "Sugars, total including NLEA",
    "Fiber, total dietary",
  ];

  let score = 0;

  for (const key of nutrientKeys) {
    const targetVal = targetNutrients[key] || 0;
    const actualVal = totalNutrients[key]?.value || 0;
    const truePercent = targetVal > 0 ? (actualVal / targetVal) * 100 : 0;
    const isWithinTarget = truePercent >= 90 && truePercent <= 110;

    score += (key === "Energy" ? 5 : 1) * (isWithinTarget ? 1 : -1);
  }

  const daysStatus = score >= 5 ? 1 : -1;

  // Update daily status in Firestore
  await db.collection("users").doc(user.uid)
    .collection("days")
    .doc(todayStr)
    .set({
      daysStatus,
      updatedAt: new Date().toISOString(),
    }, { merge: true });

  // Check last 3 days' health statuses
  const pastDates = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    pastDates.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    );
  }

  const daysSnapshot = await db.collection("users").doc(user.uid)
    .collection("days")
    .where(firebase.firestore.FieldPath.documentId(), "in", pastDates)
    .get();

  let healthyCount = 0;
  daysSnapshot.forEach(doc => {
    if (doc.data().daysStatus >= 1) healthyCount++;
  });

  const newHealthStatus = healthyCount >= 2 ? "Healthy" : "Unhealthy";

  // Update user document with new health status and dialogue
  window.petDialogueMessage = getCharacterLine(totalNutrients, targetNutrients);
  await userDocRef.set({
    healthStatus: newHealthStatus,
    dialogue: window.petDialogueMessage
  }, { merge: true });

  return newHealthStatus;
}

// Expose functions & initial message globally
window.judgeUser = judgeUser;
window.petDialogueMessage = window.petDialogueMessage;

// Listen for every Turbo Frame load and update dialogue accordingly
document.addEventListener("turbo:frame-load", async (event) => {
  const frame = event.target;

  // If you want to restrict to certain frame(s), uncomment:
  // if (frame.id !== "messagebox") return;

  if (window.firebaseAuth && window.firebaseDB) {
    const user = window.firebaseAuth.currentUser;
    if (user) {
      const totalNutrients = window.latestTotalNutrients; // Make sure your app sets this
      const targetNutrients = window.targetNutrients;     // Make sure your app sets this

      if (totalNutrients && targetNutrients) {
        await judgeUser(user, window.firebaseDB, totalNutrients, targetNutrients);
      }
    }
  }

  // Update dialogue text inside the frame if element exists
  const dialogueDiv = frame.querySelector('#pet-text');
  if (dialogueDiv) {
    dialogueDiv.textContent = window.petDialogueMessage;
  }
});
