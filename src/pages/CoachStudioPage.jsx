import React, { useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import {
  getFitnessState,
  saveFitnessState,
  getAgentConfig,
  getQuizResult,
  saveQuizResult,
  getHydrationState,
  saveHydrationState
} from "../utils/storageUtils.js";
import { todayStr } from "../utils/dateUtils.js";
import { playTone } from "../utils/wellnessUtils.js";
import CoachPage from "../components/pages/CoachPage.jsx";

const PAGE_ROUTE_MAP = {
  home: "/",
  overview: "/",
  habits: "/habits",
  workouts: "/workouts",
  fitness: "/workouts",
  metrics: "/metrics",
  health: "/health",
  healthcare: "/health",
  badhabits: "/bad-habits",
  coach: "/coach",
  achievements: "/achievements",
  settings: "/settings",
  brand: "/brand"
};

export default function CoachStudioPage() {
  const {
    habits,
    doneToday,
    prefs,
    setTheme,
    toggleHabit,
    addHabit,
    reminders,
    addReminder,
    toggleReminder,
    deleteReminder,
    xp,
    notify
  } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "trainer";

  const [fitness, setFitness] = useState(() => getFitnessState());
  const [agentConfig] = useState(() => getAgentConfig());
  const [quizResult, setQuizResult] = useState(() => getQuizResult());
  const [hydration, setHydration] = useState(() => getHydrationState());

  const me = { name: `Athlete Lv.${xp.level}`, avatar: "⚡", color: "#C8102E", uid: "athlete-local" };

  const setPage = useCallback(
    (key) => {
      navigate(PAGE_ROUTE_MAP[key] || "/");
    },
    [navigate]
  );

  const handleCompleteAllToday = useCallback(() => {
    const today = todayStr();
    habits.forEach((h) => {
      if (!h.logs?.[today]) toggleHabit(h.id, today);
    });
  }, [habits, toggleHabit]);

  const handleAddSteps = useCallback(
    (delta) => {
      setFitness((prev) => {
        const next = { ...prev, steps: Math.max(0, (prev.steps || 0) + Number(delta || 0)) };
        saveFitnessState(next);
        return next;
      });
      notify(`Updated steps (+${delta})`);
    },
    [notify]
  );

  const handleSelectWorkout = useCallback((workoutId) => {
    setFitness((prev) => {
      const next = { ...prev, activeWorkoutId: workoutId };
      saveFitnessState(next);
      return next;
    });
  }, []);

  const handleFinishSet = useCallback(() => {
    notify("Set logged — open Workouts for full set/rep checklist!");
  }, [notify]);

  const handleSaveReminder = useCallback(
    (rem) => {
      addReminder({
        label: rem.label || "Activity",
        time: rem.time || "12:30",
        days: Array.isArray(rem.days) ? rem.days : ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]
      });
    },
    [addReminder]
  );

  const handleTestAlarm = useCallback(
    (rem) => {
      playTone("alarm");
      notify(`Test alarm: ${rem?.label || "Activity"}`);
    },
    [notify]
  );

  const handleSaveQuizResult = useCallback((res) => {
    setQuizResult(res);
    saveQuizResult(res);
  }, []);

  const handleUpdateHydration = useCallback((patch) => {
    setHydration((prev) => {
      const next = { ...prev, ...patch };
      saveHydrationState(next);
      return next;
    });
  }, []);

  const handleToggleHydration = useCallback(() => {
    setHydration((prev) => {
      const enabled = !prev.enabled;
      const mins = Math.max(1, prev.intervalMinutes || 45);
      const next = {
        ...prev,
        enabled,
        snoozedUntil: null,
        nextTriggerAt: enabled ? Date.now() + mins * 60 * 1000 : null
      };
      saveHydrationState(next);
      return next;
    });
  }, []);

  const handleLogWater = useCallback(
    (amountMl) => {
      const today = todayStr();
      const amt = Math.max(25, Math.round(Number(amountMl) || hydration.cupSizeMl || 250));
      setHydration((prev) => {
        const prevMl = prev.intakeByDate?.[today] || 0;
        const entry = { id: `w-${Date.now()}`, amountMl: amt, ts: new Date().toISOString(), source: "manual" };
        const nextLogs = [entry, ...(prev.logsByDate?.[today] || [])];
        const next = {
          ...prev,
          intakeByDate: { ...(prev.intakeByDate || {}), [today]: prevMl + amt },
          logsByDate: { ...(prev.logsByDate || {}), [today]: nextLogs }
        };
        saveHydrationState(next);
        return next;
      });
      playTone("water");
      notify(`Logged +${amt} ml water`);
    },
    [hydration.cupSizeMl, notify]
  );

  const handleDeleteWaterLog = useCallback((entryId) => {
    const today = todayStr();
    setHydration((prev) => {
      const list = prev.logsByDate?.[today] || [];
      const idx = entryId ? list.findIndex((e) => e.id === entryId) : 0;
      if (idx === -1) return prev;
      const removed = list[idx];
      const nextList = list.filter((_, i) => i !== idx);
      const nextMl = Math.max(0, (prev.intakeByDate?.[today] || 0) - (removed?.amountMl || 0));
      const next = {
        ...prev,
        intakeByDate: { ...(prev.intakeByDate || {}), [today]: nextMl },
        logsByDate: { ...(prev.logsByDate || {}), [today]: nextList }
      };
      saveHydrationState(next);
      return next;
    });
  }, []);

  const handleResetTodayWater = useCallback(() => {
    const today = todayStr();
    setHydration((prev) => {
      const next = {
        ...prev,
        intakeByDate: { ...(prev.intakeByDate || {}), [today]: 0 },
        logsByDate: { ...(prev.logsByDate || {}), [today]: [] }
      };
      saveHydrationState(next);
      return next;
    });
    notify("Today's water counter reset");
  }, [notify]);

  const handleTestWaterAlert = useCallback(() => {
    playTone("water");
    notify(hydration.customMessage || "Hydration alert test!");
  }, [hydration.customMessage, notify]);

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/50 p-1 sm:p-2">
      <CoachPage
        me={me}
        habits={habits}
        fitness={fitness}
        doneToday={doneToday}
        mode={prefs.theme}
        toggleMode={() => setTheme(prefs.theme === "dark" ? "light" : "dark")}
        agentConfig={agentConfig}
        addHabit={(name, _icon, color, target) => addHabit({ name, color, target, category: "mobility", icon: "target", xp: 20 })}
        logHabit={toggleHabit}
        onCompleteAllToday={handleCompleteAllToday}
        onAddSteps={handleAddSteps}
        onSelectWorkout={handleSelectWorkout}
        onFinishSet={handleFinishSet}
        setPage={setPage}
        reminders={reminders}
        onSaveReminder={handleSaveReminder}
        onToggleReminder={toggleReminder}
        onDeleteReminder={deleteReminder}
        onTestAlarm={handleTestAlarm}
        quizResult={quizResult}
        onSaveQuizResult={handleSaveQuizResult}
        hydration={hydration}
        onUpdateHydration={handleUpdateHydration}
        onToggleHydration={handleToggleHydration}
        onLogWater={handleLogWater}
        onUndoWater={() => handleDeleteWaterLog(null)}
        onDeleteWaterLog={handleDeleteWaterLog}
        onResetTodayWater={handleResetTodayWater}
        onTestWaterAlert={handleTestWaterAlert}
        initialSubTab={initialTab}
        onClearInitialSubTab={() => {
          if (searchParams.has("tab")) setSearchParams({}, { replace: true });
        }}
        notify={notify}
      />
    </div>
  );
}
