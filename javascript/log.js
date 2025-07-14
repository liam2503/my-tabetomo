document.addEventListener("turbo:frame-load", function () {
  auth.onAuthStateChanged(function (user) {
    if (!user) return;

    const userDocRef = db.collection("users").doc(user.uid);

    // 1. First, get the user's document to find their target calories
    userDocRef.get().then((userDoc) => {
      if (!userDoc.exists) {
        console.error("User document not found!");
        return;
      }

      // Use targetCalories, but fall back to TDEE or a default of 2000
      const userData = userDoc.data();
      const caloriesForRDI = userData.targetCalories || userData.tdee || 2000;
      const rdi = getAdjustedRDI(caloriesForRDI);

      // 2. Now, get today's meals
      const mealsData = userDocRef.collection("meals");
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const localDateString = `${year}-${month}-${day}`;

      mealsData
        .where("date", "==", localDateString)
        .get()
        .then(function (querySnapshot) {
          const summedTotals = {};

          querySnapshot.forEach(function (doc) {
            const nutrients = doc.data().nutrients;
            for (const nutrientName in nutrients) {
              if (Object.hasOwnProperty.call(nutrients, nutrientName)) {
                const nutrientData = nutrients[nutrientName];
                if (!summedTotals[nutrientName]) {
                  summedTotals[nutrientName] = { value: 0, unitName: nutrientData.unitName };
                }
                summedTotals[nutrientName].value += nutrientData.value;
              }
            }
          });

          // 3. Pass both the summed totals and the calculated RDI to the handler
          window.handleNutrientTotals(summedTotals, rdi);
          window.judgeUser(user, db, summedTotals, rdi);
        });
    });
  });

  window.handleNutrientTotals = function (totals, rdi) {
    const container = document.getElementById("progressBars");
    container.innerHTML = "";

    if (Object.keys(totals).length === 0) {
      container.innerHTML = '<p class="text-gray-500 text-sm">No nutrient data for today.</p>';
      return;
    }

    function createPieChart(label, value, unit, recommended) {
      const truePercent = recommended > 0 ? (value / recommended) * 100 : 0;
      const roundedTruePercent = Math.round(truePercent);
      const visualPercent = Math.min(roundedTruePercent, 100);
      const valueText = `${value.toFixed(1)} / ${recommended.toFixed(0)} ${unit}`;

      let colorClass = "progress-low";
      if (truePercent >= 150) colorClass = "progress-extreme";
      else if (truePercent >= 67) colorClass = "progress-high";
      else if (truePercent >= 34) colorClass = "progress-medium";

      const wrapper = document.createElement("div");
      wrapper.style.cssText = "display: inline-block; text-align: center; margin: 0 1rem;";

      const pie = document.createElement("div");
      pie.className = `progress-pie ${colorClass}`;
      pie.setAttribute("data-value", visualPercent.toString());
      pie.setAttribute("data-text-value", roundedTruePercent.toString());

      const labelDiv = document.createElement("div");
      labelDiv.className = "text-xs mt-2 font-bold text-black";
      labelDiv.textContent = label;

      const valueDiv = document.createElement("div");
      valueDiv.className = "text-xs text-gray-600";
      valueDiv.textContent = valueText;

      wrapper.append(pie, labelDiv, valueDiv);
      return wrapper;
    }

    const macros = [
      "Energy",
      "Protein",
      "Total lipid (fat)",
      "Carbohydrate, by difference",
      "Sugars, total including NLEA",
      "Fiber, total dietary",
    ];

    macros.forEach((nutrient) => {
      const data = totals[nutrient] || { value: 0, unitName: nutrient === "Energy" ? "kcal" : "g" };
      container.appendChild(
        createPieChart(nutrient, data.value, data.unitName, rdi[nutrient])
      );
    });
  };

  function getAdjustedRDI(calories) {
    // These calculations are based on common dietary recommendations.
    const rdi = {
      // Energy is the user's direct calorie target.
      Energy: calories,
      // Protein set to 20% of total calories (4 kcal/gram).
      Protein: (calories * 0.20) / 4,
      // Fat set to 25% of total calories (9 kcal/gram).
      "Total lipid (fat)": (calories * 0.25) / 9,
      // Carbs set to 55% of total calories (4 kcal/gram).
      "Carbohydrate, by difference": (calories * 0.55) / 4,
      // Sugars capped at 10% of total calories.
      "Sugars, total including NLEA": (calories * 0.10) / 4,
      // Fiber recommended at 14 grams per 1000 calories.
      "Fiber, total dietary": (calories / 1000) * 14,
    };
    return rdi;
  }
});