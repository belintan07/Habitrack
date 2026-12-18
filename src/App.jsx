import React, { useState, useEffect, useCallback, useRef } from "react";
import JoinScreen from "./components/auth/JoinScreen";
import MainApp from "./components/layout/MainApp";
import { APP_CONFIG } from "./config/appConfig";
import { OWNER, applyTheme } from "./constants/appConstants";
import { todayStr, tsNow, mkUID, calcStreak } from "./utils/dateUtils";
import { DAY_META, playTone } from "./utils/wellnessUtils";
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
  getWorkshopProgress,
  saveWorkshopProgress,
  getReminders,
  saveReminders,
  getQuizResult,
  saveQuizResult
} from "./utils/storageUtils";

const VALID_TABS = new Set([
  "dashboard",
  "fitness",
  "habits",
  "coach",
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
  const [workshopProgress, setWorkshopProgress] = useState(() => getWorkshopProgress());
  const [reminders, setReminders] = useState(() => getReminders());
  const [quizResult, setQuizResult] = useState(() => getQuizResult());
  const [activeAlarm, setActiveAlarm] = useState(null);
  const firedMinuteRef = useRef("");
  const remindersRef = useRef(reminders);
  remindersRef.current = reminders;
  const [page, setPage] = useState(() => {
    try {
      const tab = new URLSearchParams(window.location.search).get("tab");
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

  const handleToggleWorkshopModule = useCallback((modId) => {
    setWorkshopProgress((prev) => {
      const next = { ...prev, [modId]: !prev[modId] };
      saveWorkshopProgress(next);
      return next;
    });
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
    notify(`Snoozed "${snoozed.label}" for 5 minutes.`);
    setTimeout(() => {
      triggerAlarm(snoozed);
    }, 5 * 60 * 1000);
  }, [activeAlarm, notify, triggerAlarm]);

  const handleSaveQuizResult = useCallback((res) => {
    setQuizResult(res);
    saveQuizResult(res);
  }, []);

  const resetSampleData = useCallback(() => {
    const sampleH = getSampleHabits();
    const sampleF = getDefaultFitness();
    setHabits(sampleH);
    setFitness(sampleF);
    saveMyHabits((me || OWNER).uid, sampleH);
    saveFitnessState(sampleF);
    notify("Starter habits & Fitness metrics loaded!");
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
      workshopProgress={workshopProgress}
      onToggleWorkshopModule={handleToggleWorkshopModule}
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
