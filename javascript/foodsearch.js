document.addEventListener('turbo:frame-load', function () {
  var searchInput = document.getElementById('foodSearchInput');
  var searchButton = document.getElementById('searchButton');
  var resultsDiv = document.getElementById('results');
  var currentMealList = document.getElementById('currentMealList');
  var mealTotalsDiv = document.getElementById('mealTotals');
  var foodCache = new Map();
  var mealItemsData = [];

  searchButton.addEventListener('click', searchFood);
  searchInput.addEventListener('keypress', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      searchFood();
    }
  });

  function searchFood() {
    var query = searchInput.value.trim();
    if (query === "") {
      resultsDiv.innerHTML = '<p class="text-red-600 font-bold text-center">Please enter a food to search.</p>';
      return;
    }

    resultsDiv.innerHTML = '<p class="text-gray-600 text-center">Loading...</p>';
    foodCache.clear();

    var apiKey = "uZgIcWOqIXPzqv088K7DATaGeGuG7YYuWfzdFns9";
    var searchUrl = "https://api.nal.usda.gov/fdc/v1/foods/search?api_key=" + apiKey + "&query=" + encodeURIComponent(query);

    fetch(searchUrl).then(function (response) {
      return response.json();
    }).then(function (searchData) {
      if (searchData.foods.length > 0) {
        var html = "";
        var foodItems = searchData.foods.slice(0, 5);

        for (var i = 0; i < foodItems.length; i++) {
          var food = foodItems[i];
          foodCache.set(food.fdcId, food);

          html += '<div class="bg-gray-50 border border-gray-200 p-4 mb-4 rounded-md text-left">';
          html += '<h2 class="mt-0 text-xl font-semibold text-gray-800">' + food.description + '</h2>';

          if (food.brandOwner) {
            html += '<span class="text-sm text-gray-600">' + food.brandOwner + '</span>';
          }

          if (food.ingredients) {
            html += '<p class="text-xs text-gray-500 mt-1"><i>Ingredients: ' + food.ingredients.substring(0, 100) + '...</i></p>';
          }

          var nutrientsToDisplay = ['Protein', 'Total lipid (fat)', 'Carbohydrate, by difference', 'Energy'];
          if (food.foodNutrients.length > 0) {
            html += '<ul class="list-none p-0 mt-3">';
            for (var j = 0; j < food.foodNutrients.length; j++) {
              var nutrient = food.foodNutrients[j];
              if (nutrientsToDisplay.indexOf(nutrient.nutrientName) !== -1) {
                html += '<li class="mb-1 text-sm"><strong class="font-medium">' + nutrient.nutrientName + ':</strong> ' + nutrient.value + (nutrient.unitName || '') + '</li>';
              }
            }
            html += '</ul>';
          }

          html += '<button class="add-to-meal-btn mt-3 px-4 py-2 bg-green-500 text-white rounded-md text-sm" data-fdcid="' + food.fdcId + '">Add to Meal</button>';
          html += '</div>';
        }

        resultsDiv.innerHTML = html;
      } else {
        resultsDiv.innerHTML = '<p class="text-gray-600 text-center">No foods found for your search.</p>';
      }
    }).catch(function (error) {
      console.log("Error:", error);
      resultsDiv.innerHTML = '<p class="text-red-600 font-bold text-center">An error occurred. Please try again later.</p>';
    });
  }

  resultsDiv.addEventListener('click', function (event) {
    if (event.target.classList.contains('add-to-meal-btn')) {
      var fdcId = parseInt(event.target.dataset.fdcid);
      var foodData = foodCache.get(fdcId);
      addToMeal(foodData);
    }
  });

  function addToMeal(food) {
    for (var i = 0; i < mealItemsData.length; i++) {
      if (mealItemsData[i].fdcId === food.fdcId) {
        return;
      }
    }

    // ✅ Add default portion size
    food.portionSize = 100;
    mealItemsData.push(food);

    var noItemsMsg = document.getElementById('noMealItems');
    if (noItemsMsg) {
      noItemsMsg.remove();
    }

    var listItem = document.createElement('li');
    listItem.className = 'bg-blue-50 border border-blue-200 p-3 mb-2 rounded-md flex justify-between items-center text-blue-800';
    listItem.dataset.fdcId = food.fdcId;

    // ✅ Add input field for portion adjustment
    listItem.innerHTML = '<span>' + food.description + ' <span class="text-gray-500 text-xs">(FDC ID: ' + food.fdcId + ')</span></span>' +
      '<input type="number" value="100" min="1" class="portion-input w-16 ml-2 text-sm px-1 py-0.5 border border-gray-300 rounded">' +
      '<button class="remove-from-meal-btn text-red-500 hover:text-red-700 text-sm font-semibold ml-4">Remove</button>';

    currentMealList.appendChild(listItem);
    updateTotalNutrients();
  }

  currentMealList.addEventListener('click', function (event) {
    if (event.target.classList.contains('remove-from-meal-btn')) {
      var listItem = event.target.closest('li');
      var fdcIdToRemove = parseInt(listItem.dataset.fdcId);

      var newList = [];
      for (var i = 0; i < mealItemsData.length; i++) {
        if (mealItemsData[i].fdcId !== fdcIdToRemove) {
          newList.push(mealItemsData[i]);
        }
      }
      mealItemsData = newList;
      listItem.remove();

      if (currentMealList.children.length === 0 && !document.getElementById('noMealItems')) {
        var newNoItemsMessage = document.createElement('li');
        newNoItemsMessage.id = 'noMealItems';
        newNoItemsMessage.className = 'text-gray-500 text-sm';
        newNoItemsMessage.textContent = 'No items added to your meal yet.';
        currentMealList.appendChild(newNoItemsMessage);
      }

      updateTotalNutrients();
    }
  });

  // ✅ Listen for portion input changes
  currentMealList.addEventListener('input', function (event) {
    if (event.target.classList.contains('portion-input')) {
      var listItem = event.target.closest('li');
      var fdcId = parseInt(listItem.dataset.fdcId);
      var newPortion = parseFloat(event.target.value);

      for (var i = 0; i < mealItemsData.length; i++) {
        if (mealItemsData[i].fdcId === fdcId) {
          mealItemsData[i].portionSize = isNaN(newPortion) ? 100 : newPortion;
          break;
        }
      }

      updateTotalNutrients();
    }
  });

  function updateTotalNutrients() {
    var totals = {};
    var essentialNutrients = [
      'Energy', 'Protein', 'Total lipid (fat)', 'Carbohydrate, by difference',
      'Sugars, total including NLEA', 'Fiber, total dietary',
      'Calcium, Ca', 'Iron, Fe', 'Potassium, K', 'Sodium, Na',
      'Vitamin C, total ascorbic acid', 'Vitamin D (D2 + D3)',
      'Vitamin B-6', 'Vitamin B-12', 'Vitamin A, RAE', 'Folate, DFE'
    ];

    for (var i = 0; i < mealItemsData.length; i++) {
      var item = mealItemsData[i];
      var portionFactor = (item.portionSize || 100) / 100; // ✅ Adjust for portion size

      for (var j = 0; j < item.foodNutrients.length; j++) {
        var nutrient = item.foodNutrients[j];
        if (essentialNutrients.indexOf(nutrient.nutrientName) !== -1) {
          if (!totals[nutrient.nutrientName]) {
            totals[nutrient.nutrientName] = {
              value: 0,
              unitName: nutrient.unitName || ''
            };
          }
          totals[nutrient.nutrientName].value += nutrient.value * portionFactor;
        }
      }
    }

    return totals;
  }

  updateTotalNutrients();

  var submitMealButton = document.getElementById('submitMealButton');

  const submit = new Howl({
    src: ['sounds/ding.mp3'],
    volume: 0.5,
  });

  submitMealButton.addEventListener('click', function () {
    const nutrientTotals = updateTotalNutrients();

    resetAllIcons();
    anime({
      targets: "#icon-shell-2",
      scale: [1.3, 1],
      duration: 100,
      easing: "easeOutExpo",
    });
    menustatus = -1;

    if (Object.keys(nutrientTotals).length !== 0) {
      submit.play();

      var auth = window.firebaseAuth;
      var db = window.firebaseDB;
      var user = auth.currentUser;

      var mealItemNames = [];
      for (var i = 0; i < mealItemsData.length; i++) {
        mealItemNames.push(mealItemsData[i].description);
      }

      db.collection("users")
        .doc(user.uid)
        .collection("meals")
        .add({
          nutrients: nutrientTotals,
          items: mealItemNames,
          date: new Date().toISOString().split('T')[0]
        })
        .then(function (docRef) {
          console.log("Meal saved with ID:", docRef.id);
        })
        .catch(function (error) {
          console.error("Error saving meal:", error);
        });
    }
  });
});
