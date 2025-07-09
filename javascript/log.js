document.addEventListener('turbo:frame-load', function () {
  auth.onAuthStateChanged(function (user) {
    var mealsData = db.collection("users").doc(user.uid).collection("meals");
    var todayDate = new Date().toISOString().split('T')[0];

    mealsData.where('date', '==', todayDate).get().then(function (querySnapshot) {
      var summedTotals = {};

      if (querySnapshot.empty) {
        window.handleNutrientTotals({});
      } else {
        querySnapshot.forEach(function (doc) {
          var nutrients = doc.data().nutrients;
          var keys = Object.keys(nutrients);
          for (var i = 0; i < keys.length; i++) {
            var nutrient = keys[i];
            var value = nutrients[nutrient].value || 0;
            var unitName = nutrients[nutrient].unitName || '';
            if (!summedTotals[nutrient]) {
              summedTotals[nutrient] = { value: 0, unitName: unitName };
            }
            summedTotals[nutrient].value += value;
          }
        });
        window.handleNutrientTotals(summedTotals);
      }
    });
  });

  window.handleNutrientTotals = function (totals) {
    var rdi = getAdjustedRDI();

    var container = document.getElementById('progressBars');
    container.innerHTML = '';

    var nutrientKeys = Object.keys(totals);
    if (nutrientKeys.length === 0) {
      container.innerHTML = '<p class="text-gray-500 text-sm">No foods added. No nutrient data.</p>';
      return;
    }

    function createPieChart(label, value, unit, recommended) {
      var truePercent = 0;
      if (recommended > 0) {
        truePercent = (value / recommended) * 100;
      }

      var roundedTruePercent = Math.round(truePercent);

      var visualPercent = 0;
      if (roundedTruePercent < 100) {
        visualPercent = roundedTruePercent;
      } else {
        visualPercent = 100;
      }

      var valueText = value.toFixed(1) + ' ' + unit + ' / ' + recommended + ' ' + unit;

      var colorClass = '';
      if (truePercent >= 150) {
        colorClass = 'progress-extreme';
      } else if (truePercent >= 67) {
        colorClass = 'progress-high';
      } else if (truePercent >= 34) {
        colorClass = 'progress-medium';
      } else {
        colorClass = 'progress-low';
      }

      var wrapper = document.createElement('div');
      wrapper.style.display = 'inline-block';
      wrapper.style.textAlign = 'center';
      wrapper.style.margin = '0 1rem';

      var pie = document.createElement('div');
      pie.className = 'progress-pie ' + colorClass;
      pie.setAttribute('data-value', visualPercent.toString());
      pie.setAttribute('data-text-value', roundedTruePercent.toString());

      var labelDiv = document.createElement('div');
      labelDiv.className = 'text-xs mt-2 font-bold text-black';
      labelDiv.textContent = label;

      var valueDiv = document.createElement('div');
      valueDiv.className = 'text-xs text-gray-600';
      valueDiv.textContent = valueText;

      wrapper.appendChild(pie);
      wrapper.appendChild(labelDiv);
      wrapper.appendChild(valueDiv);

      return wrapper;
    }

    var macros = [
      'Energy',
      'Protein',
      'Total lipid (fat)',
      'Carbohydrate, by difference',
      'Sugars, total including NLEA',
      'Fiber, total dietary'
    ];

    for (var i = 0; i < macros.length; i++) {
      var nutrient = macros[i];
      var data = totals[nutrient];
      var recommended = rdi[nutrient];

      var val = 0;
      var unit = '';
      if (data) {
        val = data.value;
        unit = data.unitName;
      }
      container.appendChild(createPieChart(nutrient, val, unit, recommended));
    }

    var vitamins = [
      'Vitamin C, total ascorbic acid',
      'Vitamin D (D2 + D3)',
      'Vitamin B-6',
      'Vitamin B-12',
      'Vitamin A, RAE',
      'Vitamin E (alpha-tocopherol)',
      'Vitamin K (phylloquinone)',
      'Folate, DFE'
    ];

    var vitaminSum = 0;
    var vitaminCount = 0;
    for (var i = 0; i < vitamins.length; i++) {
      var vit = vitamins[i];
      if (totals[vit]) {
        vitaminSum += totals[vit].value / rdi[vit];
        vitaminCount++;
      }
    }

    var vitaminAvg = 0;
    if (vitaminCount > 0) {
      vitaminAvg = vitaminSum / vitaminCount;
    }
    container.appendChild(createPieChart('Vitamins', vitaminAvg * 100, '%', 100));

    var minerals = [
      'Calcium, Ca',
      'Iron, Fe',
      'Potassium, K',
      'Sodium, Na',
      'Magnesium, Mg',
      'Zinc, Zn'
    ];

    var mineralSum = 0;
    var mineralCount = 0;
    for (var i = 0; i < minerals.length; i++) {
      var min = minerals[i];
      if (totals[min]) {
        mineralSum += totals[min].value / rdi[min];
        mineralCount++;
      }
    }

    var mineralAvg = 0;
    if (mineralCount > 0) {
      mineralAvg = mineralSum / mineralCount;
    }
    container.appendChild(createPieChart('Minerals', mineralAvg * 100, '%', 100));
  };

  function getAdjustedRDI() {
    var rdi = {
      'Energy': 2000,
      'Protein': 50,
      'Total lipid (fat)': 70,
      'Carbohydrate, by difference': 275,
      'Sugars, total including NLEA': 50,
      'Fiber, total dietary': 28,
      'Calcium, Ca': 1300,
      'Iron, Fe': 18,
      'Potassium, K': 4700,
      'Sodium, Na': 2300,
      'Magnesium, Mg': 420,
      'Zinc, Zn': 11,
      'Vitamin C, total ascorbic acid': 90,
      'Vitamin D (D2 + D3)': 20,
      'Vitamin B-6': 1.7,
      'Vitamin B-12': 2.4,
      'Vitamin A, RAE': 900,
      'Vitamin E (alpha-tocopherol)': 15,
      'Vitamin K (phylloquinone)': 120,
      'Folate, DFE': 400
    };

    var age = parseFloat(localStorage.getItem("age")) || 30;
    var gender = parseInt(localStorage.getItem("gender")) || 1;
    var weight = parseFloat(localStorage.getItem("weight")) || 70;
    var tdee = parseInt(localStorage.getItem("calculatedTdee")) || 2000;

    if (tdee > 0) {
      rdi['Energy'] = tdee;
    }

    rdi['Protein'] = weight * 0.8;

    if (age > 50) {
      rdi['Calcium, Ca'] = 1200;
    }

    if (gender === 1) {
      rdi['Iron, Fe'] = 8;
    } else {
      rdi['Iron, Fe'] = 18;
    }

    if (age > 70) {
      rdi['Vitamin D (D2 + D3)'] = 25;
    }

    return rdi;
  }
});
