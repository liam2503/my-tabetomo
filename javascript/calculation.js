var inputHeight, inputWeight, inputAge, inputFt;
var genderButtonsContainer, exerciseLevelButtonsContainer, selectionButtonsContainer;
var heightUnitSelectionContainer, cmInputContainer, ftInputContainer;

var selectedGender = 1;
var selectedExerciseLevel = 2;
var selectedGoal = 2;
var selectedHeightUnit = "cm";

function updateVisibleElements() {
  var tutorialFrame = document.getElementById("tutorial");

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

  var genderButtons = genderButtonsContainer.querySelectorAll("button");
  for (var i = 0; i < genderButtons.length; i++) {
    genderButtons[i].addEventListener("click", function () {
      selectedGender = parseInt(this.dataset.value);
      handleButtonSelection(genderButtonsContainer, selectedGender);
    });
  }
  handleButtonSelection(genderButtonsContainer, selectedGender);

  var exerciseButtons = exerciseLevelButtonsContainer.querySelectorAll("button");
  for (var i = 0; i < exerciseButtons.length; i++) {
    exerciseButtons[i].addEventListener("click", function () {
      selectedExerciseLevel = parseInt(this.dataset.value);
      handleButtonSelection(exerciseLevelButtonsContainer, selectedExerciseLevel);
    });
  }
  handleButtonSelection(exerciseLevelButtonsContainer, selectedExerciseLevel);

  var goalButtons = selectionButtonsContainer.querySelectorAll("button");
  for (var i = 0; i < goalButtons.length; i++) {
    goalButtons[i].addEventListener("click", function () {
      selectedGoal = parseInt(this.dataset.value);
      handleButtonSelection(selectionButtonsContainer, selectedGoal);
    });
  }
  handleButtonSelection(selectionButtonsContainer, selectedGoal);

  var heightUnitButtons = heightUnitSelectionContainer.querySelectorAll("button");
  for (var i = 0; i < heightUnitButtons.length; i++) {
    heightUnitButtons[i].addEventListener("click", function () {
      selectedHeightUnit = this.dataset.unit;
      handleUnitButtonSelection(heightUnitSelectionContainer, selectedHeightUnit);
    });
  }
  handleUnitButtonSelection(heightUnitSelectionContainer, selectedHeightUnit);

  var nextStageBtns = [
    { id: "next-stage-2", validate: validateAge },
    { id: "next-stage-3", validate: validateHeight },
    { id: "next-stage-4", validate: validateWeight }
  ];

  for (var i = 0; i < nextStageBtns.length; i++) {
    var stage = nextStageBtns[i];
    tutorialFrame.querySelector("#" + stage.id).addEventListener("click", function (e) {
      if (!stage.validate()) {
        e.preventDefault();
      }
    });
  }

  tutorialFrame.querySelector("#go-to-game").addEventListener("click", function (e) {
    e.preventDefault();

    if (!validateAge() || !validateHeight() || !validateWeight()) {
      return;
    }

    var results = calculate();

    saveProfile(results);
    localStorage.setItem("calculatedTdee", results.tdee);
    localStorage.setItem("calculatedTargetCalories", results.targetCalories);
  });

  var targetCaloriesDisplay = tutorialFrame.querySelector("#targetCaloriesDisplay");
  var calculatedTargetCalories = localStorage.getItem("calculatedTargetCalories");
  targetCaloriesDisplay.textContent = parseFloat(calculatedTargetCalories).toFixed(0) + " kcal";
}

function validateAge() {
  var age = parseFloat(inputAge.value);
  if (age <= 0 || isNaN(age)) {
    return false;
  } else {
    return true;
  }
}

function validateHeight() {
  var height = parseFloat(inputHeight.value);
  var ftValue = parseFloat(inputFt.value);
  if (selectedHeightUnit == "cm") {
    if (height <= 0 || isNaN(height)) {
      return false;
    } else {
      return true;
    }
  } else {
    if (ftValue <= 0 || isNaN(ftValue)) {
      return false;
    } else {
      return true;
    }
  }
}

function validateWeight() {
  var weight = parseFloat(inputWeight.value);
  if (weight <= 0 || isNaN(weight)) {
    return false;
  } else {
    return true;
  }
}

