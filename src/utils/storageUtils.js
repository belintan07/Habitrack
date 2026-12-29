import { APP_CONFIG } from "../config/appConfig";
import { toDateKey } from "./dateUtils";

export const lsGet = (k) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};

export const lsSet = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export const getUsers = () => lsGet("ht_users") || [];
export const saveUsers = (u) => lsSet("ht_users", u);

export const getFeed = () => lsGet("ht_feed") || [];
export const addFeed = (item) => {
  const f = getFeed();
  lsSet("ht_feed", [item, ...f].slice(0, 80));
};

export const getLikes = () => lsGet("ht_likes") || { count: 48, likedBy: [] };
export const saveLikes = (l) => lsSet("ht_likes", l);

export const getMyHabits = (uid) => lsGet(`ht_h_${uid}`) || [];
export const saveMyHabits = (uid, h) => lsSet(`ht_h_${uid}`, h);

export const getSession = () => lsGet("ht_session");
export const saveSession = (u) => lsSet("ht_session", u);

export const getSampleHabits = () => {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const dateStrings = [];
  for (let i = 0; i < 45; i++) {
    const cur = new Date(today);
    cur.setDate(today.getDate() - i);
    dateStrings.push(toDateKey(cur));
  }

  // 1. Morning Meditation: 31-day streak
  const meditationLogs = {};
  dateStrings.slice(0, 31).forEach((dt) => {
    meditationLogs[dt] = 1;
  });

  // 2. Read Book: 5 days/wk pattern
  const readLogs = {};
  dateStrings.slice(0, 35).forEach((dt, idx) => {
    if (idx % 7 !== 3 && idx % 7 !== 6) {
      readLogs[dt] = 1;
    }
  });

  // 3. Hydration: strong daily consistency
  const hydrationLogs = {};
  dateStrings.slice(0, 34).forEach((dt, idx) => {
    if (idx % 5 !== 2) {
      hydrationLogs[dt] = 1;
    }
  });

  // 4. Workout / Strength
  const workoutLogs = {};
  dateStrings.slice(0, 32).forEach((dt, idx) => {
    if (idx % 2 === 0 || idx === 1) {
      workoutLogs[dt] = 1;
    }
  });

  return [
    {
      id: 1,
      name: "Morning Meditation",
      icon: "🧘",
      duration: "10 mins",
      freq: "Daily",
      color: "#10b981",
      logs: meditationLogs
    },
    {
      id: 2,
      name: "Read Book",
      icon: "📚",
      duration: "30 mins",
      freq: "5 days/wk",
      color: "#f59e0b",
      logs: readLogs
    },
    {
      id: 3,
      name: "Hydration",
      icon: "💧",
      duration: "8 glasses",
      freq: "Daily",
      color: "#06b6d4",
      logs: hydrationLogs
    },
    {
      id: 4,
      name: "Workout / Gym",
      icon: "💪",
      duration: "45 mins",
      freq: "4 days/wk",
      color: "#ea580c",
      logs: workoutLogs
    }
  ];
};

export const getDefaultFitness = () => {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const heatmap = {};
  for (let i = 0; i < 84; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    // Deterministic realistic activity intensity (0-4)
    const mod = (i * 7 + 3) % 11;
    const level = i === 0 ? 3 : mod < 2 ? 0 : mod < 5 ? 1 : mod < 8 ? 2 : mod < 10 ? 3 : 4;
    heatmap[toDateKey(d)] = level;
  }

  return {
    steps: 8420,
    stepsGoal: 12000,
    calories: 620,
    caloriesGoal: 800,
    trainingMins: 52,
    activeWorkoutId: "leg-day",
    activeExerciseId: "barbell-squats",
    currentBpm: 132,
    heartRateSeries: [72, 78, 92, 108, 126, 144, 152, 138, 146, 158, 141, 132],
    completedSets: {
      "barbell-squats": 2
    },
    muscleTrends: {
      Chest: 72,
      Legs: 88,
      Back: 64,
      Core: 58,
      Cardio: 76
    },
    heatmap,
    history: [
      {
        id: "wh-1",
        workout: "Leg Day",
        exercise: "Barbell Squats",
        sets: 2,
        reps: 12,
        weightKg: 80,
        ts: new Date(Date.now() - 1000 * 60 * 35).toISOString()
      },
      {
        id: "wh-2",
        workout: "Upper Body Push",
        exercise: "Incline Dumbbell Press",
        sets: 4,
        reps: 10,
        weightKg: 28,
        ts: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
      }
    ]
  };
};

export const getFitnessState = () => lsGet("fh_fitness") || getDefaultFitness();
export const saveFitnessState = (f) => lsSet("fh_fitness", f);

export const getAgentConfig = () => lsGet("fh_agent_config") || APP_CONFIG.agentDefaults;
export const saveAgentConfig = (cfg) => lsSet("fh_agent_config", cfg);

export const getAgentTraces = () => lsGet("fh_agent_traces") || [];
export const saveAgentTraces = (traces) => lsSet("fh_agent_traces", traces.slice(0, 30));

