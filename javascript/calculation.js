// calculation.js
let inputHeight, inputWeight, inputAge, inputFt;
let genderButtonsContainer, exerciseLevelButtonsContainer, selectionButtonsContainer;
let heightUnitSelectionContainer, cmInputContainer, ftInputContainer;
let errorDisplay;

let selectedGender = 1;
let selectedExerciseLevel = 2;
let selectedGoal = 2;
let selectedHeightUnit = "cm";

function updateVisibleElements() {
  const tutorialFrame = document.getElementById("tutorial");

  if (tutorialFrame) {
    inputHeight = tutorialFrame.querySelector("#height");
    inputWeight = tutorialFrame.querySelector("#weight");
    inputAge = tutorialFrame.querySelector("#age");
    inputFt = tutorialFrame.querySelector("#ft");

    genderButtonsContainer = tutorialFrame.querySelector("#gender");
    exerciseLevelButtonsContainer = tutorialFrame.querySelector("#exercise-level");
    selectionButtonsContainer = tutorialFrame.querySelector("#selection");
    heightUnitSelectionContainer = tutorialFrame.querySelector("#height-unit-selection");
    cmInputContainer = tutorialFrame.querySelector("#cm-input-container");
    ftInputContainer = tutorialFrame.querySelector("#ft-input-container");
    errorDisplay = tutorialFrame.querySelector("#input-errors");

    if (!errorDisplay) {
      errorDisplay = document.createElement("div");
      errorDisplay.id = "input-errors";
      errorDisplay.className = "text-red-500 text-sm mt-2 font-semibold text-center";
      // It's usually better to append errors within the frame or a designated area
      // rather than document.body directly when using turbo frames, but keeping for now.
      tutorialFrame.appendChild(errorDisplay); // Append to the frame content
    }

    genderButtonsContainer?.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        selectedGender = parseInt(button.dataset.value);
        handleButtonSelection(genderButtonsContainer, selectedGender);
      });
    });
    if (genderButtonsContainer) handleButtonSelection(genderButtonsContainer, selectedGender);


    exerciseLevelButtonsContainer?.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        selectedExerciseLevel = parseInt(button.dataset.value);
        handleButtonSelection(exerciseLevelButtonsContainer, selectedExerciseLevel);
      });
    });
    if (exerciseLevelButtonsContainer) handleButtonSelection(exerciseLevelButtonsContainer, selectedExerciseLevel);


    selectionButtonsContainer?.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        selectedGoal = parseInt(button.dataset.value);
        handleButtonSelection(selectionButtonsContainer, selectedGoal);
      });
    });
    if (selectionButtonsContainer) handleButtonSelection(selectionButtonsContainer, selectedGoal);


    heightUnitSelectionContainer?.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        selectedHeightUnit = button.dataset.unit;
        handleUnitButtonSelection(heightUnitSelectionContainer, selectedHeightUnit);
      });
    });
    if (heightUnitSelectionContainer) handleUnitButtonSelection(heightUnitSelectionContainer, selectedHeightUnit);


    const nextStageBtns = [
      { id: "next-stage-2", validate: validateAge },
      { id: "next-stage-3", validate: validateHeight },
      { id: "next-stage-4", validate: validateWeight }
    ];

    nextStageBtns.forEach(stage => {
      tutorialFrame.querySelector(`#${stage.id}`)?.addEventListener("click", (e) => {
        if (!inputAge || !inputHeight || !inputWeight || !inputFt) {
            displayError("Input fields not fully loaded. Please refresh.");
            e.preventDefault();
            return;
        }
        if (!stage.validate()) {
          e.preventDefault();
        }
      });
    });

    // Modified click listener for "go-to-game" button
    tutorialFrame.querySelector("#go-to-game")?.addEventListener("click", async (e) => {
      e.preventDefault(); // Prevent default turbo behavior immediately

      if (!inputAge || !inputHeight || !inputWeight || !inputFt) {
          displayError("Input fields not fully loaded. Please refresh.");
          return;
      }
      if (!validateAge() || !validateHeight() || !validateWeight()) {
          return;
      }

      const results = calculate();

      // IMPORTANT: Await the saveProfile function call
      try {
          await saveProfile(results);
          localStorage.setItem("calculatedTdee", results.tdee);
          localStorage.setItem("calculatedTargetCalories", results.targetCalories);
          console.log("Profile data saved successfully! Not navigating to game.html.");
          // You can add UI feedback here, like a success message or hiding the form.
          displayError("Profile data saved successfully!"); // Temporary success message
      } catch (error) {
          console.error("Failed to save profile:", error);
          // Error message already handled by saveProfile, but good to catch here too.
      }
    });

    // Logic to display calculated results on Stage 7
    const targetCaloriesDisplay = tutorialFrame.querySelector("#targetCaloriesDisplay");
    const calculatedTargetCalories = localStorage.getItem("calculatedTargetCalories");
    if (targetCaloriesDisplay && calculatedTargetCalories) {
        targetCaloriesDisplay.textContent = `${parseFloat(calculatedTargetCalories).toFixed(0)} kcal`;
    }

  } else {
    console.warn("Turbo frame with ID 'tutorial' not found. Calculation elements might not be initialized.");
  }
}

