import { CORE_HABITS, DEFAULT_BODY_METRICS } from "../data/fitnessData.js";

const KEYS = {
  habits: "ht_v3_habits",
  workouts: "ht_v3_workouts",
  metrics: "ht_v3_metrics",
  prefs: "ht_v3_prefs",
  reminders: "ht_v3_reminders",
  migrated: "ht_v3_migrated_at"
};

function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export function localDateKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function buildSeededLogs(daysBack = 7) {
  const logs = {};
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 0; i < daysBack; i++) {
    const cur = new Date(d);
    cur.setDate(d.getDate() - i);
    logs[localDateKey(cur)] = 1;
  }
  return logs;
}

/**
 * Non-destructive localStorage migration from legacy ht_* / fh_* keys into v3.
 * Keeps legacy keys untouched so rollback or inspection remains safe.
 */
export function migrateAndLoadState() {
  const existingHabits = readJSON(KEYS.habits);
  let habits = existingHabits;
  let migratedFromLegacy = false;

  if (!Array.isArray(habits)) {
    const legacySession = readJSON("ht_session");
    const legacyUid = legacySession?.uid || "HBT-BEL-00001";
    const rawLegacyHabits = readJSON(`ht_h_${legacyUid}`);
    const legacyHabits = Array.isArray(rawLegacyHabits) ? rawLegacyHabits : [];

    // Group matching-name legacy logs by lowercase trimmed name so completion history is never discarded
    const coreNames = new Set(CORE_HABITS.map((ch) => ch.name.trim().toLowerCase()));
    const legacyLogsByCoreName = new Map();
    legacyHabits.forEach((lh) => {
      const key = typeof lh?.name === "string" ? lh.name.trim().toLowerCase() : "";
      if (!key || !coreNames.has(key) || !lh?.logs || typeof lh.logs !== "object") return;
      const merged = legacyLogsByCoreName.get(key) || {};
      legacyLogsByCoreName.set(key, { ...merged, ...lh.logs });
    });

    const hasLegacyHabits = legacyHabits.length > 0;
    const coreHabits = CORE_HABITS.map((ch, idx) => {
      const legacyLogs = legacyLogsByCoreName.get(ch.name.trim().toLowerCase());
      if (hasLegacyHabits) {
        // Keep migrated user logs unchanged and initialize missing core habits empty (no sample completions)
        return {
          ...ch,
          logs: legacyLogs ? { ...legacyLogs } : {}
        };
      }
      const seededLogs =
        idx === 0 ? buildSeededLogs(7) : idx < 4 ? buildSeededLogs(5 - (idx % 2)) : buildSeededLogs(3);
      return {
        ...ch,
        logs: seededLogs
      };
    });

    const mappedLegacy = legacyHabits
      .filter((lh) => {
        const key = typeof lh?.name === "string" ? lh.name.trim().toLowerCase() : "";
        return key && !coreNames.has(key);
      })
      .map((lh) => ({
        id: `legacy-${lh.id || lh.name.replace(/\s+/g, "-").toLowerCase()}`,
        name: lh.name,
        category: "strength",
        target: lh.duration || lh.freq || "Daily",
        icon: "target",
        xp: 20,
        color: lh.color || "#C8102E",
        logs: lh.logs && typeof lh.logs === "object" ? { ...lh.logs } : {}
      }));

    if (hasLegacyHabits) migratedFromLegacy = true;
    habits = [...coreHabits, ...mappedLegacy];
    writeJSON(KEYS.habits, habits);
    writeJSON(KEYS.migrated, new Date().toISOString());
  }

  let metrics = readJSON(KEYS.metrics);
  if (!Array.isArray(metrics) || metrics.length === 0) {
    const legacyHC = readJSON("fh_healthcare");
    const legacyWeight = Number(legacyHC?.weightKg);
    if (Number.isFinite(legacyWeight) && legacyWeight > 0) {
      let importDate = localDateKey();
      if (Array.isArray(legacyHC?.vitalsHistory) && legacyHC.vitalsHistory.length > 0) {
        const dated =
          legacyHC.vitalsHistory.find(
            (v) => Number(v?.weightKg) === legacyWeight && v?.ts && !Number.isNaN(Date.parse(v.ts))
          ) || legacyHC.vitalsHistory.find((v) => v?.ts && !Number.isNaN(Date.parse(v.ts)));
        if (dated) importDate = localDateKey(new Date(dated.ts));
      } else if (typeof legacyHC?.updatedAt === "string" && !Number.isNaN(Date.parse(legacyHC.updatedAt))) {
        importDate = localDateKey(new Date(legacyHC.updatedAt));
      }
      // Separate imported measurement with no sample body-fat or circumference values
      metrics = [
        {
          date: importDate,
          weightKg: legacyWeight,
          bodyFatPct: 0,
          chestCm: 0,
          waistCm: 0,
          armsCm: 0,
          thighsCm: 0,
          importedFromLegacy: true
        }
      ];
      migratedFromLegacy = true;
    } else {
      metrics = [...DEFAULT_BODY_METRICS];
    }
    writeJSON(KEYS.metrics, metrics);
  }

  let workouts = readJSON(KEYS.workouts);
  if (!workouts || typeof workouts !== "object") {
    const legacyFit = readJSON("fh_fitness");
    const history = Array.isArray(legacyFit?.history)
      ? legacyFit.history.slice(0, 20)
      : [
          {
            id: "w-seed-1",
            planName: "Iron Lower Body",
            exercise: "Barbell Back Squat",
            sets: 3,
            reps: "8–10",
            weightKg: 90,
            ts: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
          }
        ];
    workouts = {
      completedSets: legacyFit?.completedSets || { "sq": 2 },
      history,
      rewardedSets: history.length
    };
    writeJSON(KEYS.workouts, workouts);
  } else if (typeof workouts.rewardedSets !== "number" || !Number.isFinite(workouts.rewardedSets)) {
    workouts = {
      ...workouts,
      rewardedSets: Array.isArray(workouts.history) ? workouts.history.length : 0
    };
    writeJSON(KEYS.workouts, workouts);
  }

  let reminders = readJSON(KEYS.reminders);
  if (!Array.isArray(reminders)) {
    const legacyRems = readJSON("fh_reminders");
    reminders = Array.isArray(legacyRems) && legacyRems.length
      ? legacyRems.map((r) => ({
          id: r.id || `rem-${Date.now()}`,
          label: r.label || "Workout",
          time: r.time || "07:00",
          days: Array.isArray(r.days) ? r.days : ["MO", "TU", "WE", "TH", "FR", "SA", "SU"],
          enabled: r.enabled !== false
        }))
      : [
          { id: "rem-workout", label: "Workout", time: "07:00", days: ["MO", "TU", "WE", "TH", "FR", "SA"], enabled: true },
          { id: "rem-water", label: "Water & Protein", time: "13:00", days: ["MO", "TU", "WE", "TH", "FR", "SA", "SU"], enabled: true }
        ];
    writeJSON(KEYS.reminders, reminders);
  }

  const savedPrefs = readJSON(KEYS.prefs) || {};
  let legacyMode = null;
  try {
    legacyMode = localStorage.getItem("ht_mode");
  } catch {
    legacyMode = null;
  }
  const prefs = {
    theme: savedPrefs.theme || (legacyMode === "light" ? "light" : "dark"),
    transition: savedPrefs.transition || "slide", // "slide" | "blur" | "curtain"
    haptics: savedPrefs.haptics !== false,
    migratedFromLegacy: savedPrefs.migratedFromLegacy ?? migratedFromLegacy
  };
  writeJSON(KEYS.prefs, prefs);

  return { habits, metrics, workouts, reminders, prefs };
}

export const saveV3Habits = (h) => writeJSON(KEYS.habits, h);
export const saveV3Workouts = (w) => writeJSON(KEYS.workouts, w);
export const saveV3Metrics = (m) => writeJSON(KEYS.metrics, m);
export const saveV3Reminders = (r) => writeJSON(KEYS.reminders, r);
export const saveV3Prefs = (p) => writeJSON(KEYS.prefs, p);
export const getMigratedAt = () => readJSON(KEYS.migrated);
