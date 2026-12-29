import { calcDailyMacros, calcBMI } from "./healthUtils.js";
import { todayStr, calcStreak } from "./dateUtils.js";

export const RISK_TIERS = [
  {
    id: "good",
    label: "Good",
    min: 0,
    max: 24,
    color: "#10b981",
    gradient: "linear-gradient(90deg, #059669, #10b981, #34d399)",
    cue: "Well controlled — keep healthy replacements locked in."
  },
  {
    id: "not_bad",
    label: "Not Bad",
    min: 25,
    max: 49,
    color: "#38bdf8",
    gradient: "linear-gradient(90deg, #0284c7, #38bdf8, #22d3ee)",
    cue: "Manageable load — tighten one trigger to reach Good."
  },
  {
    id: "medium",
    label: "Medium",
    min: 50,
    max: 74,
    color: "#f59e0b",
    gradient: "linear-gradient(90deg, #d97706, #f59e0b, #fbbf24)",
    cue: "Noticeable drag on health or focus — aim for a 50% cut this week."
  },
  {
    id: "danger",
    label: "Danger",
    min: 75,
    max: 100,
    color: "#ef4444",
    gradient: "linear-gradient(90deg, #b91c1c, #ef4444, #fb7185)",
    cue: "High health/time risk — replace immediately with a small daily anchor."
  }
];

export function getRiskTier(score = 0) {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  if (s < 25) return RISK_TIERS[0];
  if (s < 50) return RISK_TIERS[1];
  if (s < 75) return RISK_TIERS[2];
  return RISK_TIERS[3];
}

export function calcBadHabitImpact(habit) {
  const rawPerWeek = Math.max(0, Number(habit.timesPerWeek) || 0);
  const reduction = Math.max(0, Math.min(100, Number(habit.reductionPct) || 0));
  const effectivePerWeek = rawPerWeek * (1 - reduction / 100);
  const minsEach = Math.max(0, Number(habit.minsEach) || 0);
  const costEach = Math.max(0, Number(habit.costEach) || 0);
  const severity = Math.max(1, Math.min(10, Number(habit.severity) || 5));

  // Normalize weekly frequency (0..14+) + severity + time drag onto 0..100 risk
  const freqFactor = Math.min(1, effectivePerWeek / 10);
  const timeFactor = Math.min(1, (effectivePerWeek * minsEach) / 420); // 7 hrs/wk = 1.0
  const severityFactor = severity / 10;
  const rawScore = (freqFactor * 0.42 + severityFactor * 0.36 + timeFactor * 0.22) * 100;
  const riskScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  const monthlyCost = Math.round(effectivePerWeek * 4.33 * costEach);
  const yearlyCost = Math.round(effectivePerWeek * 52 * costEach);
  const weeklyHoursLost = Number(((effectivePerWeek * minsEach) / 60).toFixed(1));
  const yearlyDaysLost = Number(((effectivePerWeek * 52 * minsEach) / 1440).toFixed(1));

  // Also calculate full unreduced cost so we know exact savings
  const baseYearlyCost = Math.round(rawPerWeek * 52 * costEach);
  const baseYearlyDaysLost = Number(((rawPerWeek * 52 * minsEach) / 1440).toFixed(1));

  return {
    effectivePerWeek: Number(effectivePerWeek.toFixed(1)),
    riskScore,
    tier: getRiskTier(riskScore),
    monthlyCost,
    yearlyCost,
    weeklyHoursLost,
    yearlyDaysLost,
    savedYearlyCost: Math.max(0, baseYearlyCost - yearlyCost),
    savedYearlyDays: Number(Math.max(0, baseYearlyDaysLost - yearlyDaysLost).toFixed(1))
  };
}

export function calcPortfolioRiskSummary(badHabits = [], goodCompletionPct = 0) {
  if (!badHabits.length) {
    return {
      overallScore: 0,
      tier: getRiskTier(0),
      totalMonthlyCost: 0,
      totalYearlyCost: 0,
      totalWeeklyHoursLost: 0,
      totalYearlyDaysLost: 0,
      potentialHalfCutYearlyCost: 0,
      potentialHalfCutDays: 0,
      topRiskHabit: null,
      tierCounts: { Good: 0, "Not Bad": 0, Medium: 0, Danger: 0 },
      items: []
    };
  }

  const items = badHabits.map((h) => ({ ...h, impact: calcBadHabitImpact(h) }));
  const sorted = [...items].sort((a, b) => b.impact.riskScore - a.impact.riskScore);
  const avgScore = items.reduce((s, x) => s + x.impact.riskScore, 0) / items.length;
  const peakScore = sorted[0].impact.riskScore;
  const goodOffset = Math.round((Math.max(0, Math.min(100, goodCompletionPct)) / 100) * 10);
  const overallScore = Math.max(0, Math.min(100, Math.round(avgScore * 0.62 + peakScore * 0.38 - goodOffset)));

  const tierCounts = { Good: 0, "Not Bad": 0, Medium: 0, Danger: 0 };
  items.forEach((x) => {
    tierCounts[x.impact.tier.label] = (tierCounts[x.impact.tier.label] || 0) + 1;
  });

  const totalMonthlyCost = items.reduce((s, x) => s + x.impact.monthlyCost, 0);
  const totalYearlyCost = items.reduce((s, x) => s + x.impact.yearlyCost, 0);
  const totalWeeklyHoursLost = Number(items.reduce((s, x) => s + x.impact.weeklyHoursLost, 0).toFixed(1));
  const totalYearlyDaysLost = Number(items.reduce((s, x) => s + x.impact.yearlyDaysLost, 0).toFixed(1));

  return {
    overallScore,
    tier: getRiskTier(overallScore),
    totalMonthlyCost,
    totalYearlyCost,
    totalWeeklyHoursLost,
    totalYearlyDaysLost,
    potentialHalfCutYearlyCost: Math.round(totalYearlyCost * 0.5),
    potentialHalfCutDays: Number((totalYearlyDaysLost * 0.5).toFixed(1)),
    topRiskHabit: sorted[0],
    tierCounts,
    items
  };
}

