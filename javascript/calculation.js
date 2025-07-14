// Global variables for DOM elements and selected states
var inputHeight, inputWeight, inputAge, inputFt;
var genderButtonsContainer,
  exerciseLevelButtonsContainer,
  selectionButtonsContainer;
var heightUnitSelectionContainer, cmInputContainer, ftInputContainer;

// Default selected values for user profile setup
var selectedGender = 1; // Default to Male
var selectedExerciseLevel = 2; // Default to Occasionally Active
var selectedGoal = 2; // Default to Maintain Weight
var selectedHeightUnit = "cm"; // Default to Centimeters

/**
 * Updates a single field in the current user's Firestore profile.
 * This uses the 'update' method for efficient, partial document updates.
 * @param {string} fieldName The name of the field to update in Firestore (e.g., 'age', 'gender').
 * @param {*} fieldValue The value to set for the specified field.
 */
function updateProfileField(fieldName, fieldValue) {
  const db = window.firebaseDB;
  const auth = window.firebaseAuth;
  const user = auth.currentUser;

  if (user) {
    // Create an object with the specific field to update and a timestamp
    const updateData = {
      [fieldName]: fieldValue, // Dynamically sets the field name
      updatedAt: new Date().toISOString() // Updates the timestamp on every change
    };

    db.collection("users").doc(user.uid).update(updateData)
      .then(() => {
        console.log(`Firestore: '${fieldName}' updated successfully to ${fieldValue}.`);
      })
      .catch((error) => {
        console.error(`Firestore Error: Failed to update '${fieldName}':`, error);
      });
  } else {
    console.warn("Firestore: No user logged in. Cannot update profile field.");
  }
}

/**
 * Initializes/re-initializes all dynamic elements and event listeners
 * within the tutorial frame. This function is crucial for Turbo Frames
 * as it ensures listeners are attached to new DOM content.
 */
