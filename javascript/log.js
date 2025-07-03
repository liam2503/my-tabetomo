document.addEventListener('turbo:frame-load', function () {
  auth.onAuthStateChanged(function(user) {
    if (!user) return;

    var mealsRef = db.collection("users").doc(user.uid).collection("meals");

    // Get all meals for today and sum nutrients
    const todayStr = new Date().toISOString().split('T')[0];

    mealsRef
      .where('date', '==', todayStr)
      .get()
      .then(function(querySnapshot) {
        if (querySnapshot.empty) {
          window.handleNutrientTotals({});
        } else {
          // Sum all nutrient values across today's meals
          let summedTotals = {};

          querySnapshot.forEach(doc => {
            const nutrients = doc.data().nutrients || {};
            for (const nutrient in nutrients) {
              if (!summedTotals[nutrient]) {
                summedTotals[nutrient] = {
                  value: 0,
                  unitName: nutrients[nutrient].unitName || ''
                };
              }
              summedTotals[nutrient].value += nutrients[nutrient].value || 0;
            }
          });

          window.handleNutrientTotals(summedTotals);
        }
      });
  });

  window.handleNutrientTotals = function(totals) {
    const rdi = {
      'Energy': 2000, // kcal
      'Protein': 50, // g
      'Total lipid (fat)': 70, // g
      'Carbohydrate, by difference': 275, // g
      'Sugars, total including NLEA': 50, // g (WHO max)
      'Fiber, total dietary': 28, // g
      'Calcium, Ca': 1300, // mg
      'Iron, Fe': 18, // mg
      'Potassium, K': 4700, // mg
      'Sodium, Na': 2300, // mg
      'Magnesium, Mg': 420, // mg
      'Zinc, Zn': 11, // mg
      'Vitamin C, total ascorbic acid': 90, // mg
      'Vitamin D (D2 + D3)': 20, // µg
      'Vitamin B-6': 1.7, // mg
      'Vitamin B-12': 2.4, // µg
      'Vitamin A, RAE': 900, // µg
      'Vitamin E (alpha-tocopherol)': 15, // mg
      'Vitamin K (phylloquinone)': 120, // µg
      'Folate, DFE': 400 // µg
    };

    const container = document.getElementById('progressBars');
    container.innerHTML = ''; // Clear previous content

    if (Object.keys(totals).length === 0) {
      container.innerHTML = '<p class="text-gray-500 text-sm">No foods added to the meal. No nutrient data available.</p>';
      return;
    }

    const barColors = {
      macro: '#3b82f6',      // blue-500
      vitamin: '#8b5cf6',    // purple-500
      mineral: '#facc15'     // yellow-400
    };

    // Helper to create vertical bars
    function createVerticalBar(label, valueText, percent, fillColor) {
      const barContainer = document.createElement('div');
      barContainer.className = 'inline-block mx-2 text-center';
      barContainer.style.width = '40px';
      barContainer.style.height = '150px';

      // Label above bar
      const labelDiv = document.createElement('div');
      labelDiv.className = 'text-xs font-medium mb-1';
      labelDiv.textContent = label;
      barContainer.appendChild(labelDiv);

      // Bar background
      const barBackground = document.createElement('div');
      barBackground.style.width = '100%';
      barBackground.style.height = '120px';
      barBackground.style.backgroundColor = '#e5e7eb'; // tailwind gray-200
      barBackground.style.borderRadius = '6px';
      barBackground.style.position = 'relative';
      barBackground.style.display = 'flex';
      barBackground.style.alignItems = 'flex-end'; // fill from bottom
      barContainer.appendChild(barBackground);

      // Bar fill (height based on percent)
      const barFill = document.createElement('div');
      barFill.style.width = '100%';
      barFill.style.height = `${percent}%`;
      barFill.style.backgroundColor = fillColor;
      barFill.style.borderRadius = '6px 6px 0 0';
      barBackground.appendChild(barFill);

      // Value below bar
      const valueDiv = document.createElement('div');
      valueDiv.className = 'text-xs mt-1 text-gray-700';
      valueDiv.textContent = valueText;
      barContainer.appendChild(valueDiv);

      return barContainer;
    }

    // Macronutrients vertical bars
    const macros = [
      'Energy', 
      'Protein', 
      'Total lipid (fat)', 
      'Carbohydrate, by difference', 
      'Sugars, total including NLEA', 
      'Fiber, total dietary'
    ];

    macros.forEach(nutrient => {
      const data = totals[nutrient];
      const recommended = rdi[nutrient];
      if (!data) {
        container.appendChild(createVerticalBar(nutrient, 'No data', 0, barColors.macro));
      } else {
        const value = data.value;
        const unit = data.unitName || '';
        let percent = Math.min((value / recommended) * 100, 100);
        const valueText = `${value.toFixed(1)} ${unit} / ${recommended} ${unit}`;
        container.appendChild(createVerticalBar(nutrient, valueText, percent, barColors.macro));
      }
    });

    // Vitamins combined vertical bar
    const vitamins = [
      'Vitamin C, total ascorbic acid',
      'Vitamin D (D2 + D3)',
      'Vitamin B-6',
      'Vitamin B-12',
      'Vitamin A, RAE',
      'Vitamin E (alpha-tocopherol)',
      'Vitamin K (phylloquinone)',
      'Folate, DFE'
    ];
    const vitaminPercents = vitamins.map(v => totals[v]?.value / rdi[v]).filter(p => p !== undefined);
    if (vitaminPercents.length === 0) {
      container.appendChild(createVerticalBar('Vitamins', 'No data', 0, barColors.vitamin));
    } else {
      const avg = Math.min((vitaminPercents.reduce((a, b) => a + b, 0) / vitaminPercents.length) * 100, 100);
      container.appendChild(createVerticalBar('Vitamins', `Avg. ${avg.toFixed(0)}% daily`, avg, barColors.vitamin));
    }

    // Minerals combined vertical bar
    const minerals = [
      'Calcium, Ca',
      'Iron, Fe',
      'Potassium, K',
      'Sodium, Na',
      'Magnesium, Mg',
      'Zinc, Zn'
    ];
    const mineralPercents = minerals.map(m => totals[m]?.value / rdi[m]).filter(p => p !== undefined);
    if (mineralPercents.length === 0) {
      container.appendChild(createVerticalBar('Minerals', 'No data', 0, barColors.mineral));
    } else {
      const avg = Math.min((mineralPercents.reduce((a, b) => a + b, 0) / mineralPercents.length) * 100, 100);
      container.appendChild(createVerticalBar('Minerals', `Avg. ${avg.toFixed(0)}% daily`, avg, barColors.mineral));
    }
  };
});
