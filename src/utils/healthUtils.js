export function calcDailyMacros(meals = []) {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + Math.max(0, Number(m.calories) || 0),
      protein: acc.protein + Math.max(0, Number(m.protein) || 0),
      carbs: acc.carbs + Math.max(0, Number(m.carbs) || 0),
      fats: acc.fats + Math.max(0, Number(m.fats) || 0),
      fiber: acc.fiber + Math.max(0, Number(m.fiber) || 0)
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
  );
}

export function calcBMI(heightCm = 175, weightKg = 72) {
  const h = Number(heightCm) || 0;
  const w = Number(weightKg) || 0;
  if (h <= 0 || w <= 0) {
    return { bmi: 0, category: "Enter stats", color: "#6d7c95", minHealthyKg: 0, maxHealthyKg: 0, pct: 0 };
  }
  const m = h / 100;
  const bmi = Number((w / (m * m)).toFixed(1));
  const minHealthyKg = Number((18.5 * m * m).toFixed(1));
  const maxHealthyKg = Number((24.9 * m * m).toFixed(1));

  let category = "Normal";
  let color = "#10b981";
  if (bmi < 18.5) {
    category = "Underweight";
    color = "#38bdf8";
  } else if (bmi < 25) {
    category = "Healthy Weight";
    color = "#10b981";
  } else if (bmi < 30) {
    category = "Overweight";
    color = "#f59e0b";
  } else {
    category = "Obese Range";
    color = "#ef4444";
  }

  // Map BMI 15..35 onto a 0..100 indicator bar
  const pct = Math.max(0, Math.min(100, Math.round(((bmi - 15) / 20) * 100)));
  return { bmi, category, color, minHealthyKg, maxHealthyKg, pct };
}

/**
 * General adult wellness self-tracking reference ranges (not a medical diagnosis).
 */
export function evaluateVital(type, value) {
  if (type === "bp") {
    const sys = Number(value?.sys) || 0;
    const dia = Number(value?.dia) || 0;
    if (!sys || !dia) return { label: "No data", color: "#6d7c95" };
    if (sys < 120 && dia < 80) return { label: "Optimal", color: "#10b981" };
    if (sys < 130 && dia < 80) return { label: "Elevated", color: "#f59e0b" };
    return { label: "Consult Doctor", color: "#ef4444" };
  }

  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return { label: "No data", color: "#6d7c95" };

  switch (type) {
    case "rhr":
      if (num >= 50 && num <= 75) return { label: "Athletic / Optimal", color: "#10b981" };
      if (num >= 45 && num <= 95) return { label: "Normal Range", color: "#38bdf8" };
      return { label: "Watch / Check", color: "#f59e0b" };
    case "glucose":
      if (num >= 70 && num <= 99) return { label: "Optimal Fasting", color: "#10b981" };
      if (num >= 100 && num <= 125) return { label: "Borderline", color: "#f59e0b" };
      return { label: "Consult Doctor", color: "#ef4444" };
    case "spo2":
      if (num >= 95 && num <= 100) return { label: "Optimal", color: "#10b981" };
      if (num >= 92 && num < 95) return { label: "Monitor", color: "#f59e0b" };
      return { label: "Consult Doctor", color: "#ef4444" };
    case "sleep":
      if (num >= 7 && num <= 9) return { label: "Restorative", color: "#10b981" };
      if (num >= 6) return { label: "Fair", color: "#f59e0b" };
      return { label: "Sleep Deficit", color: "#ef4444" };
    default:
      return { label: "Logged", color: "#38bdf8" };
  }
}

export function getDietCoachTip(totals, goal, waterPct = 0) {
  const proteinRem = Math.max(0, goal.protein - totals.protein);
  const calRem = goal.calories - totals.calories;
  if (totals.calories === 0) {
    return "Start your day with a protein-rich breakfast (25–35g) and 500 ml water to stabilize energy.";
  }
  if (calRem < -150) {
    return `You are ${Math.abs(calRem)} kcal above target today. Favor lean greens, hydration, and a 20-minute Zone 2 walk.`;
  }
  if (proteinRem >= 40) {
    return `Protein gap: ${proteinRem}g remaining. Add whey, paneer, eggs, Greek yogurt, or grilled chicken to protect lean muscle.`;
  }
  if (waterPct < 50) {
    return `Macros are on track, but hydration is at ${waterPct}%. Sip electrolytes or 2 glasses of water before training.`;
  }
  return "Balanced nutrition and recovery signals today. Pair dinner with slow fiber and aim for 7–8 hours of sleep.";
}
