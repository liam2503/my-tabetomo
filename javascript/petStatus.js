async function judgeUser(user, db, totalNutrients, targetNutrients) {
  if (!user || !db || !totalNutrients || !targetNutrients) {
    console.error("judgeUser function called with incomplete arguments.");
    return;
  }

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  const userDocRef = db.collection("users").doc(user.uid);

  const nutrientKeys = [
    "Protein",
    "Total lipid (fat)",
    "Carbohydrate, by difference",
    "Energy",
    "Sugars, total including NLEA",
    "Fiber, total dietary",
  ];

  let score = 0;

  for (const key of nutrientKeys) {
    const targetVal = targetNutrients[key] || 0;
    const actualVal = totalNutrients[key] ? totalNutrients[key].value : 0;
    const truePercent = targetVal > 0 ? (actualVal / targetVal) * 100 : 0;
    const isWithinTarget = truePercent >= 90 && truePercent <= 110;

    if (key === "Energy") {
      score += isWithinTarget ? 5 : -5;
    } else {
      score += isWithinTarget ? 1 : -1;
    }
  }

  const daysStatus = score >= 5 ? 1 : -1;

  await db
    .collection("users")
    .doc(user.uid)
    .collection("days")
    .doc(todayStr)
    .set({
      daysStatus,
      updatedAt: new Date().toISOString()
    }, {
      merge: true
    });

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
    if (doc.data().daysStatus >= 1) {
      healthyCount++;
    }
  });

  const newHealthStatus = healthyCount >= 2 ? "Healthy" : "Unhealthy";

  await userDocRef.set({
    healthStatus: newHealthStatus
  }, {
    merge: true
  });

  return newHealthStatus;
}

window.judgeUser = judgeUser;