export const getContactMessages = () => lsGet("fh_contact_messages") || [];
export const saveContactMessages = (msgs) => lsSet("fh_contact_messages", msgs.slice(0, 20));

export const getSocialStats = () => lsGet("fh_social_stats") || {};
export const saveSocialStats = (stats) => lsSet("fh_social_stats", stats);

export const getReminders = () =>
  lsGet("fh_reminders") || [
    {
      id: "rem-meditate-default",
      activity: "meditate",
      label: "Meditate",
      icon: "🧘",
      time: "12:30",
      days: ["MO", "TU", "WE", "TH", "FR", "SA", "SU"],
      enabled: true,
      sound: true,
      voice: true
    }
  ];
export const saveReminders = (list) => lsSet("fh_reminders", list);

export const getQuizResult = () => lsGet("fh_quiz_result");
export const saveQuizResult = (res) => lsSet("fh_quiz_result", res);

export const DEFAULT_HYDRATION = {
  enabled: false,
  intervalMinutes: 45,
  activeHoursStart: "08:00",
  activeHoursEnd: "22:00",
  days: ["MO", "TU", "WE", "TH", "FR", "SA", "SU"],
  dailyGoalMl: 2500,
  cupSizeMl: 250,
  snoozeMinutes: 10,
  notifyEnabled: true,
  soundEnabled: true,
  voiceEnabled: true,
  vibrateEnabled: true,
  smartPauseWhenGoalMet: false,
  autoCheckHabit: true,
  customMessage: "Time to drink a glass of water and stay hydrated!",
  nextTriggerAt: null,
  lastTriggeredAt: null,
  snoozedUntil: null,
  intakeByDate: {},
  logsByDate: {},
  streakDays: 0,
  lastGoalDate: null
};

export const getHydrationState = () => {
  const saved = lsGet("fh_hydration");
  if (!saved || typeof saved !== "object") return { ...DEFAULT_HYDRATION };
  return {
    ...DEFAULT_HYDRATION,
    ...saved,
    days: Array.isArray(saved.days) && saved.days.length ? saved.days : DEFAULT_HYDRATION.days,
    intakeByDate: saved.intakeByDate && typeof saved.intakeByDate === "object" ? saved.intakeByDate : {},
    logsByDate: saved.logsByDate && typeof saved.logsByDate === "object" ? saved.logsByDate : {}
  };
};

export const saveHydrationState = (state) => lsSet("fh_hydration", state);

export const getExploreReactions = () => lsGet("fh_explore_reactions") || {};
export const saveExploreReactions = (reactions) => lsSet("fh_explore_reactions", reactions);

export const getCourseEnquiries = () => lsGet("fh_course_enquiries") || [];
export const saveCourseEnquiries = (list) => lsSet("fh_course_enquiries", list.slice(0, 50));

export const getDefaultNutrition = () => {
  const today = toDateKey(new Date());
  return {
    goalId: "maintain",
    mealsByDate: {
      [today]: [
        { id: "m-seed-1", slot: "breakfast", name: "Oats, Whey & Mixed Berries", serving: "1 bowl (320g)", calories: 410, protein: 34, carbs: 49, fats: 9, fiber: 8, veg: true, ts: new Date().toISOString() },
        { id: "m-seed-2", slot: "lunch", name: "Grilled Chicken & Rice Bowl", serving: "180g chicken + rice", calories: 560, protein: 46, carbs: 58, fats: 14, fiber: 5, veg: false, ts: new Date().toISOString() },
        { id: "m-seed-3", slot: "snack", name: "Greek Yogurt & Roasted Almonds", serving: "200g + 15g almonds", calories: 230, protein: 21, carbs: 11, fats: 11, fiber: 2, veg: true, ts: new Date().toISOString() }
      ]
    }
  };
};

export const getNutritionState = () => {
  const saved = lsGet("fh_nutrition");
  if (!saved || typeof saved !== "object") return getDefaultNutrition();
  return {
    goalId: saved.goalId || "maintain",
    mealsByDate: saved.mealsByDate && typeof saved.mealsByDate === "object" ? saved.mealsByDate : {}
  };
};
export const saveNutritionState = (state) => lsSet("fh_nutrition", state);

export const getDefaultHealthCare = () => ({
  heightCm: 174,
  weightKg: 72,
  latestVitals: {
    bpSys: 118,
    bpDia: 76,
    rhr: 62,
    glucose: 88,
    spo2: 99,
    sleep: 7.5
  },
  vitalsHistory: [
    {
      id: "v-seed-1",
      bpSys: 118,
      bpDia: 76,
      rhr: 62,
      glucose: 88,
      spo2: 99,
      sleep: 7.5,
      weightKg: 72,
      ts: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
    }
  ],
  supplements: [
    { id: "sup-whey", name: "Whey Protein Isolate", dose: "1 scoop · post-workout", timing: "Post-Workout" },
    { id: "sup-creatine", name: "Creatine Monohydrate", dose: "5g · daily with water", timing: "Anytime" },
    { id: "sup-d3", name: "Vitamin D3", dose: "2000 IU · with meal", timing: "Lunch" },
    { id: "sup-omega", name: "Omega-3 Fish / Algae Oil", dose: "1000 mg · EPA/DHA", timing: "Dinner" },
    { id: "sup-electro", name: "Electrolyte Hydration", dose: "1 sachet · during gym", timing: "Training" },
    { id: "sup-multi", name: "Daily Multivitamin", dose: "1 tablet · after breakfast", timing: "Breakfast" }
  ],
  supplementLogsByDate: {
    [toDateKey(new Date())]: { "sup-whey": true, "sup-creatine": true, "sup-multi": true }
  }
});