function displayError(message) {
  if (errorDisplay) {
    errorDisplay.textContent = message;
    // You might want to temporarily show the error, then clear it after a few seconds
    setTimeout(() => clearError(), 5000);
  } else {
    console.error("Error display element not found:", message);
  }
}

function clearError() {
  if (errorDisplay) errorDisplay.textContent = "";
}

function validateAge() {
  if (!inputAge) {
    displayError("Age input field not available.");
    return false;
  }
  const age = parseFloat(inputAge.value);
  if (isNaN(age) || age <= 0) {
    displayError("Please enter a valid age.");
    return false;
  }
  clearError();
  return true;
}

function validateHeight() {
  if (!inputHeight || !inputFt) {
    displayError("Height input fields not available.");
    return false;
  }
  const height = parseFloat(inputHeight.value);
  const ftValue = parseFloat(inputFt.value);
  if ((selectedHeightUnit === "cm" && (isNaN(height) || height <= 0))) {
    displayError("Please enter a valid height in cm.");
    return false;
  }
  if ((selectedHeightUnit === "ft" && (isNaN(ftValue) || ftValue <= 0))) {
    displayError("Please enter a valid height in feet.");
    return false;
  }
  clearError();
  return true;
}

function validateWeight() {
  if (!inputWeight) {
    displayError("Weight input field not available.");
    return false;
  }
  const weight = parseFloat(inputWeight.value);
  if (isNaN(weight) || weight <= 0) {
    displayError("Please enter a valid weight.");
    return false;
  }
  clearError();
  return true;
}

function handleButtonSelection(container, selectedValue) {
  container?.querySelectorAll("button").forEach(btn => btn.classList.remove("selected-button"));
  container?.querySelector(`button[data-value='${selectedValue}']`)?.classList.add("selected-button");
}

function handleUnitButtonSelection(container, selectedUnit) {
  container?.querySelectorAll("button").forEach(btn => {
    btn.classList.remove("selected-unit-button", "bg-blue-500", "text-white");
    btn.classList.add("bg-gray-200", "text-gray-800");
  });

  const clickedButton = container?.querySelector(`button[data-unit='${selectedUnit}']`);
  if (clickedButton) {
    clickedButton.classList.remove("bg-gray-200", "text-gray-800");
    clickedButton.classList.add("bg-blue-500", "text-white", "selected-unit-button");
  }

  if (cmInputContainer) cmInputContainer.classList.toggle("hidden", selectedUnit !== "cm");
  if (ftInputContainer) ftInputContainer.classList.toggle("hidden", selectedUnit === "cm");

  if (selectedUnit === "cm" && inputFt) inputFt.value = "";
  if (selectedUnit === "ft" && inputHeight) inputHeight.value = "";
}

function calculate() {
  let heightInCm;
  if (selectedHeightUnit === "ft") {
    heightInCm = inputFt ? convertFtToCm(parseFloat(inputFt.value)) : 0;
  } else {
    heightInCm = inputHeight ? parseFloat(inputHeight.value) : 0;
  }

  const weight = inputWeight ? parseFloat(inputWeight.value) : 0;
  const age = inputAge ? parseFloat(inputAge.value) : 0;

  if (isNaN(heightInCm) || isNaN(weight) || isNaN(age) || heightInCm <= 0 || weight <= 0 || age <= 0) {
    console.error("Invalid input for calculation. Returning default values.");
    displayError("Please ensure all input fields have valid positive numbers.");
    return { tdee: 0, targetCalories: 0, age: 0, height: 0, weight: 0 };
  }

  const bmr = selectedGender === 1 ? bmrForMale(heightInCm, weight, age) : bmrForFemale(heightInCm, weight, age);
  const tdee = calculateTdee(bmr, selectedExerciseLevel);
  const targetCalories = calculateTargetCalories(tdee, selectedGoal);

  return { tdee, targetCalories, age, height: heightInCm, weight };
}

function bmrForMale(h, w, a) {
  return 13.397 * w + 4.799 * h - 5.677 * a + 88.362;
}

function bmrForFemale(h, w, a) {
  return 9.247 * w + 3.098 * h - 4.33 * a + 447.593;
}

function calculateTdee(bmr, level) {
  if (level === 1) return bmr * 1.5;
  if (level === 2) return bmr * 1.75;
  return bmr * 2.0;
}