function handleButtonSelection(container, selectedValue) {
  var buttons = container.querySelectorAll("button");
  var i = 0;
  while (i < buttons.length) {
    buttons[i].classList.remove("selected-button");
    i++;
  }
  var selectedButton = container.querySelector("button[data-value='" + selectedValue + "']");
  selectedButton.classList.add("selected-button");
}

function handleUnitButtonSelection(container, selectedUnit) {
  var buttons = container.querySelectorAll("button");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].classList.remove("selected-unit-button");
    buttons[i].classList.remove("bg-blue-500");
    buttons[i].classList.remove("text-white");
    buttons[i].classList.add("bg-gray-200");
    buttons[i].classList.add("text-gray-800");
  }
  var clickedButton = container.querySelector("button[data-unit='" + selectedUnit + "']");
  clickedButton.classList.remove("bg-gray-200");
  clickedButton.classList.remove("text-gray-800");
  clickedButton.classList.add("bg-blue-500");
  clickedButton.classList.add("text-white");
  clickedButton.classList.add("selected-unit-button");

  if (selectedUnit == "cm") {
    cmInputContainer.classList.remove("hidden");
    ftInputContainer.classList.add("hidden");
    inputFt.value = "";
  } else {
    cmInputContainer.classList.add("hidden");
    ftInputContainer.classList.remove("hidden");
    inputHeight.value = "";
  }
}

function calculate() {
  var heightInCm;
  if (selectedHeightUnit == "ft") {
    heightInCm = convertFtToCm(parseFloat(inputFt.value));
  } else {
    heightInCm = parseFloat(inputHeight.value);
  }

  var weight = parseFloat(inputWeight.value);
  var age = parseFloat(inputAge.value);

  var bmr;
  if (selectedGender == 1) {
    bmr = bmrForMale(heightInCm, weight, age);
  } else {
    bmr = bmrForFemale(heightInCm, weight, age);
  }

  var tdee = calculateTdee(bmr, selectedExerciseLevel);

  var targetCalories;
  if (selectedGoal == 1) {
    targetCalories = tdee - 300;
  } else if (selectedGoal == 3) {
    targetCalories = tdee + 300;
  } else {
    targetCalories = tdee;
  }

  return { tdee: tdee, targetCalories: targetCalories, age: age, height: heightInCm, weight: weight };
}

function bmrForMale(h, w, a) {
  return 13.397 * w + 4.799 * h - 5.677 * a + 88.362;
}

function bmrForFemale(h, w, a) {
  return 9.247 * w + 3.098 * h - 4.33 * a + 447.593;
}

function calculateTdee(bmr, level) {
  if (level == 1) {
    return bmr * 1.5;
  } else if (level == 2) {
    return bmr * 1.75;
  } else {
    return bmr * 2.0;
  }
}

function convertFtToCm(ft) {
  return ft * 30.48;
}

function saveProfile(results) {
  var db = window.firebaseDB;
  var auth = window.firebaseAuth;
  var user = auth.currentUser;

  db.collection("users").doc(user.uid).set({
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
  }, { merge: true });
}

document.addEventListener('click', function (event) {
  var infoButton = document.getElementById('info-button');
  var infoTooltip = document.getElementById('info-tooltip');

  if (infoTooltip.classList.contains('hidden')) {
    return;
  }

  var node = event.target;
  var isClickInsideButton = false;
  while (node != null) {
    if (node === infoButton) {
      isClickInsideButton = true;
      break;
    }
    node = node.parentNode;
  }

  node = event.target;
  var isClickInsideTooltip = false;
  while (node != null) {
    if (node === infoTooltip) {
      isClickInsideTooltip = true;
      break;
    }
    node = node.parentNode;
  }

  if (!isClickInsideButton && !isClickInsideTooltip) {
    infoTooltip.classList.add('hidden');
  }
});

function setupTooltip() {
  var infoButton = document.getElementById('info-button');
  var infoTooltip = document.getElementById('info-tooltip');

  infoButton.addEventListener('click', function (event) {
    if (infoTooltip.classList.contains('hidden')) {
      infoTooltip.classList.remove('hidden');
    } else {
      infoTooltip.classList.add('hidden');
    }
    event.stopPropagation();
  });
}

addEventListener("turbo:frame-load", function () {
  updateVisibleElements();
  setupTooltip();
});