function updateVisibleElements() {
  const tutorialFrame = document.getElementById("tutorial");
  if (!tutorialFrame) {
    console.warn("updateVisibleElements: #tutorial frame not found.");
    return;
  }

  // Get references to input elements within the tutorial frame
  inputHeight = tutorialFrame.querySelector("#height");
  inputWeight = tutorialFrame.querySelector("#weight");
  inputAge = tutorialFrame.querySelector("#age");
  inputFt = tutorialFrame.querySelector("#ft");

  // Get references to button containers within the tutorial frame
  genderButtonsContainer = tutorialFrame.querySelector("#gender");
  exerciseLevelButtonsContainer = tutorialFrame.querySelector("#exercise-level");
  selectionButtonsContainer = tutorialFrame.querySelector("#selection");
  heightUnitSelectionContainer = tutorialFrame.querySelector("#height-unit-selection");
  cmInputContainer = tutorialFrame.querySelector("#cm-input-container");
  ftInputContainer = tutorialFrame.querySelector("#ft-input-container");

  // --- Initialize and attach listeners for Gender Selection ---
  const genderButtons = genderButtonsContainer.querySelectorAll("button");
  genderButtons.forEach(button => {
    button.removeEventListener("click", handleGenderSelection); // Remove old to prevent duplicates
    button.addEventListener("click", handleGenderSelection);
  });
  handleButtonSelection(genderButtonsContainer, selectedGender); // Set initial UI state

  // --- Initialize and attach listeners for Exercise Level Selection ---
  const exerciseButtons = exerciseLevelButtonsContainer.querySelectorAll("button");
  exerciseButtons.forEach(button => {
    button.removeEventListener("click", handleExerciseLevelSelection);
    button.addEventListener("click", handleExerciseLevelSelection);
  });
  handleButtonSelection(exerciseLevelButtonsContainer, selectedExerciseLevel); // Set initial UI state

  // --- Initialize and attach listeners for Goal Selection ---
  const goalButtons = selectionButtonsContainer.querySelectorAll("button");
  goalButtons.forEach(button => {
    button.removeEventListener("click", handleGoalSelection);
    button.addEventListener("click", handleGoalSelection);
  });
  handleButtonSelection(selectionButtonsContainer, selectedGoal); // Set initial UI state

  // --- Initialize and attach listeners for Height Unit Selection ---
  const heightUnitButtons = heightUnitSelectionContainer.querySelectorAll("button");
  heightUnitButtons.forEach(button => {
    button.removeEventListener("click", handleHeightUnitSelection);
    button.addEventListener("click", handleHeightUnitSelection);
  });
  handleUnitButtonSelection(heightUnitSelectionContainer, selectedHeightUnit); // Set initial UI state

  // --- Configure and attach listeners for "Next Stage" buttons ---
  const nextStageBtnsConfig = [
    { id: "next-stage-2", validate: validateAge, fieldName: "age", inputElement: inputAge },
    { id: "next-stage-3", validate: validateHeight, fieldName: "height", inputElement: inputHeight, ftInputElement: inputFt }, // Special handling for height
    { id: "next-stage-4", validate: validateWeight, fieldName: "weight", inputElement: inputWeight },
  ];

  nextStageBtnsConfig.forEach(stageConfig => {
    const nextButton = tutorialFrame.querySelector(`#${stageConfig.id}`);
    if (nextButton) {
      // Create a specific handler to pass stageConfig correctly
      const stageClickHandler = function(e) {
        if (!stageConfig.validate()) {
          e.preventDefault(); // Prevent moving to next stage if validation fails
        } else {
          // If validation passes, update the specific field in Firestore
          let valueToUpdate;
          let fieldNameToUpdate;

          if (stageConfig.fieldName === "height") {
            // Handle height based on the currently selected unit
            if (selectedHeightUnit === "cm") {
              valueToUpdate = parseFloat(stageConfig.inputElement.value);
              fieldNameToUpdate = "height"; // Store in 'height' field (CM)
              updateProfileField("heightFt", null); // Clear 'heightFt' if CM is selected
            } else { // selectedHeightUnit === "ft"
              valueToUpdate = parseFloat(stageConfig.ftInputElement.value);
              fieldNameToUpdate = "heightFt"; // Store in 'heightFt' field (Feet)
              updateProfileField("height", null); // Clear 'height' if FT is selected
            }
          } else {
            // For age and weight, directly use the input element value
            valueToUpdate = parseFloat(stageConfig.inputElement.value);
            fieldNameToUpdate = stageConfig.fieldName;
          }

          if (!isNaN(valueToUpdate) && valueToUpdate > 0) {
            updateProfileField(fieldNameToUpdate, valueToUpdate);
          }
        }
      };
      nextButton.removeEventListener("click", stageClickHandler); // Remove old listener
      nextButton.addEventListener("click", stageClickHandler); // Add new listener
    }
  });

  // --- Configure and attach listener for "Go to Game" button ---
  const goToGameButton = tutorialFrame.querySelector("#go-to-game");
  if (goToGameButton) {
    goToGameButton.removeEventListener("click", handleGoToGame); // Remove old listener
    goToGameButton.addEventListener("click", handleGoToGame); // Add new listener
  }

  // --- Display Target Calories (if available from localStorage) ---
  const targetCaloriesDisplay = tutorialFrame.querySelector("#targetCaloriesDisplay");
  const calculatedTargetCalories = localStorage.getItem("calculatedTargetCalories");
  if (targetCaloriesDisplay) {
    if (calculatedTargetCalories) {
      targetCaloriesDisplay.textContent = parseFloat(calculatedTargetCalories).toFixed(0) + " kcal";
    } else {
      targetCaloriesDisplay.textContent = "0 kcal"; // Default display
    }
  }
}

// --- Event Handlers for Button Selections ---
function handleGenderSelection() {
  selectedGender = parseInt(this.dataset.value);
  handleButtonSelection(genderButtonsContainer, selectedGender);
  updateProfileField("gender", selectedGender);
}

function handleExerciseLevelSelection() {
  selectedExerciseLevel = parseInt(this.dataset.value);
  handleButtonSelection(exerciseLevelButtonsContainer, selectedExerciseLevel);
  updateProfileField("exerciseLevel", selectedExerciseLevel);
}

function handleGoalSelection() {
  selectedGoal = parseInt(this.dataset.value);
  handleButtonSelection(selectionButtonsContainer, selectedGoal);
  updateProfileField("goal", selectedGoal);
}

function handleHeightUnitSelection() {
  const prevSelectedHeightUnit = selectedHeightUnit;
  selectedHeightUnit = this.dataset.unit;
  handleUnitButtonSelection(heightUnitSelectionContainer, selectedHeightUnit);
  updateProfileField("heightUnit", selectedHeightUnit);

  // Clear the irrelevant input and update Firestore
  if (selectedHeightUnit === "cm" && prevSelectedHeightUnit !== "cm") {
    inputFt.value = ""; // Clear feet input
    updateProfileField("heightFt", null); // Remove feet value from DB
  } else if (selectedHeightUnit === "ft" && prevSelectedHeightUnit !== "ft") {
    inputHeight.value = ""; // Clear centimeter input
    updateProfileField("height", null); // Remove centimeter value from DB
  }
}

