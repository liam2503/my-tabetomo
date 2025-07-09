document.addEventListener('turbo:frame-load', function () {
  auth.onAuthStateChanged(function (user) {
    var mealsData = db.collection("users").doc(user.uid).collection("meals");
    var todayDate = new Date().toISOString().split('T')[0];

    mealsData.where('date', '==', todayDate).get().then(function (querySnapshot) {
      var summedTotals = {};

      querySnapshot.forEach(function (doc) {
        var nutrients = doc.data().nutrients;
        var keys = Object.keys(nutrients);
        for (var i = 0; i < keys.length; i++) {
          var nutrient = keys[i];
          var value = nutrients[nutrient].value;
          var unitName = nutrients[nutrient].unitName;
          if (!summedTotals[nutrient]) {
            summedTotals[nutrient] = { value: 0, unitName: unitName };
          }
          summedTotals[nutrient].value += value;
        }
      });

      window.handleNutrientTotals(summedTotals);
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
      var truePercent = (value / recommended) * 100;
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
      var val = 0;
      var unit = '';
      if (data) {
        val = data.value;
        unit = data.unitName;
      }
      container.appendChild(createPieChart(nutrient, val, unit, rdi[nutrient]));
    }
  };

  function getAdjustedRDI() {
    var rdi = {
      'Energy': 2000,
      'Protein': 50,
      'Total lipid (fat)': 70,
      'Carbohydrate, by difference': 275,
      'Sugars, total including NLEA': 50,
      'Fiber, total dietary': 28
    };

    var age = parseFloat(localStorage.getItem("age"));
    var gender = parseInt(localStorage.getItem("gender"));
    var weight = parseFloat(localStorage.getItem("weight"));
    var tdee = parseInt(localStorage.getItem("calculatedTdee"));

    rdi['Energy'] = tdee;
    rdi['Protein'] = weight * 0.8;

    return rdi;
  }
});