export const getHealthCareState = () => {
  const saved = lsGet("fh_healthcare");
  if (!saved || typeof saved !== "object") return getDefaultHealthCare();
  return {
    ...getDefaultHealthCare(),
    ...saved,
    latestVitals: { ...getDefaultHealthCare().latestVitals, ...(saved.latestVitals || {}) },
    vitalsHistory: Array.isArray(saved.vitalsHistory) ? saved.vitalsHistory : [],
    supplements: Array.isArray(saved.supplements) && saved.supplements.length ? saved.supplements : getDefaultHealthCare().supplements,
    supplementLogsByDate: saved.supplementLogsByDate && typeof saved.supplementLogsByDate === "object" ? saved.supplementLogsByDate : {}
  };
};
export const saveHealthCareState = (state) => lsSet("fh_healthcare", state);

export const getDefaultBadHabits = () => [
  {
    id: "bh-scroll",
    name: "Late-Night Scrolling",
    icon: "📱",
    category: "Sleep & Focus",
    timesPerWeek: 7,
    minsEach: 55,
    costEach: 0,
    severity: 7,
    reductionPct: 0,
    cleanDays: 2,
    replacement: "Leave phone outside bedroom & read 10 pages"
  },
  {
    id: "bh-sugar",
    name: "Sugary Drinks & Junk",
    icon: "🥤",
    category: "Diet & Health",
    timesPerWeek: 6,
    minsEach: 15,
    costEach: 120,
    severity: 8,
    reductionPct: 0,
    cleanDays: 1,
    replacement: "Sparkling lime water or electrolyte mix"
  },
  {
    id: "bh-smoke",
    name: "Smoking / Vaping",
    icon: "🚬",
    category: "Lung & Heart",
    timesPerWeek: 5,
    minsEach: 12,
    costEach: 180,
    severity: 10,
    reductionPct: 40,
    cleanDays: 4,
    replacement: "4-7-8 breath reset + brisk 5-min walk"
  },
  {
    id: "bh-sit",
    name: "Sitting 8+ Hrs Straight",
    icon: "🪑",
    category: "Mobility",
    timesPerWeek: 5,
    minsEach: 45,
    costEach: 0,
    severity: 6,
    reductionPct: 20,
    cleanDays: 3,
    replacement: "2-min stretch every hour during work"
  },
  {
    id: "bh-impulse",
    name: "Impulse Late Orders",
    icon: "🛍️",
    category: "Finance & Diet",
    timesPerWeek: 2,
    minsEach: 20,
    costEach: 280,
    severity: 4,
    reductionPct: 30,
    cleanDays: 6,
    replacement: "24-hour rule + prepped protein snack"
  }
];

export const getBadHabitsState = () => {
  const saved = lsGet("fh_bad_habits");
  if (!Array.isArray(saved) || !saved.length) return getDefaultBadHabits();
  return saved;
};
export const saveBadHabitsState = (list) => lsSet("fh_bad_habits", list);

export const getPersonalChat = () =>
  lsGet("fh_chat_personal") || [
    {
      id: "pc-welcome",
      role: "ai",
      author: "Habitrackzz Personal AI",
      text: "Welcome to your private Personal AI Risk Coach. Everything stays local in your browser. Ask me to calculate your bad habit risk, yearly money/time loss, health macros, or type \"Cut Scrolling by 50%\".",
      tier: { label: "Not Bad", color: "#38bdf8" },
      ts: new Date().toISOString()
    }
  ];
export const savePersonalChat = (msgs) => lsSet("fh_chat_personal", msgs.slice(-60));

export const getPublicChat = () =>
  lsGet("fh_chat_public") || [
    {
      id: "pub-1",
      role: "peer",
      author: "Arjun S.",
      avatar: "💪",
      text: "Swapped late-night soda for chilled lime electrolytes — 9 clean days straight!",
      tier: { label: "Good", color: "#10b981" },
      ts: new Date(Date.now() - 1000 * 60 * 95).toISOString()
    },
    {
      id: "pub-2",
      role: "ai",
      author: "AI Room Coach",
      avatar: "🤖",
      text: "Nice swap, Arjun! Members tracking both good habits and bad-habit triggers stay in the Good/Not Bad band longer. Post your reset goal or tag @AI for advice.",
      tier: { label: "Good", color: "#10b981" },
      ts: new Date(Date.now() - 1000 * 60 * 90).toISOString()
    }
  ];
export const savePublicChat = (msgs) => lsSet("fh_chat_public", msgs.slice(-60));
