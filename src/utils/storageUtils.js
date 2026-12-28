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
