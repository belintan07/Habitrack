import React, { useState, useEffect, useCallback, useRef } from "react";
import JoinScreen from "./components/auth/JoinScreen";
import MainApp from "./components/layout/MainApp";
import { APP_CONFIG } from "./config/appConfig";
import { OWNER, applyTheme } from "./constants/appConstants";
import { todayStr, toDateKey, tsNow, mkUID, calcStreak } from "./utils/dateUtils";
import { DAY_META, isWithinActiveWindow, playTone } from "./utils/wellnessUtils";
import {
  getUsers,
  saveUsers,
  getFeed,
  addFeed,
  getLikes,
  saveLikes,
  getMyHabits,
  saveMyHabits,
  getSession,
  saveSession,
  getSampleHabits,
  getDefaultFitness,
  getFitnessState,
  saveFitnessState,
  getAgentConfig,
  saveAgentConfig,
  getAgentTraces,
  saveAgentTraces,
  getReminders,
  saveReminders,
  getQuizResult,
  saveQuizResult,
  getHydrationState,
  saveHydrationState,
  getDefaultNutrition,
  getNutritionState,
  saveNutritionState,
  getDefaultHealthCare,
  getHealthCareState,
  saveHealthCareState,
  getDefaultBadHabits,
  getBadHabitsState,
  saveBadHabitsState,
  getPersonalChat,
  savePersonalChat,
  getPublicChat,
  savePublicChat
} from "./utils/storageUtils";

const VALID_TABS = new Set([
  "dashboard",
  "fitness",
  "health",
  "habits",
  "badhabits",
  "coach",
  "water",
  "agent",
  "community",
  "explore",
  "progress",
  "calendar",
  "settings"
]);