/**
 * Handles the "Go to Game" button click. Performs final validation,
 * calculates TDEE/Calories, and saves the complete profile to Firestore.
 * @param {Event} e The click event object.
 */
function handleGoToGame(e) {
  e.preventDefault();

  // Final validation of all required fields
  if (!validateAge() || !validateHeight() || !validateWeight()) {
    console.warn(
      "Please complete all required fields correctly before proceeding."
    );
    // Optionally, show a user-facing error message
    return;
  }

  // Perform calorie calculations
  const results = calculate();
  // Perform nutrients calculations
  const nutrients = calculateRecommendedNutrients(
    results.age,
    results.height,
    results.weight,
    selectedGender,
    results.tdee
  );

  //Add caculated nutrients datato result object
  
  results.nutrients = nutrients;

  // Save the complete profile, including calculated values, to Firestore.
  // This uses `set({ ... }, { merge: true })` to ensure all fields are
  // present and consistent in the database upon completion.
  saveProfile(results);

  // Store calculated values in localStorage for immediate use or display on other pages
  localStorage.setItem("calculatedTdee", results.tdee);
  localStorage.setItem("calculatedTargetCalories", results.targetCalories);

  // Optional: Navigate to the game page or next section after successful save
  // For example: window.location.href = "/your-game-page.html";
}

// --- Validation Functions ---
function validateAge() {
  const age = parseFloat(inputAge.value);
  return age > 0 && !isNaN(age);
}

function validateHeight() {
  const isCmSelected = selectedHeightUnit === "cm";
  const heightValue = isCmSelected ? parseFloat(inputHeight.value) : parseFloat(inputFt.value);
  return heightValue > 0 && !isNaN(heightValue);
}

function validateWeight() {
  const weight = parseFloat(inputWeight.value);
  return weight > 0 && !isNaN(weight);
}

// --- UI Helper Functions for Button Styling ---
function handleButtonSelection(container, selectedValue) {
  const buttons = container.querySelectorAll("button");
  buttons.forEach(button => {
    button.classList.remove("selected-button"); // Remove from all
  });
  const selectedButton = container.querySelector(`button[data-value='${selectedValue}']`);
  if (selectedButton) {
    selectedButton.classList.add("selected-button"); // Add to the selected one
  }
}

function handleUnitButtonSelection(container, selectedUnit) {
  const buttons = container.querySelectorAll("button");
  buttons.forEach(button => {
    button.classList.remove("selected-unit-button", "bg-blue-500", "text-white");
    button.classList.add("bg-gray-200", "text-gray-800"); // Reset styling
  });
  const clickedButton = container.querySelector(`button[data-unit='${selectedUnit}']`);
  if (clickedButton) {
    clickedButton.classList.remove("bg-gray-200", "text-gray-800");
    clickedButton.classList.add("bg-blue-500", "text-white", "selected-unit-button"); // Apply selected styling
  }

  // Toggle visibility of CM/FT input fields
  if (selectedUnit === "cm") {
    cmInputContainer.classList.remove("hidden");
    ftInputContainer.classList.add("hidden");
  } else {
    cmInputContainer.classList.add("hidden");
    ftInputContainer.classList.remove("hidden");
  }
}

// --- Core Calculation Logic ---
function calculate() {
  let heightInCm;
  if (selectedHeightUnit === "ft") {
    heightInCm = convertFtToCm(parseFloat(inputFt.value));
  } else {
    heightInCm = parseFloat(inputHeight.value);
  }

  const weight = parseFloat(inputWeight.value);
  const age = parseFloat(inputAge.value);

  let bmr;
  if (selectedGender === 1) { // Male
    bmr = bmrForMale(heightInCm, weight, age);
  } else { // Female
    bmr = bmrForFemale(heightInCm, weight, age);
  }

  const tdee = calculateTdee(bmr, selectedExerciseLevel);

  let targetCalories;
  if (selectedGoal === 1) { // Lose Weight
    targetCalories = tdee - 300;
  } else if (selectedGoal === 3) { // Gain Weight
    targetCalories = tdee + 300;
  } else { // Maintain Weight
    targetCalories = tdee;
  }

  return {
    tdee: tdee,
    targetCalories: targetCalories,
    age: age,
    height: heightInCm, // Always return height in CM for calculations
    weight: weight,
  };
}

