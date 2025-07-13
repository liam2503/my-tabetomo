document.addEventListener("turbo:frame-load", function () {
  if (typeof firebase === 'undefined') {
    console.error("Firebase has not been loaded.");
    return;
  }

  const mealsList = document.getElementById("mealsList");
  const noMealsMessage = document.getElementById("noMeals");
  const mealTemplate = document.getElementById("meal-template");

  if (!mealTemplate) {
    console.error("The #meal-template element was not found in meal.html.");
    return;
  }

  auth.onAuthStateChanged(function (user) {
    if (!user) return;

    const db = firebase.firestore();
    const mealsCollectionRef = db.collection("users").doc(user.uid).collection("meals");
    const today = new Date();
    const localDateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    mealsCollectionRef.where("date", "==", localDateString).get().then(querySnapshot => {
      mealsList.innerHTML = "";
      if (querySnapshot.empty) {
        noMealsMessage.style.display = "block";
      } else {
        noMealsMessage.style.display = "none";
        querySnapshot.forEach(doc => {
          const meal = { id: doc.id, ...doc.data() };
          const mealItems = meal.items ? meal.items.join(", ") : "No items listed";

          const newListItem = mealTemplate.cloneNode(true);
          newListItem.style.display = "";
          newListItem.setAttribute("data-meal-id", meal.id);

          // Populate the meal name
          newListItem.querySelector('.meal-items-p').textContent = mealItems;
          newListItem.querySelector('.remove-meal-btn').setAttribute("data-meal-id", meal.id);

          // Populate the nutrient list for the meal
          const nutrientListUl = newListItem.querySelector('.nutrient-list-ul');
          nutrientListUl.innerHTML = ""; // Clear any placeholder content
          Object.entries(meal.nutrients).forEach(([name, data]) => {
            const nutrientLi = document.createElement('li');
            nutrientLi.textContent = `${name}: ${data.value.toFixed(2)} ${data.unitName}`;
            nutrientListUl.appendChild(nutrientLi);
          });
          
          mealsList.appendChild(newListItem);
        });
      }
    });

    // Event listener for the remove button
    mealsList.addEventListener("click", function (event) {
      if (event.target.matches('.remove-meal-btn')) {
        const mealId = event.target.getAttribute("data-meal-id");
        
        mealsCollectionRef.doc(mealId).delete().then(() => {
          document.querySelector(`li[data-meal-id="${mealId}"]`).remove();
          if (mealsList.children.length === 0) {
            noMealsMessage.style.display = "block";
          }
        }).catch(error => console.error("Error removing meal: ", error));
      }
    });
  });
});