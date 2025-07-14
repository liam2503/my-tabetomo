async function judgeUser() {
  const user = window.firebaseAuth.currentUser;
  if (!user) {
    console.warn("No logged-in user.");
    return;
  }
  const db = window.firebaseDB;

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  const userDocRef = db.collection("users").doc(user.uid);
  const userDoc = await userDocRef.get();
  const userData = userDoc.exists ? userDoc.data() : {};

  const lastLoginDate = userData.lastLoginDate || null;
  let consecutiveDays;
  if (userData.consecutiveDays !== undefined) {
    consecutiveDays = userData.consecutiveDays;
  } else {
    consecutiveDays = 0;
  }

  if (lastLoginDate !== todayStr) {
    consecutiveDays += 1;
    await userDocRef.set(
      {
        consecutiveDays: consecutiveDays,
        lastLoginDate: todayStr,
      },
      { merge: true }
    );
  }

  if (consecutiveDays >= 3) {
    const targetNutrients = userData.nutrients || {};
    const targetCalories = userData.targetCalories;

    const mealsSnapshot = await db
      .collection("users")
      .doc(user.uid)
      .collection("meals")
      .where("date", "==", todayStr)
      .get();

    let totalNutrients = {};
    for (const doc of mealsSnapshot.docs) {
      const mealNutrients = doc.data().nutrients || {};
      for (const [key, val] of Object.entries(mealNutrients)) {
        if (!totalNutrients[key]) {
          totalNutrients[key] = { value: 0, unitName: val.unitName || "" };
        }
        totalNutrients[key].value += val.value;
      }
    }

    const nutrientKeys = [
      "Protein",
      "Total lipid (fat)",
      "Carbohydrate, by difference",
      "Energy",
      "Sugars, total including NLEA",
      "Fiber, total dietary",
    ];

    let score = 0;

    for (let i = 0; i < nutrientKeys.length; i++) {
      const key = nutrientKeys[i];
      let targetVal;
      if (targetNutrients[key] !== undefined) {
        targetVal = targetNutrients[key];
      } else {
        targetVal = 0;
      }
      let actualVal;
      if (totalNutrients[key] && totalNutrients[key].value !== undefined) {
        actualVal = totalNutrients[key].value;
      } else {
        actualVal = 0;
      }

      const diff = Math.abs(actualVal - targetVal);
      let percentDiff = 0;
      if (targetVal > 0) {
        percentDiff = diff / targetVal;
      }

      if (key === "Energy") {
        if (percentDiff <= 0.1) {
          score += 5;
        } else {
          score -= 5;
        }
      } else {
        if (percentDiff <= 0.1) {
          score += 1;
        } else {
          score -= 1;
        }
      }
    }

    let daysStatus;
    if (score >= 5) {
      daysStatus = 1;
    } else {
      daysStatus = -1;
    }

    await db
      .collection("users")
      .doc(user.uid)
      .collection("days")
      .doc(todayStr)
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
      if (data.daysStatus >= 1) {
        healthyCount++;
      }
    });

    let newStatus;
    if (healthyCount >= 2) {
      newStatus = "healthy";
    } else {
      newStatus = "unhealthy";
    }

    await userDocRef.set(
      {
        status: newStatus,
        consecutiveDays: 0,
      },
      { merge: true }
    );
  }
}
