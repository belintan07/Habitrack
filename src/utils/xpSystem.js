import { localDateKey } from "./storageMigration.js";

export function calcStreak(logs = {}) {
  let streak = 0;
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  if (!logs[localDateKey(d)]) {
    d.setDate(d.getDate() - 1);
  }
  while (logs[localDateKey(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function calcXPAndLevel(habits = [], workouts = {}, metrics = []) {
  const habitLogsXP = habits.reduce((sum, h) => {
    const count = Object.keys(h.logs || {}).length;
    return sum + count * (h.xp || 25);
  }, 0);
  const workoutXP = Math.max(workouts.rewardedSets || 0, workouts.history?.length || 0) * 50;
  const metricXP = (metrics.length || 0) * 20;
  const totalXP = habitLogsXP + workoutXP + metricXP;

  const xpPerLevel = 250;
  const level = Math.floor(totalXP / xpPerLevel) + 1;
  const currentLevelXP = totalXP % xpPerLevel;
  const progressPct = Math.round((currentLevelXP / xpPerLevel) * 100);

  const rank =
    level >= 15
      ? "Apex Athlete"
      : level >= 10
      ? "Iron Captain"
      : level >= 6
      ? "Elite Contender"
      : level >= 3
      ? "Disciplined Builder"
      : "Challenger";

  return { totalXP, level, currentLevelXP, xpPerLevel, progressPct, rank };
}

export function computeBadges(habits = [], workouts = {}, metrics = []) {
  const bestStreak = habits.length ? Math.max(0, ...habits.map((h) => calcStreak(h.logs))) : 0;
  const totalLogs = habits.reduce((s, h) => s + Object.keys(h.logs || {}).length, 0);
  const workoutHabit = habits.find((h) => h.id === "workout" || /workout|gym/i.test(h.name));
  const waterHabit = habits.find((h) => h.id === "water" || /water|hydrat/i.test(h.name));
  const proteinHabit = habits.find((h) => h.id === "protein" || /protein/i.test(h.name));

  const loggedSets = Math.max(workouts.rewardedSets || 0, workouts.history?.length || 0);
  return [
    {
      id: "first-rep",
      title: "First Rep",
      desc: "Log your very first habit check-in.",
      unlocked: totalLogs >= 1,
      progress: `${Math.min(1, totalLogs)}/1`,
      accent: "#F5E6D3"
    },
    {
      id: "seven-day",
      title: "7-Day Streak",
      desc: "Hold any habit unbroken for 7 consecutive days.",
      unlocked: bestStreak >= 7,
      progress: `${Math.min(7, bestStreak)}/7 days`,
      accent: "#D4AF37",
      isSeven: true
    },
    {
      id: "iron-week",
      title: "Iron Week",
      desc: "Complete 5+ workout sessions or 5-day workout streak.",
      unlocked: (workoutHabit ? calcStreak(workoutHabit.logs) : 0) >= 5 || loggedSets >= 5,
      progress: `${Math.min(5, Math.max(workoutHabit ? calcStreak(workoutHabit.logs) : 0, loggedSets))}/5`,
      accent: "#C8102E"
    },
    {
      id: "hydra-master",
      title: "Hydration Discipline",
      desc: "Hit your daily water target 5 times.",
      unlocked: (waterHabit ? Object.keys(waterHabit.logs || {}).length : 0) >= 5,
      progress: `${Math.min(5, waterHabit ? Object.keys(waterHabit.logs || {}).length : 0)}/5`,
      accent: "#38BDF8"
    },
    {
      id: "macro-locked",
      title: "Protein Locked",
      desc: "Hit your protein target 5 times.",
      unlocked: (proteinHabit ? Object.keys(proteinHabit.logs || {}).length : 0) >= 5,
      progress: `${Math.min(5, proteinHabit ? Object.keys(proteinHabit.logs || {}).length : 0)}/5`,
      accent: "#D4AF37"
    },
    {
      id: "titan-30",
      title: "30-Day Titan",
      desc: "Log 30+ total habit completions across your system.",
      unlocked: totalLogs >= 30,
      progress: `${Math.min(30, totalLogs)}/30`,
      accent: "#C8102E"
    },
    {
      id: "body-architect",
      title: "Body Architect",
      desc: "Record 4+ body composition check-ins.",
      unlocked: metrics.length >= 4,
      progress: `${Math.min(4, metrics.length)}/4`,
      accent: "#D4AF37"
    }
  ];
}

function escapeCSV(val) {
  const s = String(val ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function triggerCSVDownload(filename, rows) {
  const csv = rows.map((r) => r.map(escapeCSV).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportHabitsCSV(habits = []) {
  const rows = [["Habit", "Category", "Target", "Current Streak", "Total Days Logged", "Dates"]];
  habits.forEach((h) => {
    const dates = Object.keys(h.logs || {}).sort();
    rows.push([h.name, h.category || "general", h.target || "", calcStreak(h.logs), dates.length, dates.join(" | ")]);
  });
  triggerCSVDownload(`habitrack-habits-${localDateKey()}.csv`, rows);
}

export function exportMetricsCSV(metrics = []) {
  const rows = [["Date", "Weight (kg)", "Body Fat (%)", "Chest (cm)", "Waist (cm)", "Arms (cm)", "Thighs (cm)"]];
  metrics.forEach((m) => {
    rows.push([m.date, m.weightKg, m.bodyFatPct, m.chestCm, m.waistCm, m.armsCm, m.thighsCm]);
  });
  triggerCSVDownload(`habitrack-body-metrics-${localDateKey()}.csv`, rows);
}

export function exportWorkoutsCSV(history = []) {
  const rows = [["Timestamp", "Plan", "Exercise", "Sets", "Reps", "Weight (kg)"]];
  history.forEach((w) => {
    rows.push([w.ts, w.planName, w.exercise, w.sets, w.reps, w.weightKg]);
  });
  triggerCSVDownload(`habitrack-workouts-${localDateKey()}.csv`, rows);
}
