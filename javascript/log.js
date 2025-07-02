
document.addEventListener('turbo:frame-load', function () {
auth.onAuthStateChanged(function(user) {
    if (user) {
    var mealsRef = db.collection("users").doc(user.uid).collection("meals");
    mealsRef.orderBy("date", "desc").limit(1).get().then(function(querySnapshot) {
        if (querySnapshot.empty) {
        window.handleNutrientTotals({});
        } else {
        var latestMealDoc = querySnapshot.docs[0];
        var latestMealData = latestMealDoc.data();
        window.handleNutrientTotals(latestMealData.nutrients);
        }
    });
    } else {
    window.handleNutrientTotals({});
    }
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
container.innerHTML = ''; // Clear old data

if (Object.keys(totals).length === 0) {
    container.innerHTML = '<p class="text-gray-500 text-sm">No foods added to the meal. No nutrient data available.</p>';
    return;
}

for (var nutrient in totals) {
    var value = totals[nutrient].value;
    var unit = totals[nutrient].unitName;
    var recommended = rdi[nutrient];

    if (!recommended) continue; // Skip nutrients without RDI

    var percent = (value / recommended) * 100;
    if (percent > 100) percent = 100;

    var bar = document.createElement('div');
    bar.className = 'mb-4';

    bar.innerHTML = `
    <div class="text-sm font-medium text-gray-700 mb-1">${nutrient.split(',')[0]}: ${value.toFixed(1)} ${unit} / ${recommended} ${unit}</div>
    <div class="w-full bg-gray-200 rounded-full h-4">
        <div class="bg-blue-500 h-4 rounded-full" style="width: ${percent}%;"></div>
    </div>
    `;

    container.appendChild(bar);
}
}
})