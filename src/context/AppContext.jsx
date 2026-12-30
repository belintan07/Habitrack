import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import {
  migrateAndLoadState,
  saveV3Habits,
  saveV3Workouts,
  saveV3Metrics,
  saveV3Reminders,
  saveV3Prefs,
  localDateKey,
  getMigratedAt
} from "../utils/storageMigration.js";
import { calcStreak, calcXPAndLevel, computeBadges } from "../utils/xpSystem.js";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [initial] = useState(() => migrateAndLoadState());
  const [habits, setHabits] = useState(initial.habits);
  const [workouts, setWorkouts] = useState(initial.workouts);
  const [metrics, setMetrics] = useState(initial.metrics);
  const [reminders, setReminders] = useState(initial.reminders);
  const [prefs, setPrefs] = useState(initial.prefs);
  const [confettiKey, setConfettiKey] = useState(0);
  const [toast, setToast] = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);

  // Apply dark/light class (Dark is default performance theme)
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === "light") {
      root.classList.remove("dark");
      root.classList.add("light");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
    saveV3Prefs(prefs);
  }, [prefs]);

  // PWA install prompt listener
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const notify = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(""), 2800);
  }, []);

  const fireCelebration = useCallback(
    (msg) => {
      setConfettiKey((k) => k + 1);
      if (prefs.haptics) {
        try {
          navigator.vibrate?.([16, 28, 16]);
        } catch {}
      }
      if (msg) notify(msg);
    },
    [prefs.haptics, notify]
  );

  const toggleHabit = useCallback(
    (id, dateKey = localDateKey()) => {
      setHabits((prev) => {
        const target = prev.find((h) => h.id === id);
        if (!target) return prev;
        const wasDone = !!target.logs?.[dateKey];
        const nextLogs = { ...(target.logs || {}) };
        if (wasDone) delete nextLogs[dateKey];
        else nextLogs[dateKey] = 1;
        const next = prev.map((h) => (h.id === id ? { ...h, logs: nextLogs } : h));
        saveV3Habits(next);
        if (!wasDone) {
          const streak = calcStreak(nextLogs);
          fireCelebration(
            streak === 7
              ? `7-DAY STREAK unlocked on ${target.name}!`
              : `${target.name} completed (+${target.xp || 25} XP)`
          );
        } else {
          notify(`Unchecked ${target.name}`);
        }
        return next;
      });
    },
    [fireCelebration, notify]
  );

  const addHabit = useCallback(
    (data) => {
      const nextItem = {
        id: `hab-${Date.now()}`,
        name: data.name.trim(),
        category: data.category || "strength",
        target: data.target?.trim() || "Daily",
        icon: data.icon || "dumbbell",
        xp: Number(data.xp) || 25,
        color: data.color || "#C8102E",
        logs: {}
      };
      setHabits((prev) => {
        const next = [...prev, nextItem];
        saveV3Habits(next);
        return next;
      });
      notify(`Added "${nextItem.name}"`);
    },
    [notify]
  );

  const deleteHabit = useCallback(
    (id) => {
      setHabits((prev) => {
        const next = prev.filter((h) => h.id !== id);
        saveV3Habits(next);
        return next;
      });
      notify("Habit removed");
    },
    [notify]
  );

  const completeWorkoutSet = useCallback(
    (plan, exercise, reps, weightKg) => {
      setWorkouts((prev) => {
        const prevCount = prev.completedSets?.[exercise.id] || 0;
        const entry = {
          id: `wk-${Date.now()}`,
          planName: plan.name,
          exercise: exercise.name,
          sets: 1,
          reps,
          weightKg,
          ts: new Date().toISOString()
        };
        const history = [entry, ...(prev.history || [])].slice(0, 40);
        const rewardedSets = Math.max(prev.rewardedSets || 0, prev.history?.length || 0) + 1;
        const next = {
          completedSets: { ...(prev.completedSets || {}), [exercise.id]: prevCount + 1 },
          history,
          rewardedSets
        };
        saveV3Workouts(next);
        return next;
      });
      fireCelebration(`Set logged: ${exercise.name} (+50 XP)`);
    },
    [fireCelebration]
  );

  const resetWorkoutSets = useCallback(
    (plan) => {
      setWorkouts((prev) => {
        const nextSets = { ...(prev.completedSets || {}) };
        plan.exercises.forEach((e) => delete nextSets[e.id]);
        const next = { ...prev, completedSets: nextSets };
        saveV3Workouts(next);
        return next;
      });
      notify(`Reset sets for ${plan.name}`);
    },
    [notify]
  );

  const addBodyMetric = useCallback(
    (entry) => {
      const record = {
        date: entry.date || localDateKey(),
        weightKg: Number(entry.weightKg) || 0,
        bodyFatPct: Number(entry.bodyFatPct) || 0,
        chestCm: Number(entry.chestCm) || 0,
        waistCm: Number(entry.waistCm) || 0,
        armsCm: Number(entry.armsCm) || 0,
        thighsCm: Number(entry.thighsCm) || 0
      };
      setMetrics((prev) => {
        const filtered = prev.filter((m) => m.date !== record.date);
        const next = [...filtered, record].sort((a, b) => a.date.localeCompare(b.date));
        saveV3Metrics(next);
        return next;
      });
      fireCelebration("Body metric logged (+20 XP)");
    },
    [fireCelebration]
  );

  const addReminder = useCallback(
    (rem) => {
      const item = { id: `rem-${Date.now()}`, enabled: true, ...rem };
      setReminders((prev) => {
        const next = [item, ...prev];
        saveV3Reminders(next);
        return next;
      });
      notify(`Reminder set: ${item.label} at ${item.time}`);
    },
    [notify]
  );

  const toggleReminder = useCallback((id) => {
    setReminders((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
      saveV3Reminders(next);
      return next;
    });
  }, []);

  const deleteReminder = useCallback((id) => {
    setReminders((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveV3Reminders(next);
      return next;
    });
  }, []);

  const setTheme = useCallback((theme) => setPrefs((p) => ({ ...p, theme })), []);
  const setTransition = useCallback((transition) => setPrefs((p) => ({ ...p, transition })), []);
  const toggleHaptics = useCallback(() => setPrefs((p) => ({ ...p, haptics: !p.haptics })), []);

  const installApp = useCallback(async () => {
    if (!installPrompt) {
      notify("Use your browser menu → Install App / Add to Home Screen.");
      return;
    }
    installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res?.outcome === "accepted") setInstallPrompt(null);
  }, [installPrompt, notify]);

  const today = localDateKey();
  const doneToday = useMemo(() => habits.filter((h) => h.logs?.[today]).length, [habits, today]);
  const bestStreak = useMemo(
    () => (habits.length ? Math.max(0, ...habits.map((h) => calcStreak(h.logs))) : 0),
    [habits]
  );
  const xp = useMemo(() => calcXPAndLevel(habits, workouts, metrics), [habits, workouts, metrics]);
  const badges = useMemo(() => computeBadges(habits, workouts, metrics), [habits, workouts, metrics]);
  const migratedAt = useMemo(() => getMigratedAt(), []);

  const value = {
    habits,
    workouts,
    metrics,
    reminders,
    prefs,
    doneToday,
    bestStreak,
    xp,
    badges,
    today,
    confettiKey,
    toast,
    canInstall: !!installPrompt,
    migratedAt,
    toggleHabit,
    addHabit,
    deleteHabit,
    completeWorkoutSet,
    resetWorkoutSets,
    addBodyMetric,
    addReminder,
    toggleReminder,
    deleteReminder,
    setTheme,
    setTransition,
    toggleHaptics,
    installApp,
    notify
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
