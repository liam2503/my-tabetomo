async function judgeUser() {
  const user = window.firebaseAuth.currentUser;
  const db = window.firebaseDB;

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  const userDocRef = db.collection("users").doc(user.uid);
  const userDoc = await userDocRef.get();
  const userData = userDoc.data();

  const lastLoginDate = userData.lastLoginDate;
  let consecutiveDays = userData.consecutiveDays || 0;

  if (lastLoginDate !== todayStr) {
    consecutiveDays += 1;
    await userDocRef.set( 
      {
        consecutiveDays,
        lastLoginDate: todayStr,
      },
      { merge: true }
    );
  }

  if (consecutiveDays >= 3) {
    const targetNutrients = userData.nutrients;
    const targetCalories = userData.targetCalories;

    const mealsSnapshot = await db
      .collection("users")
      .doc(user.uid)
      .collection("meals")
      .where("date", "==", todayStr)
      .get();

    let totalNutrients = {};
    for (let i = 0; i < mealsSnapshot.docs.length; i++) {
      const mealNutrients = mealsSnapshot.docs[i].data().nutrients;
      for (const key in mealNutrients) {
        if (!totalNutrients[key]) {
          totalNutrients[key] = {
            value: 0,
            unitName: mealNutrients[key].unitName,
          };
        }
        totalNutrients[key].value += mealNutrients[key].value;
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
      const targetVal = targetNutrients[key];
      let actualVal = 0;
      if (totalNutrients[key]) {
        actualVal = totalNutrients[key].value;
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
          daysStatus,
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
    for (let i = 0; i < daysSnapshot.docs.length; i++) {
      const data = daysSnapshot.docs[i].data();
      if (data.daysStatus >= 1) {
        healthyCount++;
      }
    }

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

    return newState;
  }

  return userData.status || "healthy";
}