export function generateHabitChatReply(rawInput, chatMode = "personal", context = {}) {
  const input = String(rawInput || "").trim();
  const lower = input.toLowerCase();
  const {
    badHabits = [],
    currency = "₹",
    habits = [],
    nutrition,
    healthcare,
    fitness
  } = context;

  const today = todayStr();
  const doneToday = habits.filter((h) => h.logs?.[today]).length;
  const goodPct = habits.length ? Math.round((doneToday / habits.length) * 100) : 0;
  const summary = calcPortfolioRiskSummary(badHabits, goodPct);

  // Public Community AI-assisted moderator reply
  if (chatMode === "public") {
    const shareSafe = input.replace(/[\r\n]+/g, " ");
    if (/(help|struggl|relapse|crav|quit|stop|hard|scroll|smoke|sugar|junk|alcohol|sleep)/i.test(lower)) {
      return {
        tier: summary.tier,
        text: `AI Room Coach: Thanks for sharing openly — "${shareSafe.slice(0, 70)}${shareSafe.length > 70 ? "…" : ""}". Accountability tip: shrink the urge to a 10-minute delay, drink 250 ml water, and swap the cue with one small healthy action. Community average goal today: ${summary.tier.label} → Good!`,
        suggestions: ["Share my clean streak", "@AI give a 24-hour reset rule", "Switch to Personal Coach"]
      };
    }
    return {
      tier: summary.tier,
      text: `AI Room Coach: Noted in the Public Room! Momentum check — members who post 1 concrete replacement habit before night sleep cut weekly slips by staying accountable. Tag "@AI" anytime for a quick tip.`,
      suggestions: ["@AI tips for late-night scrolling", "@AI how to stay consistent at the gym", "Share my clean streak"]
    };
  }

  // PERSONAL MODE — Mutating Actions & Deep Calculations
  // 1. Cut a habit by X%
  const cutMatch = input.match(/cut\s+(.+?)\s+(?:by\s+)?(\d{1,3})\s*%/i);
  if (cutMatch) {
    const targetName = cutMatch[1].trim().toLowerCase();
    const pct = Math.max(0, Math.min(100, parseInt(cutMatch[2], 10)));
    const found = badHabits.find((h) => h.name.toLowerCase().includes(targetName) || targetName.includes(h.name.toLowerCase().split(" ")[0]));
    if (found) {
      return {
        tier: getRiskTier(Math.max(0, calcBadHabitImpact({ ...found, reductionPct: pct }).riskScore)),
        action: { type: "set_reduction", id: found.id, pct },
        text: `Updated "${found.name}" reduction target to ${pct}%. Your animated album risk bar just recalibrated — watch how much yearly money and hours you recover!`,
        suggestions: ["Calculate my bad habit risk", "How much money am I losing?", "Build a quit & replace plan"]
      };
    }
  }

  // 2. Log clean day
  if (/(clean day|stayed clean|avoided|resisted)/i.test(lower)) {
    const found = badHabits.find((h) => lower.includes(h.name.toLowerCase().split(" ")[0]));
    if (found) {
      return {
        tier: getRiskTier(0),
        action: { type: "clean_day", id: found.id },
        text: `Clean day logged for "${found.name}"! Streak incremented to ${(found.cleanDays || 0) + 1} days — pure discipline.`,
        suggestions: ["Calculate my bad habit risk", "Share to Public Room", "Check my BMI and macros"]
      };
    }
  }

  // 3. Log relapse / slip
  if (/(relapse|slipped|did it again|failed)/i.test(lower)) {
    const found = badHabits.find((h) => lower.includes(h.name.toLowerCase().split(" ")[0]));
    if (found) {
      return {
        tier: getRiskTier(60),
        action: { type: "relapse", id: found.id },
        text: `Slip logged honestly for "${found.name}" — no shame, only data. Reset your clean counter, drink a glass of water, and lower today's trigger exposure.`,
        suggestions: ["Build a quit & replace plan", "Cut " + found.name.split(" ")[0] + " by 50%", "Open Coach breath check"]
      };
    }
  }

  // 4. Add a new bad habit
  const addMatch = input.match(/^add\s+bad\s+habit\s+(.+)/i);
  if (addMatch) {
    const rest = addMatch[1].trim();
    const costMatch = rest.match(/[₹$]?\s*(\d+)/);
    const cleanName = rest.replace(/[₹$]?\s*\d+/, "").replace(/\s{2,}/g, " ").trim() || rest;
    const costEach = costMatch ? parseInt(costMatch[1], 10) : 50;
    return {
      tier: getRiskTier(55),
      action: { type: "add_bad_habit", name: cleanName, costEach },
      text: `Added "${cleanName}" (${currency}${costEach}/time) to your Bad Habit Calculator and animated album deck.`,
      suggestions: ["Calculate my bad habit risk", "How much money am I losing?"]
    };
  }

  // 5. Money & Time loss calculation
  if (/(money|cost|spend|losing|save|year|budget|₹|\$)/i.test(lower)) {
    return {
      tier: summary.tier,
      text: `Cost & Time Audit — Current Status: ${summary.tier.label} (${summary.overallScore}/100). You're losing roughly ${currency}${summary.totalMonthlyCost.toLocaleString()}/month (${currency}${summary.totalYearlyCost.toLocaleString()}/year) and ${summary.totalWeeklyHoursLost} hrs/week (${summary.totalYearlyDaysLost} full days/year). Cutting every habit by 50% saves ${currency}${summary.potentialHalfCutYearlyCost.toLocaleString()} and ${summary.potentialHalfCutDays} days/year.`,
      suggestions: summary.topRiskHabit
        ? [`Cut ${summary.topRiskHabit.name.split(" ")[0]} by 50%`, "Build a quit & replace plan", "Calculate my bad habit risk"]
        : ["Build a quit & replace plan"]
    };
  }

  // 6. Health, Diet, BMI & Macros readout
  if (/(bmi|macro|diet|calorie|protein|health|vital)/i.test(lower)) {
    const totals = calcDailyMacros(nutrition?.mealsByDate?.[today] || []);
    const bmi = calcBMI(healthcare?.heightCm || 174, healthcare?.weightKg || 72);
    return {
      tier: bmi.bmi >= 18.5 && bmi.bmi < 25 ? getRiskTier(18) : getRiskTier(52),
      text: `Personal Health Snapshot: BMI ${bmi.bmi} (${bmi.category}), ${totals.calories} kcal & ${totals.protein}g protein logged today, BP ${healthcare?.latestVitals?.bpSys || 118}/${healthcare?.latestVitals?.bpDia || 76}, and ${(fitness?.steps || 0).toLocaleString()} steps. Pairing clean diet targets with lower bad-habit load keeps your risk score in the Good zone.`,
      suggestions: ["Calculate my bad habit risk", "Build a quit & replace plan", "How much money am I losing?"]
    };
  }

  // 7. Quit & Replace plan
  if (/(plan|replace|quit|strategy|fix|routine)/i.test(lower)) {
    const top = summary.topRiskHabit;
    const swap = top?.replacement || "10-minute walk + 500 ml water + 4-7-8 breathing";
    return {
      tier: summary.tier,
      text: top
        ? `Personal Reset Plan — Focus #1: ${top.icon} ${top.name} (${top.impact.tier.label}, ${top.impact.riskScore}/100). 1) Remove cue 30 min earlier. 2) Swap with: "${swap}". 3) Celebrate every clean day in your album tracker.`
        : "No bad habits tracked yet. Add one above to generate a custom replacement plan!",
      suggestions: top ? [`Cut ${top.name.split(" ")[0]} by 50%`, `Clean day ${top.name.split(" ")[0]}`, "Check my BMI and macros"] : []
    };
  }

  // 8. Default full risk diagnostic
  const topLine = summary.topRiskHabit
    ? `Highest risk: ${summary.topRiskHabit.icon} ${summary.topRiskHabit.name} (${summary.topRiskHabit.impact.riskScore}/100 — ${summary.topRiskHabit.impact.tier.label}).`
    : "No active bad habits tracked yet.";
  const bestHabit = habits.length
    ? [...habits].sort((a, b) => calcStreak(b.logs) - calcStreak(a.logs))[0]
    : null;

  return {
    tier: summary.tier,
    text: `Personal Risk Analysis: Overall ${summary.overallScore}/100 (${summary.tier.label}). Breakdown — Danger: ${summary.tierCounts.Danger}, Medium: ${summary.tierCounts.Medium}, Not Bad: ${summary.tierCounts["Not Bad"]}, Good: ${summary.tierCounts.Good}. ${topLine} Yearly drag: ${currency}${summary.totalYearlyCost.toLocaleString()} & ${summary.totalYearlyDaysLost} days.${bestHabit ? ` Anchor habit strength: ${bestHabit.name} (${calcStreak(bestHabit.logs)}d streak).` : ""}`,
    suggestions: [
      "How much money am I losing?",
      "Build a quit & replace plan",
      "Check my BMI and macros",
      summary.topRiskHabit ? `Cut ${summary.topRiskHabit.name.split(" ")[0]} by 50%` : "Add bad habit Soda 40"
    ]
  };
}