function bmrForMale(h, w, a) {
  return 13.397 * w + 4.799 * h - 5.677 * a + 88.362;
}

function bmrForFemale(h, w, a) {
  return 9.247 * w + 3.098 * h - 4.33 * a + 447.593;
}

function calculateTdee(bmr, level) {
  if (level === 1) { // Sedentary
    return bmr * 1.5;
  } else if (level === 2) { // Lightly Active
    return bmr * 1.75;
  } else { // Active
    return bmr * 2.0;
  }
}

function convertFtToCm(ft) {
  return ft * 30.48;
}

/**
 * Saves the complete user profile data to Firestore when the setup is finalized.
 * This function uses `set` with `{ merge: true }` to ensure all core profile
 * fields are present and updated without deleting other potentially unrelated fields.
 * @param {object} results The calculated TDEE and target calories, along with age, height, weight.
 */
function saveProfile(results) {
  const db = window.firebaseDB;
  const auth = window.firebaseAuth;
  const user = auth.currentUser;

  if (user) {
    db.collection("users")
      .doc(user.uid)
      .set(
        {
          gender: selectedGender,
          exerciseLevel: selectedExerciseLevel,
          goal: selectedGoal,
          heightUnit: selectedHeightUnit,
          age: results.age,
          height: results.height, // Stored in CM
          heightFt:
            selectedHeightUnit === "ft" ? parseFloat(inputFt.value) : null, // Store original ft value if applicable
          weight: results.weight,
          tdee: results.tdee,
          targetCalories: results.targetCalories,
          nutrients: results.nutrients,
          updatedAt: new Date().toISOString(), // Final timestamp for the complete profile
        },
        { merge: true } // Ensures new data is merged with existing, not overwritten entirely
      )
      .then(() => {
        console.log("Firestore: Final user profile saved/merged successfully!");
      })
      .catch((error) => {
        console.error(
          "Firestore Error: Failed to save final profile data:",
          error
        );
      });
  } else {
    console.warn("Firestore: No user logged in for final profile save.");
  }
}

// --- Tooltip Functionality ---
function setupTooltip() {
  const infoButton = document.getElementById("info-button");
  const infoTooltip = document.getElementById("info-tooltip");

  if (infoButton && infoTooltip) {
    infoButton.removeEventListener("click", toggleInfoTooltip); // Remove old to prevent duplicates
    infoButton.addEventListener("click", toggleInfoTooltip);
  }
}

function toggleInfoTooltip(event) {
  event.stopPropagation(); // Prevent click from closing immediately
  const infoTooltip = document.getElementById("info-tooltip");
  if (infoTooltip) {
    infoTooltip.classList.toggle("hidden");
  }
}

// Global click listener to close tooltip when clicking outside
document.addEventListener("click", function (event) {
  const infoButton = document.getElementById("info-button");
  const infoTooltip = document.getElementById("info-tooltip");

  if (!infoTooltip || infoTooltip.classList.contains("hidden")) {
    return; // Do nothing if tooltip is hidden or not found
  }

  const isClickInsideButton = infoButton && infoButton.contains(event.target);
  const isClickInsideTooltip = infoTooltip.contains(event.target);

  if (!isClickInsideButton && !isClickInsideTooltip) {
    infoTooltip.classList.add("hidden"); // Hide if click is outside both
  }
});

// --- Turbo Frames Load Listener (Main Entry Point) ---
// This listener fires when *any* Turbo Frame loads new content.
document.addEventListener("turbo:frame-load", function (event) {
  // Check if the loaded content is for the user profile display page (where the edit button exists)
  if (document.getElementById("user-gender-display")) {
    const auth = window.firebaseAuth;
    const db = window.firebaseDB;
    const user = auth.currentUser;

    if (user) {
      db.collection("users")
        .doc(user.uid)
        .get()
        .then(function (doc) {
          if (doc.exists) {
            populateUserData(doc.data());
          } else {
            console.log("Firestore: No user document found for ID:", user.uid);
          }
        })
        .catch(function (error) {
          console.error("Firestore Error: Error fetching user document:", error);
        });
    } else {
      console.warn("Profile Display: No user logged in to fetch profile data.");
    }

    // Attach click listener for the edit profile button on the profile display page
    const editProfileButton = document.getElementById("edit-profile-button");
    if (editProfileButton) {
      editProfileButton.removeEventListener("click", handleEditProfileClick); // Prevent duplicate listeners
      editProfileButton.addEventListener("click", handleEditProfileClick);
    }
  }

  // Crucially, this block runs *every time* a turbo frame loads,
  // including when `overlays/tutorial.html` is loaded into the `#tutorial` frame.
  // It's the primary mechanism to re-initialize the tutorial's interactive elements.
  // We do not need a separate event listener in `handleEditProfileClick` for this specific case.
  if (event.target && event.target.id === "tutorial") {
      console.log("Turbo Frame '#tutorial' loaded/reloaded. Initializing tutorial elements.");
      updateVisibleElements(); // Re-initialize all elements and listeners within the tutorial frame
      setupTooltip(); // Re-initialize tooltip (if it's part of the tutorial frame)
  }
});