function convertFtToCm(ft) {
  return ft * 30.48;
}

function calculateTargetCalories(tdee, goal) {
  if (goal === 1) return tdee - 300;
  if (goal === 3) return tdee + 300;
  return tdee;
}

// **NEW saveProfile function**
async function saveProfile(results) {
  console.log("1. saveProfile function entered."); // LOG 1
  const db = window.firebaseDB;
  const auth = window.firebaseAuth;

  if (!db || !auth) {
      console.error("2. Firebase DB or Auth not initialized globally. Check firebase.js loading."); // LOG 2 (Error)
      displayError("Application error: Firebase not fully loaded.");
      return Promise.reject(new Error("Firebase not initialized"));
  }
  console.log("3. Firebase DB and Auth are initialized globally."); // LOG 3

  let user = auth.currentUser;
  console.log("4. Initial auth.currentUser:", user); // LOG 4

  // If no user is immediately available (e.g., first load, session still establishing)
  if (!user) {
    displayError("Establishing user session...");
    console.log("5. No current user immediately available. Waiting for Firebase auth state..."); // LOG 5
    user = await new Promise((resolve, reject) => {
      const unsubscribe = auth.onAuthStateChanged((loggedInUser) => {
        unsubscribe(); // Unsubscribe immediately after the first state change
        console.log("6. saveProfile: User object from onAuthStateChanged callback:", loggedInUser); // LOG 6 (The one we were looking for!)
        if (loggedInUser) {
          resolve(loggedInUser);
        } else {
          reject(new Error("User not logged in or session expired."));
        }
      });
      // Add a timeout to prevent indefinite waiting if no user ever appears
      setTimeout(() => {
        unsubscribe(); // Ensure unsubscribe even if timeout is hit first
        reject(new Error("7. Authentication timeout: No user session detected.")); // LOG 7 (Timeout)
      }, 7000); // Wait up to 7 seconds for auth state
    }).catch((err) => {
      console.warn("8. Authentication state resolution failed:", err.message); // LOG 8 (Catch for Promise rejection)
      displayError("Auth failed: " + err.message);
      return null; // Return null so the outer `if (user)` check fails
    });
  }
  console.log("9. User object after initial check/waiting:", user); // LOG 9

  if (user) {
    console.log("10. Proceeding to save data for user:", user.uid); // LOG 10
    try {
      await db.collection("users").doc(user.uid).set({
        gender: selectedGender,
        exerciseLevel: selectedExerciseLevel,
        goal: selectedGoal,
        heightUnit: selectedHeightUnit,
        age: results.age,
        height: results.height,
        weight: results.weight,
        tdee: results.tdee,
        targetCalories: results.targetCalories,
        updatedAt: new Date().toISOString()
      }, { merge: true }); // Use merge: true to avoid overwriting existing fields
      console.log("11. Profile data successfully written to Firestore for user:", user.uid); // LOG 11 (Success!)
      clearError();
      return Promise.resolve(); // Resolve the promise on success
    } catch (error) {
      console.error("12. Error writing profile data to Firestore for user:", user.uid, error); // LOG 12 (Write Error)
      displayError("Error saving data: " + error.message);
      return Promise.reject(error); // Propagate the error
    }
  } else {
    console.error("13. Cannot save profile: No authenticated user found after attempting to resolve session."); // LOG 13 (No User after all attempts)
    displayError("Please log in to save your profile. User not found.");
    return Promise.reject(new Error("No authenticated user"));
  }
}

document.addEventListener('click', function(event) {

  const infoButton = document.getElementById('info-button');
  const infoTooltip = document.getElementById('info-tooltip');

  if (!infoTooltip || infoTooltip.classList.contains('hidden')) {
      return;
  }

  const isClickInsideButton = infoButton.contains(event.target);
  const isClickInsideTooltip = infoTooltip.contains(event.target);

  if (!isClickInsideButton && !isClickInsideTooltip) {
      infoTooltip.classList.add('hidden');
  }
});


function setupTooltip() {
  const infoButton = document.getElementById('info-button');
  const infoTooltip = document.getElementById('info-tooltip');

  if (!infoButton || !infoTooltip) {
      return;
  }

  infoButton.addEventListener('click', function(event) {
      infoTooltip.classList.toggle('hidden');
      event.stopPropagation();
  });
}


addEventListener("turbo:frame-load", () => {

  updateVisibleElements();

  setupTooltip();
});
//reference
// MDN Web Docs: Document: querySelector() method

// MDN Web Docs: EventTarget: addEventListener() method

// MDN Web Docs: Element: classList property

// MDN Web Docs: Event: stopPropagation() method

// MDN Web Docs: async function

// Firebase Docs: Get the currently signed-in user

// Firebase Docs: Set a document

// Turbo Handbook: Events