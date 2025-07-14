async function judgeUser() {
  const user = window.firebaseAuth.currentUser;
  const db = window.firebaseDB;

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const localDateString = `${year}-${month}-${day}`;

  const userDoc = await db.collection("users").doc(user.uid).get();
  const userData = userDoc.data();
  const targetCalories = userData.targetCalories;
  const targetNutrients = userData.nutrients || {};

  const mealsSnapshot = await db
    .collection("users")
    .doc(user.uid)
    .collection("meals")
    .where("date", "==", localDateString)
    .get();

  let totalNutrients = {};
  mealsSnapshot.forEach((doc) => {
    const mealNutrients = doc.data().nutrients || {};
    for (const [key, val] of Object.entries(mealNutrients)) {
      if (!totalNutrients[key]) {
        totalNutrients[key] = { value: 0, unitName: val.unitName || "" };
      }
      totalNutrients[key].value += val.value || 0;
    }
  });

  const nutrientKeys = [
    "Protein",
    "Total lipid (fat)",
    "Carbohydrate, by difference",
    "Energy",
    "Sugars, total including NLEA",
    "Fiber, total dietary",
  ];

  let score = 0;

  nutrientKeys.forEach((key) => {
    const targetVal = targetNutrients[key] || 0;
    const actualVal = totalNutrients[key]?.value || 0;
    const diff = Math.abs(actualVal - targetVal);
    const percentDiff = targetVal > 0 ? diff / targetVal : 0;

    if (key === "Energy") {
      score += percentDiff <= 0.1 ? 5 : -5;
    } else {
      score += percentDiff <= 0.1 ? 1 : -1;
    }
  });

  const daysStatus = score >= 5 ? 1 : -1;

  await db
    .collection("users")
    .doc(user.uid)
    .collection("days")
    .doc(localDateString)
    .set(
      {
        daysStatus: daysStatus,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

  const pastDates = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    pastDates.push(`${y}-${m}-${dd}`);
  }

  const daysSnapshot = await db
    .collection("users")
    .doc(user.uid)
    .collection("days")
    .where(firebase.firestore.FieldPath.documentId(), "in", pastDates)
    .get();

  let healthyCount = 0;
  daysSnapshot.forEach((doc) => {
    const data = doc.data();
    if (data.daysStatus >= 1) healthyCount++;
  });

  const newStatus = healthyCount >= 2 ? "healthy" : "unhealthy";

  await db.collection("users").doc(user.uid).set(
    {
      status: newStatus,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

}