/**
 * Handles the click event for the "Edit Profile" button.
 * Triggers animation and navigates Turbo Frames.
 * @param {Event} e The click event object.
 */
function handleEditProfileClick(e) {
  e.preventDefault(); // Prevent default button behavior

  // Animation for toolbar (using anime.js)
  anime({
    targets: "#icon-toolbar",
    translateY: [0, 50],
    opacity: [1, 0],
    delay: 0,
    duration: 500,
    easing: "easeOutExpo",
    complete: () => {
      // After animation completes, perform Turbo Frame navigation
      Turbo.visit("overlays/tutorial.html", { frame: "tutorial" });

      // Clear the overlay frame content if it exists
      const overlayFrame = document.getElementById("overlay");
      if (overlayFrame) {
        overlayFrame.innerHTML = "";
      }
    }
  });
}


/**
 * Populates user data into the profile display elements.
 * @param {object} data User data fetched from Firestore.
 */
function populateUserData(data) {
  const genderMap = { 1: "Male", 2: "Female" };
  const activityMap = { 1: "Rarely", 2: "Occasionally", 3: "Frequently" };
  const goalMap = { 1: "Lose Weight", 2: "Maintain Weight", 3: "Gain Weight" };

  document.getElementById("profile-title").textContent = `${data.name || 'Your'}'s Profile`;
  document.getElementById("user-gender-display").textContent = genderMap[data.gender] || "N/A";
  document.getElementById("user-age-display").textContent = data.age ? `${data.age} years` : "N/A";

  // Display height based on the stored unit or default to CM
  let displayHeight = "N/A";
  if (data.heightUnit === "ft" && data.heightFt) {
      displayHeight = `${data.heightFt} ft`;
  } else if (data.height) { // Default to CM if unit not set or is CM
      displayHeight = `${data.height.toFixed(0)} cm`;
  }
  document.getElementById("user-height-display").textContent = displayHeight;

  document.getElementById("user-weight-display").textContent = data.weight ? `${data.weight} kg` : "N/A";
  document.getElementById("user-activity-display").textContent = activityMap[data.exerciseLevel] || "N/A";
  document.getElementById("user-goal-display").textContent = goalMap[data.goal] || "N/A";
  document.getElementById("user-calories-display").textContent = data.targetCalories ? `${data.targetCalories.toFixed(0)} kcal` : "-- kcal";
  document.getElementById("user-streak-display").textContent = data.streak ? `${data.streak} days` : "-- days";
  document.getElementById("user-join-date-display").textContent = data['join-date'] ? data['join-date'] : "N/A";
}

// Initial DOMContentLoaded listener for direct page loads (non-Turbo Frame scenarios)
document.addEventListener("DOMContentLoaded", function() {
    // Only run updateVisibleElements and setupTooltip if Turbo Frames is NOT previewing,
    // which indicates a direct initial page load.
    if (!document.documentElement.hasAttribute('data-turbo-preview')) {
        updateVisibleElements();
        setupTooltip();
    }
});

function calculateRecommendedNutrients(age, height, weight, gender,targetCalories ) {

  const protein = weight * 1.0; 


  const fat = (tdee * 0.25) / 9; 

  const carb = (tdee * 0.55) / 4; 

  const energy = targetCalories;

  
  const sugars = carb * 0.9; 

  
  const fiber = gender === 1 ? 21 : 18; 

  return {
    "Protein": protein,
    "Total lipid (fat)": fat,
    "Carbohydrate, by difference": carb,
    "Energy": energy,
    "Sugars, total including NLEA": sugars,
    "Fiber, total dietary": fiber,
  };
}