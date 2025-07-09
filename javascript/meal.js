document.addEventListener("turbo:frame-load", function () {
  // Assuming 'db' and 'user' are globally available from your Firebase initialization
  // For example: const db = firebase.firestore(); const auth = firebase.auth();
  // const user = auth.currentUser;

  let currentDate = new Date(); // Initialize with today's date

  const mealsList = document.getElementById("mealsList");
  const noMealsMessage = document.getElementById("noMeals");
  const displayDateElement = document.getElementById("displayDate");
  const currentDateDisplay = document.getElementById("currentDate");
  const prevDayButton = document.getElementById("prevDayButton");
  const nextDayButton = document.getElementById("nextDayButton");

  function formatDate(date) {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return date.toLocaleDateString(undefined, options);
  }

  function updateDisplayDate() {
    displayDateElement.textContent = formatDate(currentDate);
    currentDateDisplay.textContent = formatDate(currentDate);
  }

  async function fetchAndDisplayMealsForDate(date) {
    if (!db || !user || !user.uid) {
      console.error("Firestore DB or user not available.");
      mealsList.innerHTML =
        '<li class="text-red-500 text-sm">Error: User not logged in or Firestore not initialized.</li>';
      return;
    }

    mealsList.innerHTML =
      '<li class="text-gray-600 text-sm">Loading meals...</li>';
    noMealsMessage.style.display = "none"; // Hide "No meals" message while loading

    const dateString = date.toISOString().split("T")[0]; // YYYY-MM-DD

    try {
      const mealsRef = db.collection("users").doc(user.uid).collection("meals");
      const q = mealsRef
        .where("date", "==", dateString)
        .orderBy("timestamp", "asc"); // Assuming you store a timestamp

      const querySnapshot = await q.get();

      if (querySnapshot.empty) {
        mealsList.innerHTML = ""; // Clear existing list items
        noMealsMessage.style.display = "block"; // Show "No meals" message
        return;
      }

      mealsList.innerHTML = ""; // Clear existing list items
      querySnapshot.forEach((doc) => {
        const mealData = doc.data();
        const mealItems = mealData.items
          ? mealData.items.join(", ")
          : "No items listed";
        const mealTime = mealData.timestamp
          ? new Date(mealData.timestamp.toDate()).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "N/A";

        const listItem = document.createElement("li");
        listItem.className =
          "bg-blue-50 border border-blue-200 p-3 mb-2 rounded-md text-blue-800 text-left";
        listItem.innerHTML = `
              <p class="font-semibold text-base">${mealItems}</p>
              <p class="text-xs text-gray-600">Time: ${mealTime}</p>
              <div class="mt-2 text-sm">
                  <p><strong>Nutrients:</strong></p>
                  <ul class="list-disc list-inside ml-4">
                      ${Object.entries(mealData.nutrients)
                        .map(
                          ([name, data]) =>
                            `<li>${name}: ${data.value.toFixed(2)} ${
                              data.unitName
                            }</li>`
                        )
                        .join("")}
                  </ul>
              </div>
          `;
        mealsList.appendChild(listItem);
      });
    } catch (error) {
      console.error("Error fetching meals: ", error);
      mealsList.innerHTML =
        '<li class="text-red-500 text-sm">Error loading meals. Please try again.</li>';
    }
  }

  // Event Listeners for day navigation
  prevDayButton.addEventListener("click", function () {
    currentDate.setDate(currentDate.getDate() - 1);
    updateDisplayDate();
    fetchAndDisplayMealsForDate(currentDate);
  });

  nextDayButton.addEventListener("click", function () {
    currentDate.setDate(currentDate.getDate() + 1);
    updateDisplayDate();
    fetchAndDisplayMealsForDate(currentDate);
  });

  // Initial load
  updateDisplayDate();
  fetchAndDisplayMealsForDate(currentDate);
});