export default function App() {
  const [screen, setScreen] = useState("loading");
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [feed, setFeed] = useState([]);
  const [likes, setLikes] = useState({ count: 48, likedBy: [] });
  const [habits, setHabits] = useState([]);
  const [fitness, setFitness] = useState(() => getFitnessState());
  const [agentConfig, setAgentConfig] = useState(() => getAgentConfig());
  const [agentTraces, setAgentTraces] = useState(() => getAgentTraces());
  const [reminders, setReminders] = useState(() => getReminders());
  const [quizResult, setQuizResult] = useState(() => getQuizResult());
  const [hydration, setHydration] = useState(() => getHydrationState());
  const [nutrition, setNutrition] = useState(() => getNutritionState());
  const [healthcare, setHealthcare] = useState(() => getHealthCareState());
  const [badHabits, setBadHabits] = useState(() => getBadHabitsState());
  const [personalChat, setPersonalChat] = useState(() => getPersonalChat());
  const [publicChat, setPublicChat] = useState(() => getPublicChat());
  const [activeAlarm, setActiveAlarm] = useState(null);
  const [initialCoachSubTab, setInitialCoachSubTab] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get("tab") === "water" ? "water" : null;
    } catch {
      return null;
    }
  });
  const firedMinuteRef = useRef("");
  const lastWaterFireRef = useRef(0);
  const remindersRef = useRef(reminders);
  const hydrationRef = useRef(hydration);
  remindersRef.current = reminders;
  hydrationRef.current = hydration;
  const [page, setPage] = useState(() => {
    try {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab === "water") return "coach";
      if (tab && VALID_TABS.has(tab)) return tab;
    } catch {}
    return "dashboard";
  });
  const [toast, setToast] = useState("");
  const [mode, setMode] = useState(() => localStorage.getItem("ht_mode") || "dark");
  const [installPrompt, setInstallPrompt] = useState(null);
  const toastTimerRef = useRef(null);
  const habitsRef = useRef(habits);
  const fitnessRef = useRef(fitness);
  habitsRef.current = habits;
  fitnessRef.current = fitness;

  const notify = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 3200);
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      notify(`${APP_CONFIG.brand.name} installed!`);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [notify]);

  const handleInstall = useCallback(async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        setInstallPrompt(null);
        notify("Installing Fitness and Habitrackzz...");
      }
      return;
    }
    notify("Open browser menu → Install App / Add to Home Screen.");
  }, [installPrompt, notify]);

  const toggleMode = useCallback(() => {
    setMode((m) => {
      const n = m === "light" ? "dark" : "light";
      localStorage.setItem("ht_mode", n);
      applyTheme(n);
      return n;
    });
  }, []);

  const refresh = useCallback(() => {
    setUsers(getUsers());
    setFeed(getFeed());
    setLikes(getLikes());
  }, []);

  // Initialize theme + seed session/data once
  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  useEffect(() => {
    let u = getUsers();
    if (!u.find((x) => x.uid === OWNER.uid)) {
      u = [OWNER, ...u];
      saveUsers(u);
      addFeed({
        id: Date.now(),
        uid: OWNER.uid,
        name: OWNER.name,
        avatar: OWNER.avatar,
        color: OWNER.color,
        action: "joined",
        ts: OWNER.createdAt
      });
    }

    let sess = getSession();
    if (!sess) {
      sess = OWNER;
      saveSession(OWNER);
    }

    let h = getMyHabits(sess.uid);
    if (!h || h.length === 0) {
      h = getSampleHabits();
      saveMyHabits(sess.uid, h);
    }

    setMe(sess);
    setHabits(h);
    setUsers(u);
    refresh();
    setScreen("app");
  }, [refresh]);

  // Cleanly toggle a habit for any date (accepts habit id or habit object)
  const logHabit = useCallback(
    (habitOrId, dateStr = todayStr()) => {
      const habitId = typeof habitOrId === "object" ? habitOrId.id : habitOrId;
      const prev = habitsRef.current;
      const target = prev.find((h) => h.id === habitId);
      if (!target) return;
      const wasDone = !!target.logs?.[dateStr];
      const nextLogs = { ...(target.logs || {}) };
      if (wasDone) {
        delete nextLogs[dateStr];
      } else {
        nextLogs[dateStr] = 1;
      }
      const next = prev.map((h) => (h.id === habitId ? { ...h, logs: nextLogs } : h));
      habitsRef.current = next;
      setHabits(next);
      if (me?.uid) saveMyHabits(me.uid, next);
      if (!wasDone) {
        const streak = calcStreak(nextLogs);
        addFeed({
          id: Date.now(),
          uid: me?.uid || OWNER.uid,
          name: me?.name || OWNER.name,
          avatar: me?.avatar || OWNER.avatar,
          color: me?.color || OWNER.color,
          action: "completed",
          habit: target.name,
          icon: target.icon,
          streak,
          ts: tsNow()
        });
        setFeed(getFeed());
        notify(`${target.icon || "✓"} ${target.name} logged!${streak > 1 ? ` · ${streak}d streak` : ""}`);
      } else {
        notify(`Unchecked ${target.name}.`);
      }
    },
    [me, notify]
  );

  const completeAllToday = useCallback(() => {
    const t = todayStr();
    const next = habitsRef.current.map((h) => ({ ...h, logs: { ...(h.logs || {}), [t]: 1 } }));
    habitsRef.current = next;
    setHabits(next);
    if (me?.uid) saveMyHabits(me.uid, next);
    notify("All habits marked complete for today!");
  }, [me, notify]);

  const addHabit = useCallback(
    (name, icon, color, duration = "20 mins", freq = "Daily") => {
      const newItem = {
        id: Date.now() + Math.floor(Math.random() * 10000),
        name,
        icon: icon || "🎯",
        color: color || "#ea580c",
        duration,
        freq,
        logs: { [todayStr()]: 1 }
      };
      const next = [...habitsRef.current, newItem];
      habitsRef.current = next;
      setHabits(next);
      if (me?.uid) saveMyHabits(me.uid, next);
      addFeed({
        id: Date.now() + Math.floor(Math.random() * 1000),
        uid: me?.uid || OWNER.uid,
        name: me?.name || OWNER.name,
        avatar: me?.avatar || OWNER.avatar,
        color: me?.color || OWNER.color,
        action: "added habit",
        habit: name,
        icon: icon || "🎯",
        ts: tsNow()
      });
      setFeed(getFeed());
      notify(`"${name}" added!`);
    },
    [me, notify]
  );

  const deleteHabit = useCallback(
    (id) => {
      if (!window.confirm("Delete this habit?")) return;
      const next = habitsRef.current.filter((x) => x.id !== id);
      habitsRef.current = next;
      setHabits(next);
      if (me?.uid) saveMyHabits(me.uid, next);
      notify("Habit deleted.");
    },
    [me, notify]
  );

  const handleAddSteps = useCallback(
    (delta) => {
      const today = todayStr();
      const addCal = Math.round(delta * 0.04);
      const addMin = Math.max(1, Math.round(delta / 110));
      const prev = fitnessRef.current;
      const next = {
        ...prev,
        steps: prev.steps + delta,
        calories: prev.calories + addCal,
        trainingMins: prev.trainingMins + addMin,
        heatmap: {
          ...(prev.heatmap || {}),
          [today]: Math.min(4, (prev.heatmap?.[today] || 0) + 1)
        }
      };
      fitnessRef.current = next;
      setFitness(next);
      saveFitnessState(next);
      notify(`+${delta.toLocaleString()} steps logged (+${addCal} kcal)!`);
    },
    [notify]
  );

  const handleSelectWorkout = useCallback((workoutId) => {
    const workout = APP_CONFIG.workouts.find((w) => w.id === workoutId) || APP_CONFIG.workouts[0];
    const prev = fitnessRef.current;
    const next = {
      ...prev,
      activeWorkoutId: workout.id,
      activeExerciseId: workout.exercises[0].id
    };
    fitnessRef.current = next;
    setFitness(next);
    saveFitnessState(next);
  }, []);

  const handleFinishSet = useCallback(
    (workout, exercise, reps, weightKg) => {
      const today = todayStr();
      const estCal = Math.max(12, Math.round(reps * 1.1 + weightKg * 0.14));
      const nextBpm = Math.min(176, Math.max(118, 128 + Math.round(Math.random() * 34)));
      const prev = fitnessRef.current;
      const prevSets = prev.completedSets?.[exercise.id] || 0;
      const focus = workout.focus;
      const next = {
        ...prev,
        activeWorkoutId: workout.id,
        activeExerciseId: exercise.id,
        calories: prev.calories + estCal,
        trainingMins: prev.trainingMins + 3,
        currentBpm: nextBpm,
        heartRateSeries: [...(prev.heartRateSeries || []).slice(-11), nextBpm],
        completedSets: {
          ...(prev.completedSets || {}),
          [exercise.id]: prevSets + 1
        },
        muscleTrends: {
          ...(prev.muscleTrends || {}),
          [focus]: Math.min(100, (prev.muscleTrends?.[focus] || 50) + 3)
        },
        heatmap: {
          ...(prev.heatmap || {}),
          [today]: Math.min(4, (prev.heatmap?.[today] || 1) + 1)
        },
        history: [
          {
            id: `wh-${Date.now()}`,
            workout: workout.name,
            exercise: exercise.name,
            sets: 1,
            reps,
            weightKg,
            ts: tsNow()
          },
          ...(prev.history || [])
        ].slice(0, 24)
      };
      fitnessRef.current = next;
      setFitness(next);
      saveFitnessState(next);
      addFeed({
        id: Date.now(),
        uid: me?.uid || OWNER.uid,
        name: me?.name || OWNER.name,
        avatar: me?.avatar || OWNER.avatar,
        color: "#ea580c",
        action: "workout",
        habit: `${exercise.name} (${reps} reps @ ${weightKg}kg)`,
        icon: "💪",
        ts: tsNow()
      });
      setFeed(getFeed());
      notify(`Set logged: ${exercise.name} · ${reps} reps (+${estCal} kcal)!`);
    },
    [me, notify]
  );

  const handleUpdateAgentConfig = useCallback(
    (nextCfg) => {
      setAgentConfig(nextCfg);
      saveAgentConfig(nextCfg);
    },
    []
  );

  const handleAddAgentTrace = useCallback((trace) => {
    setAgentTraces((prev) => {
      const next = [trace, ...prev].slice(0, 30);
      saveAgentTraces(next);
      return next;
    });
  }, []);

  const handleClearAgentTraces = useCallback(() => {
    setAgentTraces([]);
    saveAgentTraces([]);
  }, []);

  const triggerAlarm = useCallback(
    (reminder) => {
      setActiveAlarm(reminder);
      playTone("alarm");
      try {
        if (navigator.vibrate) navigator.vibrate([220, 120, 220]);
      } catch {}
      try {
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification(`Habitrackzz · ${reminder.label}`, {
            body: `Time for ${reminder.label}! Tap to open your Coach.`,
            icon: "./icon-192.png"
          });
        }
      } catch {}
      try {
        if (window.speechSynthesis && reminder.voice !== false) {
          const u = new SpeechSynthesisUtterance(
            `Hey ${me?.name?.split(" ")[0] || "athlete"}, reminder alarm: time to ${reminder.label}!`
          );
          window.speechSynthesis.speak(u);
        }
      } catch {}
    },
    [me]
  );

  const triggerWaterReminder = useCallback(
    (stateSnapshot = hydrationRef.current) => {
      const h = stateSnapshot || hydrationRef.current;
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const cupMl = h.cupSizeMl || 250;
      const message = (h.customMessage || "Time to drink a glass of water and stay hydrated!").trim();

      setActiveAlarm({
        kind: "water",
        id: `water-${Date.now()}`,
        label: "Drink Water",
        message,
        icon: "💧",
        time: hhmm,
        cupSizeMl: cupMl,
        snoozeMinutes: h.snoozeMinutes || 10
      });

      if (h.soundEnabled !== false) playTone("water");

      try {
        if (h.vibrateEnabled !== false && navigator.vibrate) {
          navigator.vibrate([160, 80, 160]);
        }
      } catch {}

      // Dispatch local OS notification (prefer Service Worker registration when active)
      if (h.notifyEnabled !== false && typeof Notification !== "undefined" && Notification.permission === "granted") {
        const title = `💧 Drink Water (+${cupMl} ml)`;
        const options = {
          body: message,
          icon: "./icon-192.png",
          badge: "./icon-192.png",
          tag: "habitrackzz-water",
          renotify: true,
          data: { url: "./?tab=water" },
          actions: [
            { action: "drink", title: `Drank +${cupMl} ml` },
            { action: "snooze", title: `Snooze ${h.snoozeMinutes || 10}m` }
          ]
        };

        const sendFallback = () => {
          try {
            const n = new Notification(title, {
              body: message,
              icon: "./icon-192.png",
              tag: "habitrackzz-water"
            });
            n.onclick = () => {
              try {
                window.focus();
                setInitialCoachSubTab("water");
                setPage("coach");
              } catch {}
            };
          } catch {}
        };

        if (navigator.serviceWorker?.getRegistration) {
          navigator.serviceWorker
            .getRegistration()
            .then((reg) => {
              if (reg && typeof reg.showNotification === "function") {
                return reg.showNotification(title, options).catch(sendFallback);
              }
              sendFallback();
            })
            .catch(sendFallback);
        } else {
          sendFallback();
        }
      }

      try {
        if (window.speechSynthesis && h.voiceEnabled !== false) {
          const u = new SpeechSynthesisUtterance(
            `Hey ${me?.name?.split(" ")[0] || "friend"}, ${message}`
          );
          window.speechSynthesis.speak(u);
        }
      } catch {}
    },
    [me]
  );

  const handleSetDietGoal = useCallback((goalId) => {
    setNutrition((prev) => {
      const next = { ...prev, goalId };
      saveNutritionState(next);
      return next;
    });
  }, []);

  const handleAddMeal = useCallback(
    (meal) => {
      const today = todayStr();
      const entry = {
        id: `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        slot: meal.slot || "lunch",
        name: meal.name,
        serving: meal.serving || "1 serving",
        calories: Number(meal.calories) || 0,
        protein: Number(meal.protein) || 0,
        carbs: Number(meal.carbs) || 0,
        fats: Number(meal.fats) || 0,
        fiber: Number(meal.fiber) || 0,
        veg: meal.veg !== false,
        ts: tsNow()
      };
      setNutrition((prev) => {
        const next = {
          ...prev,
          mealsByDate: {
            ...(prev.mealsByDate || {}),
            [today]: [entry, ...(prev.mealsByDate?.[today] || [])]
          }
        };
        saveNutritionState(next);
        return next;
      });
      notify(`Logged ${entry.name} (${entry.calories} kcal, ${entry.protein}g protein).`);
    },
    [notify]
  );

  const handleDeleteMeal = useCallback(
    (mealId) => {
      const today = todayStr();
      setNutrition((prev) => {
        const next = {
          ...prev,
          mealsByDate: {
            ...(prev.mealsByDate || {}),
            [today]: (prev.mealsByDate?.[today] || []).filter((m) => m.id !== mealId)
          }
        };
        saveNutritionState(next);
        return next;
      });
      notify("Meal removed.");
    },
    [notify]
  );

  const handleUpdateBodyMetrics = useCallback((heightCm, weightKg) => {
    setHealthcare((prev) => {
      const next = { ...prev, heightCm, weightKg };
      saveHealthCareState(next);
      return next;
    });
  }, []);

  const handleLogVitals = useCallback(
    (entry) => {
      const record = { id: `v-${Date.now()}`, ...entry, ts: tsNow() };
      setHealthcare((prev) => {
        const next = {
          ...prev,
          weightKg: entry.weightKg || prev.weightKg,
          latestVitals: {
            bpSys: entry.bpSys,
            bpDia: entry.bpDia,
            rhr: entry.rhr,
            glucose: entry.glucose,
            spo2: entry.spo2,
            sleep: entry.sleep
          },
          vitalsHistory: [record, ...(prev.vitalsHistory || [])].slice(0, 30)
        };
        saveHealthCareState(next);
        return next;
      });
      notify(`Vitals recorded: BP ${entry.bpSys}/${entry.bpDia}, HR ${entry.rhr} bpm.`);
    },
    [notify]
  );

  const handleToggleSupplement = useCallback((supId) => {
    const today = todayStr();
    setHealthcare((prev) => {
      const dayMap = { ...(prev.supplementLogsByDate?.[today] || {}) };
      dayMap[supId] = !dayMap[supId];
      const next = {
        ...prev,
        supplementLogsByDate: { ...(prev.supplementLogsByDate || {}), [today]: dayMap }
      };
      saveHealthCareState(next);
      return next;
    });
  }, []);

  const handleAddSupplement = useCallback(
    (sup) => {
      const item = { id: `sup-${Date.now()}`, ...sup };
      setHealthcare((prev) => {
        const next = { ...prev, supplements: [...(prev.supplements || []), item] };
        saveHealthCareState(next);
        return next;
      });
      notify(`Added "${sup.name}" to daily care.`);
    },
    [notify]
  );

  const handleDeleteSupplement = useCallback(
    (supId) => {
      setHealthcare((prev) => {
        const next = { ...prev, supplements: (prev.supplements || []).filter((s) => s.id !== supId) };
        saveHealthCareState(next);
        return next;
      });
      notify("Supplement removed.");
    },
    [notify]
  );

  const handleUpdateBadHabit = useCallback((id, patch) => {
    setBadHabits((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, ...patch } : h));
      saveBadHabitsState(next);
      return next;
    });
  }, []);

  const handleAddBadHabit = useCallback(
    (item) => {
      const newItem = { id: `bh-${Date.now()}`, ...item };
      setBadHabits((prev) => {
        const next = [newItem, ...prev];
        saveBadHabitsState(next);
        return next;
      });
      notify(`Added "${item.name}" to Risk Calculator.`);
    },
    [notify]
  );

  const handleDeleteBadHabit = useCallback(
    (id) => {
      setBadHabits((prev) => {
        const next = prev.filter((x) => x.id !== id);
        saveBadHabitsState(next);
        return next;
      });
      notify("Removed from Risk Calculator.");
    },
    [notify]
  );

  const handleSendPersonalMsg = useCallback((msg) => {
    setPersonalChat((prev) => {
      const next = [...prev, msg].slice(-60);
      savePersonalChat(next);
      return next;
    });
  }, []);

  const handleSendPublicMsg = useCallback((msg) => {
    setPublicChat((prev) => {
      const next = [...prev, msg].slice(-60);
      savePublicChat(next);
      return next;
    });
  }, []);

  const handleClearPersonalChat = useCallback(() => {
    const initial = [
      {
        id: `pc-reset-${Date.now()}`,
        role: "ai",
        author: "Habitrackzz Personal AI",
        text: "Personal chat cleared. Ready for your next risk calculation or quit plan.",
        tier: { label: "Good", color: "#10b981" },
        ts: tsNow()
      }
    ];
    setPersonalChat(initial);
    savePersonalChat(initial);
  }, []);

  const handleExecuteChatAction = useCallback(
    (action) => {
      if (!action) return;
      if (action.type === "set_reduction") {
        handleUpdateBadHabit(action.id, { reductionPct: action.pct });
      } else if (action.type === "clean_day") {
        setBadHabits((prev) => {
          const next = prev.map((h) => (h.id === action.id ? { ...h, cleanDays: (h.cleanDays || 0) + 1 } : h));
          saveBadHabitsState(next);
          return next;
        });
      } else if (action.type === "relapse") {
        handleUpdateBadHabit(action.id, { cleanDays: 0 });
      } else if (action.type === "add_bad_habit") {
        handleAddBadHabit({
          name: action.name,
          icon: "⚠️",
          category: "Custom",
          timesPerWeek: 4,
          minsEach: 20,
          costEach: action.costEach || 0,
          severity: 6,
          reductionPct: 0,
          cleanDays: 0,
          replacement: "5-min walk + glass of water"
        });
      }
    },
    [handleAddBadHabit, handleUpdateBadHabit]
  );

  const handleUpdateHydration = useCallback((patch) => {
    setHydration((prev) => {
      const next = { ...prev, ...patch };
      hydrationRef.current = next;
      saveHydrationState(next);
      return next;
    });
  }, []);

  const handleToggleHydration = useCallback(() => {
    setHydration((prev) => {
      const nextEnabled = !prev.enabled;
      const mins = Math.max(1, prev.intervalMinutes || 45);
      const next = {
        ...prev,
        enabled: nextEnabled,
        snoozedUntil: null,
        nextTriggerAt: nextEnabled ? Date.now() + mins * 60 * 1000 : null
      };
      hydrationRef.current = next;
      saveHydrationState(next);
      notify(
        nextEnabled
          ? `Water reminder started — every ${mins} min.`
          : "Water reminder paused."
      );
      return next;
    });
  }, [notify]);

  const handleLogWater = useCallback(
    (amountMl, source = "manual") => {
      const amt = Math.max(25, Math.round(Number(amountMl) || hydrationRef.current.cupSizeMl || 250));
      const today = todayStr();
      const prev = hydrationRef.current;
      const prevIntake = prev.intakeByDate?.[today] || 0;
      const nextIntake = prevIntake + amt;
      const goalMl = Math.max(500, prev.dailyGoalMl || 2500);
      const entry = {
        id: `w-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        amountMl: amt,
        ts: new Date().toISOString(),
        source
      };

      let streakDays = prev.streakDays || 0;
      let lastGoalDate = prev.lastGoalDate || null;
      const hitGoalNow = prevIntake < goalMl && nextIntake >= goalMl;
      if (hitGoalNow && lastGoalDate !== today) {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        const yesterday = toDateKey(y);
        streakDays = lastGoalDate === yesterday ? streakDays + 1 : 1;
        lastGoalDate = today;
      }

      const next = {
        ...prev,
        intakeByDate: { ...(prev.intakeByDate || {}), [today]: nextIntake },
        logsByDate: {
          ...(prev.logsByDate || {}),
          [today]: [entry, ...(prev.logsByDate?.[today] || [])].slice(0, 60)
        },
        streakDays,
        lastGoalDate,
        snoozedUntil: null,
        nextTriggerAt: prev.enabled
          ? Date.now() + Math.max(1, prev.intervalMinutes || 45) * 60 * 1000
          : prev.nextTriggerAt
      };
      hydrationRef.current = next;
      setHydration(next);
      saveHydrationState(next);

      if (hitGoalNow && prev.autoCheckHabit !== false) {
        const hydroHabit = habitsRef.current.find((h) => /hydrat|water/i.test(h.name));
        if (hydroHabit && !hydroHabit.logs?.[today]) {
          logHabit(hydroHabit.id, today);
        }
      }

      notify(
        hitGoalNow
          ? `🎉 Daily water goal hit (${nextIntake.toLocaleString()} ml)!`
          : `💧 +${amt} ml logged (${nextIntake.toLocaleString()} / ${goalMl.toLocaleString()} ml)`
      );
    },
    [logHabit, notify]
  );

  const handleRemoveWaterEntry = useCallback(
    (entryId) => {
      const today = todayStr();
      const prev = hydrationRef.current;
      const logs = prev.logsByDate?.[today] || [];
      const target = entryId ? logs.find((x) => x.id === entryId) : logs[0];
      if (!target) return;
      const nextLogs = logs.filter((x) => x.id !== target.id);
      const nextIntake = Math.max(0, (prev.intakeByDate?.[today] || 0) - target.amountMl);
      const goalMl = Math.max(500, prev.dailyGoalMl || 2500);
      let streakDays = prev.streakDays || 0;
      let lastGoalDate = prev.lastGoalDate || null;
      if (lastGoalDate === today && nextIntake < goalMl) {
        streakDays = Math.max(0, streakDays - 1);
        lastGoalDate = null;
      }
      const next = {
        ...prev,
        intakeByDate: { ...(prev.intakeByDate || {}), [today]: nextIntake },
        logsByDate: { ...(prev.logsByDate || {}), [today]: nextLogs },
        streakDays,
        lastGoalDate
      };
      hydrationRef.current = next;
      setHydration(next);
      saveHydrationState(next);
      notify(`Removed +${target.amountMl} ml water entry.`);
    },
    [notify]
  );

  const handleResetTodayWater = useCallback(() => {
    const today = todayStr();
    const prev = hydrationRef.current;
    let streakDays = prev.streakDays || 0;
    let lastGoalDate = prev.lastGoalDate || null;
    if (lastGoalDate === today) {
      streakDays = Math.max(0, streakDays - 1);
      lastGoalDate = null;
    }
    const next = {
      ...prev,
      intakeByDate: { ...(prev.intakeByDate || {}), [today]: 0 },
      logsByDate: { ...(prev.logsByDate || {}), [today]: [] },
      streakDays,
      lastGoalDate
    };
    hydrationRef.current = next;
    setHydration(next);
    saveHydrationState(next);
    notify("Today's water intake reset.");
  }, [notify]);

  const handleSnoozeWater = useCallback(() => {
    const prev = hydrationRef.current;
    const mins = Math.max(1, prev.snoozeMinutes || 10);
    const target = Date.now() + mins * 60 * 1000;
    const next = {
      ...prev,
      snoozedUntil: target,
      nextTriggerAt: prev.enabled ? target : prev.nextTriggerAt
    };
    hydrationRef.current = next;
    setHydration(next);
    saveHydrationState(next);
    notify(`Water reminder snoozed for ${mins} min.`);
  }, [notify]);

  // Global water interval reminder ticker (checks every 1s while app is open)
  useEffect(() => {
    const iv = setInterval(() => {
      const h = hydrationRef.current;
      if (!h?.enabled) return;

      const nowMs = Date.now();
      const mins = Math.max(1, h.intervalMinutes || 45);
      if (!h.nextTriggerAt) {
        const seeded = { ...h, nextTriggerAt: nowMs + mins * 60 * 1000 };
        hydrationRef.current = seeded;
        setHydration(seeded);
        saveHydrationState(seeded);
        return;
      }

      if (nowMs < h.nextTriggerAt) return;
      if (lastWaterFireRef.current === h.nextTriggerAt) return;
      lastWaterFireRef.current = h.nextTriggerAt;

      const now = new Date(nowMs);
      const dayKey = DAY_META.find((d) => d.jsDay === now.getDay())?.key;
      const isDayActive = !h.days?.length || h.days.includes(dayKey);
      const isWindowActive = isWithinActiveWindow(now, h.activeHoursStart, h.activeHoursEnd);
      const todayIntake = h.intakeByDate?.[todayStr()] || 0;
      const goalMetPaused = h.smartPauseWhenGoalMet && todayIntake >= Math.max(500, h.dailyGoalMl || 2500);

      const nextState = {
        ...h,
        snoozedUntil: null,
        lastTriggeredAt: nowMs,
        nextTriggerAt: nowMs + mins * 60 * 1000
      };
      hydrationRef.current = nextState;
      setHydration(nextState);
      saveHydrationState(nextState);

      if (isDayActive && isWindowActive && !goalMetPaused) {
        triggerWaterReminder(nextState);
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [triggerWaterReminder]);

  // Handle Service Worker notification actions & URL deep-link actions once loaded
  useEffect(() => {
    if (screen !== "app") return undefined;

    try {
      const params = new URLSearchParams(window.location.search);
      const waterAction = params.get("waterAction");
      if (waterAction === "log") {
        handleLogWater(hydrationRef.current.cupSizeMl || 250, "notification");
      } else if (waterAction === "snooze") {
        handleSnoozeWater();
      }
      if (waterAction) {
        params.delete("waterAction");
        const cleanQuery = params.toString();
        window.history.replaceState({}, "", `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`);
      }
    } catch {}

    const onSwMessage = (event) => {
      if (event.data?.type !== "WATER_NOTIFICATION_ACTION") return;
      if (event.data.action === "drink") {
        handleLogWater(hydrationRef.current.cupSizeMl || 250, "notification");
      } else if (event.data.action === "snooze") {
        handleSnoozeWater();
      } else {
        setInitialCoachSubTab("water");
        setPage("coach");
      }
    };

    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener("message", onSwMessage);
    }
    return () => {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener("message", onSwMessage);
      }
    };
  }, [screen, handleLogWater, handleSnoozeWater]);

  // Global local reminder ticker (checks every 15s while app is open)
  useEffect(() => {
    const iv = setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const dayKey = DAY_META.find((d) => d.jsDay === now.getDay())?.key;
      const minuteStamp = `${todayStr()}-${hhmm}`;
      if (firedMinuteRef.current === minuteStamp) return;

      const match = (remindersRef.current || []).find(
        (r) => r.enabled && r.time === hhmm && (!r.days?.length || r.days.includes(dayKey))
      );
      if (match) {
        firedMinuteRef.current = minuteStamp;
        triggerAlarm(match);
      }
    }, 15000);
    return () => clearInterval(iv);
  }, [triggerAlarm]);

  const handleSaveReminder = useCallback((rem) => {
    setReminders((prev) => {
      const next = [rem, ...prev.filter((r) => r.id !== rem.id)];
      saveReminders(next);
      return next;
    });
  }, []);

  const handleToggleReminder = useCallback((id) => {
    setReminders((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
      saveReminders(next);
      return next;
    });
  }, []);

  const handleDeleteReminder = useCallback(
    (id) => {
      setReminders((prev) => {
        const next = prev.filter((r) => r.id !== id);
        saveReminders(next);
        return next;
      });
      notify("Reminder removed.");
    },
    [notify]
  );

  const handleSnoozeAlarm = useCallback(() => {
    if (!activeAlarm) return;
    const snoozed = activeAlarm;
    setActiveAlarm(null);
    if (snoozed.kind === "water") {
      handleSnoozeWater();
      return;
    }
    notify(`Snoozed "${snoozed.label}" for 5 minutes.`);
    setTimeout(() => {
      triggerAlarm(snoozed);
    }, 5 * 60 * 1000);
  }, [activeAlarm, handleSnoozeWater, notify, triggerAlarm]);

  const handleSaveQuizResult = useCallback((res) => {
    setQuizResult(res);
    saveQuizResult(res);
  }, []);

  const resetSampleData = useCallback(() => {
    const sampleH = getSampleHabits();
    const sampleF = getDefaultFitness();
    const sampleN = getDefaultNutrition();
    const sampleHC = getDefaultHealthCare();
    const sampleBH = getDefaultBadHabits();
    setHabits(sampleH);
    setFitness(sampleF);
    setNutrition(sampleN);
    setHealthcare(sampleHC);
    setBadHabits(sampleBH);
    saveMyHabits((me || OWNER).uid, sampleH);
    saveFitnessState(sampleF);
    saveNutritionState(sampleN);
    saveHealthCareState(sampleHC);
    saveBadHabitsState(sampleBH);
    notify("Starter habits, Fitness, Diet & Vitals loaded!");
  }, [me, notify]);

  const join = (name, avatar, color) => {
    let u = getUsers();
    if (u.find((x) => x.name.toLowerCase() === name.toLowerCase())) {
      notify("Name taken — try another!");
      return;
    }
    const user = {
      uid: mkUID(name),
      name,
      avatar,
      color,
      bio: "",
      createdAt: todayStr(),
      isOwner: false
    };
    u = [...u, user];
    saveUsers(u);
    saveSession(user);
    addFeed({
      id: Date.now(),
      uid: user.uid,
      name,
      avatar,
      color,
      action: "joined",
      ts: tsNow()
    });
    const sampleH = getSampleHabits();
    saveMyHabits(user.uid, sampleH);
    setMe(user);
    setHabits(sampleH);
    refresh();
    setScreen("app");
    notify(`Welcome, ${name}!`);
  };

  const toggleLike = () => {
    if (!me) return;
    const was = likes.likedBy?.includes(me.uid);
    const nl = {
      count: was ? likes.count - 1 : likes.count + 1,
      likedBy: was ? likes.likedBy.filter((x) => x !== me.uid) : [...(likes.likedBy || []), me.uid]
    };
    setLikes(nl);
    saveLikes(nl);
    if (!was) notify("Thanks for supporting Fitness and Habitrackzz!");
  };

  if (screen === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 12,
          background: "var(--bg)"
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
            border: "2.5px solid rgba(234, 88, 12, 0.25)",
            borderTopColor: "#ea580c",
            borderRadius: "50%",
            animation: "htSpin 0.7s linear infinite"
          }}
        />
        <div style={{ fontSize: 13, color: "var(--txm)", fontWeight: 600 }}>
          Launching {APP_CONFIG.brand.name}…
        </div>
      </div>
    );
  }

  if (screen === "join") {
    return <JoinScreen onJoin={join} users={users} mode={mode} toggleMode={toggleMode} />;
  }

  return (
    <MainApp
      me={me}
      setMe={setMe}
      users={users}
      feed={feed}
      likes={likes}
      habits={habits}
      fitness={fitness}
      mode={mode}
      toggleMode={toggleMode}
      logHabit={logHabit}
      addHabit={addHabit}
      deleteHabit={deleteHabit}
      toggleLike={toggleLike}
      onAddSteps={handleAddSteps}
      onSelectWorkout={handleSelectWorkout}
      onFinishSet={handleFinishSet}
      onCompleteAllToday={completeAllToday}
      agentConfig={agentConfig}
      onUpdateAgentConfig={handleUpdateAgentConfig}
      agentTraces={agentTraces}
      onAddAgentTrace={handleAddAgentTrace}
      onClearAgentTraces={handleClearAgentTraces}
      reminders={reminders}
      onSaveReminder={handleSaveReminder}
      onToggleReminder={handleToggleReminder}
      onDeleteReminder={handleDeleteReminder}
      activeAlarm={activeAlarm}
      onDismissAlarm={() => setActiveAlarm(null)}
      onSnoozeAlarm={handleSnoozeAlarm}
      onTestAlarm={triggerAlarm}
      quizResult={quizResult}
      onSaveQuizResult={handleSaveQuizResult}
      hydration={hydration}
      nutrition={nutrition}
      healthcare={healthcare}
      onSetDietGoal={handleSetDietGoal}
      onAddMeal={handleAddMeal}
      onDeleteMeal={handleDeleteMeal}
      onUpdateBodyMetrics={handleUpdateBodyMetrics}
      onLogVitals={handleLogVitals}
      onToggleSupplement={handleToggleSupplement}
      onAddSupplement={handleAddSupplement}
      onDeleteSupplement={handleDeleteSupplement}
      badHabits={badHabits}
      personalChat={personalChat}
      publicChat={publicChat}
      onUpdateBadHabit={handleUpdateBadHabit}
      onAddBadHabit={handleAddBadHabit}
      onDeleteBadHabit={handleDeleteBadHabit}
      onSendPersonalMsg={handleSendPersonalMsg}
      onSendPublicMsg={handleSendPublicMsg}
      onClearPersonalChat={handleClearPersonalChat}
      onExecuteChatAction={handleExecuteChatAction}
      onUpdateHydration={handleUpdateHydration}
      onToggleHydration={handleToggleHydration}
      onLogWater={handleLogWater}
      onUndoWater={() => handleRemoveWaterEntry(null)}
      onDeleteWaterLog={handleRemoveWaterEntry}
      onResetTodayWater={handleResetTodayWater}
      onTestWaterAlert={() => triggerWaterReminder(hydrationRef.current)}
      initialCoachSubTab={initialCoachSubTab}
      onClearInitialCoachSubTab={() => setInitialCoachSubTab(null)}
      toast={toast}
      notify={notify}
      page={page}
      setPage={setPage}
      onResetSample={resetSampleData}
      canInstall={!!installPrompt}
      onInstall={handleInstall}
    />
  );
}
