document.addEventListener("turbo:frame-load", function () {
  const apiKey = "uZgIcWOqIXPzqv088K7DATaGeGuG7YYuWfzdFns9";
  const searchInput = document.getElementById("foodSearchInput");
  const searchButton = document.getElementById("searchButton");
  const resultsDiv = document.getElementById("results");
  const currentMealList = document.getElementById("currentMealList");
  const mealTotalsDiv = document.getElementById("mealTotals");
  const submitMealButton = document.getElementById("submitMealButton");
  const foodCache = new Map();
  let mealItemsData = [];
  const submitSound = new Howl({
    src: ["sounds/ding.mp3"],
    volume: 0.5,
  });

  const searchFood = () => {
    const query = searchInput.value.trim();
    if (query === "") {
      resultsDiv.innerHTML =
        '<p class="text-red-600 font-bold text-center">Please enter a food to search.</p>';
      return;
    }
    resultsDiv.innerHTML =
      '<p class="text-gray-600 text-center">Loading...</p>';
    foodCache.clear();
    const searchUrl = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${apiKey}&query=${encodeURIComponent(
      query
    )}`;
    fetch(searchUrl)
      .then((response) => response.json())
      .then(async (searchData) => {
        if (searchData.foods && searchData.foods.length > 0) {
          const foodItems = searchData.foods.slice(0, 5);
          const detailPromises = foodItems.map((food) =>
            fetch(
              `https://api.nal.usda.gov/fdc/v1/food/${food.fdcId}?api_key=${apiKey}`
            ).then((res) => res.json())
          );
          const fullFoodDataArray = await Promise.all(detailPromises);
          let html = "";
          fullFoodDataArray.forEach((fullFoodData) => {
            foodCache.set(fullFoodData.fdcId, fullFoodData);
            let portionOptionsHtml = "";
            if (fullFoodData.foodPortions?.length > 0) {
              fullFoodData.foodPortions.slice(0, 5).forEach((portion, idx) => {
                if (portion.gramWeight) {
                  let unitName = portion.measureUnit?.name || "";
                  if (unitName.toLowerCase() === "undetermined") {
                    unitName =
                      portion.portionDescription?.toLowerCase() ||
                      portion.modifier?.toLowerCase() ||
                      "";
                  }
                  const cleanUnitName = unitName.replace(/^"+|"+$/g, "").trim();
                  const label = `${portion.amount || 1} ${cleanUnitName} (${
                    portion.gramWeight
                  } g)`;
                  portionOptionsHtml += `<option value="${
                    portion.gramWeight
                  }" ${idx === 0 ? "selected" : ""}>${label}</option>`;
                }
              });
            } else if (
              fullFoodData.servingSize &&
              fullFoodData.servingSizeUnit
            ) {
              const label = `${
                fullFoodData.servingSize
              } ${fullFoodData.servingSizeUnit.toLowerCase()}`;
              portionOptionsHtml += `<option value="${
                fullFoodData.servingSize * 1
              }">${label}</option>`;
            } else {
              portionOptionsHtml += `<option value="100">100 g (default)</option>`;
            }
            let nutrientsHtml = "";
            const nutrientsToDisplay = [
              "Protein",
              "Total lipid (fat)",
              "Carbohydrate, by difference",
              "Energy",
            ];
            if (fullFoodData.foodNutrients?.length > 0) {
              nutrientsHtml += '<ul class="list-none p-0 mt-3">';
              fullFoodData.foodNutrients.forEach((nutrient) => {
                if (
                  nutrient.nutrient &&
                  nutrientsToDisplay.includes(nutrient.nutrient.name)
                ) {
                  nutrientsHtml += `<li class="mb-1 text-sm"><strong>${
                    nutrient.nutrient.name
                  }:</strong> ${nutrient.amount || 0}${
                    nutrient.nutrient.unitName || ""
                  }</li>`;
                }
              });
              nutrientsHtml += "</ul>";
            }
            html += `
              <div class="bg-gray-50 border border-gray-200 p-4 mb-4 rounded-md text-left">
                <h2 class="mt-0 text-xl font-semibold text-gray-800">
                  ${fullFoodData.description}
                  ${
                    fullFoodData.brandOwner
                      ? ` - ${fullFoodData.brandOwner}`
                      : ""
                  }
                  ${fullFoodData.dataType ? ` (${fullFoodData.dataType})` : ""}
                </h2>
                ${nutrientsHtml}
                <p class="mt-2 text-sm text-gray-700 font-semibold">Select Portion Size:</p>
                <select class="portion-select border border-gray-300 rounded p-1 text-sm w-full max-w-xs mt-1" data-fdcid="${
                  fullFoodData.fdcId
                }">
                  ${portionOptionsHtml}
                </select>
                <button class="add-to-meal-btn mt-3 px-4 py-2 bg-green-500 text-white rounded-md text-sm" data-fdcid="${
                  fullFoodData.fdcId
                }">Add to Meal</button>
              </div>`;
          });
          resultsDiv.innerHTML = html;
        } else {
          resultsDiv.innerHTML =
            '<p class="text-gray-600 text-center">No foods found for your search.</p>';
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        resultsDiv.innerHTML =
          '<p class="text-red-600 font-bold text-center">An error occurred. Please try again later.</p>';
      });
  };

  const addToMeal = (food) => {
    if (mealItemsData.some((item) => item.fdcId === food.fdcId)) {
      return;
    }
    food.portionSize = food.portionSize || 100;
    mealItemsData.push(food);
    const noItemsMsg = document.getElementById("noMealItems");
    if (noItemsMsg) {
      noItemsMsg.remove();
    }
    const listItem = document.createElement("li");
    listItem.className =
      "bg-blue-50 border border-blue-200 p-3 mb-2 rounded-md flex justify-between items-center text-blue-800";
    listItem.dataset.fdcId = food.fdcId;
    listItem.innerHTML = `
      <span>${food.description}</span>
      <button class="remove-from-meal-btn text-red-500 hover:text-red-700 text-sm font-semibold ml-4">Remove</button>
    `;
    currentMealList.appendChild(listItem);
    updateTotalNutrients();
  };

  const updateTotalNutrients = () => {
    const totals = {};
    const essentialNutrients = [
      "Energy",
      "Protein",
      "Total lipid (fat)",
      "Carbohydrate, by difference",
      "Sugars, total including NLEA",
      "Fiber, total dietary",
      "Calcium, Ca",
      "Iron, Fe",
      "Potassium, K",
      "Sodium, Na",
      "Vitamin C, total ascorbic acid",
      "Vitamin D (D2 + D3)",
      "Vitamin B-6",
      "Vitamin B-12",
      "Vitamin A, RAE",
      "Folate, DFE",
    ];

    mealItemsData.forEach((item) => {
      const portionFactor = (item.portionSize || 100) / 100;
      if (item.foodNutrients) {
        // Loop through each nutrient object from the detailed food data
        item.foodNutrients.forEach((nutrientData) => {
          // Check if the new, nested structure exists
          if (
            nutrientData &&
            nutrientData.nutrient &&
            nutrientData.nutrient.name
          ) {
            const nutrientName = nutrientData.nutrient.name;

            if (essentialNutrients.includes(nutrientName)) {
              if (!totals[nutrientName]) {
                totals[nutrientName] = {
                  value: 0,
                  // Correctly access the nested unitName
                  unitName: nutrientData.nutrient.unitName || "",
                };
              }
              // Correctly access the 'amount' property and apply the portion factor
              totals[nutrientName].value +=
                (nutrientData.amount || 0) * portionFactor;
            }
          }
        });
      }
    });

    // This part of the function, which updates the display, is already correct.
    let totalsHtml =
      '<h3 class="text-xl font-semibold mb-3 text-gray-800">Total Nutrients</h3>';
    if (Object.keys(totals).length > 0) {
      totalsHtml += '<ul class="space-y-1 text-gray-700">';
      for (const nutrientName in totals) {
        totalsHtml += `<li class="flex justify-between"><strong>${nutrientName}:</strong> <span>${totals[
          nutrientName
        ].value.toFixed(2)} ${totals[nutrientName].unitName}</span></li>`;
      }
      totalsHtml += "</ul>";
    } else {
      totalsHtml += '<p class="text-gray-500">Your meal is empty.</p>';
    }
    mealTotalsDiv.innerHTML = totalsHtml;

    // This return is crucial for the submit button's logic
    return totals;
  };

  searchButton.addEventListener("click", searchFood);

  searchInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchFood();
    }
  });

  resultsDiv.addEventListener("click", (event) => {
    if (event.target.classList.contains("add-to-meal-btn")) {
      const fdcId = parseInt(event.target.dataset.fdcid, 10);
      const foodData = foodCache.get(fdcId);
      const container = event.target.closest("div");
      const portionSelect = container.querySelector(".portion-select");
      foodData.portionSize = parseFloat(portionSelect.value) || 100;
      addToMeal(foodData);
    }
  });

  currentMealList.addEventListener("click", (event) => {
    if (event.target.classList.contains("remove-from-meal-btn")) {
      const listItem = event.target.closest("li");
      const fdcIdToRemove = parseInt(listItem.dataset.fdcId, 10);
      mealItemsData = mealItemsData.filter(
        (item) => item.fdcId !== fdcIdToRemove
      );
      listItem.remove();
      if (currentMealList.children.length === 0) {
        const newNoItemsMessage = document.createElement("li");
        newNoItemsMessage.id = "noMealItems";
        newNoItemsMessage.className = "text-gray-500 text-sm";
        newNoItemsMessage.textContent = "No items added to your meal yet.";
        currentMealList.appendChild(newNoItemsMessage);
      }
      updateTotalNutrients();
    }
  });

  submitMealButton.addEventListener("click", () => {
    const nutrientTotals = updateTotalNutrients();
    if (Object.keys(nutrientTotals).length > 0) {
      submitSound.play();
      anime({
        targets: "#icon-shell-2",
        scale: [1.3, 1],
        duration: 100,
        easing: "easeOutExpo",
      });
      const auth = window.firebaseAuth;
      const db = window.firebaseDB;
      const user = auth ? auth.currentUser : null;
      if (user) {
        const mealItemNames = mealItemsData.map((item) => item.description);
        db.collection("users")
          .doc(user.uid)
          .collection("meals")
          .add({
            nutrients: nutrientTotals,
            items: mealItemNames,
            date: new Date().toISOString().split("T")[0],
          })
          .then((docRef) => {
            console.log("Meal saved with ID:", docRef.id);
          })
          .catch((error) => {
            console.error("Error saving meal:", error);
          });
      } else {
        console.error("User not authenticated. Cannot save meal.");
      }
    }
  });

  updateTotalNutrients();
});
