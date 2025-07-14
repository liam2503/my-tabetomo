// In a new JavaScript file, basically, can you determine a threshold 
// for the healthy/ Unhealthy amounts of intake for each nutrient 
// (eg. > 90%  ok, >50% warning, etc.) and then write a message your pet 
// will say like “pet_name wants to eat more protein” and like list 3 foods 
// that are high in protein 


let direStraights = false;

// food group lookup table
const foodSuggestions = {
  "Protein": ["meat", "beans", "tofu", "eggs", "dairy"],
  "Carbs": ["bread", "pasta", "rice"],
  "Fruits/Veggies": ["bananas", "apples", "pineapple", "peppers", "onion"],
  "Fats": ["nuts", "olive oil", "avocado"]
};

// Recommended daily intake in grams
const dailyTargets = {
  "Protein": 50,
  "Carbs": 275,
  "Fruits/Veggies": 400, // in grams
  "Fats": 70
};

// pass the food groups with their values into the function
function getCharacterLine(nutrientDict) {
  // get recent nutrient groups
  if (!nutrientDict || Object.keys(nutrientDict).length === 0) {
    return "What are we eating today?";
  }

  // array to keep up with what we might be craving
  const cravings = [];

  for (let group in nutrientDict) {
    const grams = nutrientDict[group];
    const target = dailyTargets[group];

    if (!target) continue; // if something unknown slips in

    const percent = (grams / target) * 100;

    // compute levels for each food group
    if (percent > 90) {
      console.log(`${group}: Above 90 percent! Yay!`);
    } else if (percent > 50) {
      console.log(`${group}: Above 50 percent.`);
      cravings.push(group);
    } else {
      console.log(`${group}: Ru-oh, Raggy...`);
      cravings.push(group);
      direStraights = true;
    }
  }

  if (cravings.length === 0) {
    return "I feel amazing! Woohoo!";
  }

  // Pick up to 2 random cravings and generate food suggestions
  const selected = cravings.slice(0, 2);
  const foodList = selected.map(group => {
    const foods = foodSuggestions[group];
    if (!foods || foods.length === 0) return group;
    return foods[Math.floor(Math.random() * foods.length)];
  });

  if (foodList.length === 1) {
    if (direStraights) {
        return `Please help me, I need ${foodList[0]}!`;
    } else {
        return `I'm craving ${foodList[0]}!`;
    }
  } else {
    if (direStraights) {
        return `Please help me, I need ${foodList[0]} and ${foodList[1]}!`
    } else {
        return `I'm craving ${foodList[0]} and ${foodList[1]}!`;
    }
  }
}

// Example test
const today = {
  "Protein": 35,       // 70%
  "Carbs": 300,        // 109%
  "Fruits/Veggies": 100, // 25%
  "Fats": 30           // ~43%
};

console.log(getCharacterLine(today));