import React, { useState, useCallback } from "react";
import { useApp } from "../context/AppContext.jsx";
import {
  getBadHabitsState,
  saveBadHabitsState,
  getPersonalChat,
  savePersonalChat,
  getPublicChat,
  savePublicChat,
  getNutritionState,
  getHealthCareState,
  getFitnessState
} from "../utils/storageUtils.js";
import BadHabitsPage from "../components/pages/BadHabitsPage.jsx";

export default function BadHabitsLabPage() {
  const { habits, xp, notify } = useApp();
  const [badHabits, setBadHabits] = useState(() => getBadHabitsState());
  const [personalMsgs, setPersonalMsgs] = useState(() => getPersonalChat());
  const [publicMsgs, setPublicMsgs] = useState(() => getPublicChat());
  const [nutrition] = useState(() => getNutritionState());
  const [healthcare] = useState(() => getHealthCareState());
  const [fitness] = useState(() => getFitnessState());

  const me = { name: `Athlete Lv.${xp.level}`, avatar: "⚡", color: "#C8102E", uid: "athlete-local" };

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
      notify(`Tracking "${newItem.name}"`);
    },
    [notify]
  );

  const handleDeleteBadHabit = useCallback((id) => {
    setBadHabits((prev) => {
      const next = prev.filter((h) => h.id !== id);
      saveBadHabitsState(next);
      return next;
    });
  }, []);

  const handleSendPersonalMsg = useCallback((msg) => {
    setPersonalMsgs((prev) => {
      const next = [...prev, msg].slice(-60);
      savePersonalChat(next);
      return next;
    });
  }, []);

  const handleSendPublicMsg = useCallback((msg) => {
    setPublicMsgs((prev) => {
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
        author: "Habitrack Personal AI",
        text: "Chat cleared. Ask me to calculate your bad-habit risk, yearly cost, or type \"Cut Scrolling by 50%\".",
        tier: { label: "Not Bad", color: "#38bdf8" },
        ts: new Date().toISOString()
      }
    ];
    setPersonalMsgs(initial);
    savePersonalChat(initial);
  }, []);

  const handleExecuteChatAction = useCallback(
    (action) => {
      if (!action) return;
      if (action.type === "set_reduction") {
        handleUpdateBadHabit(action.id, { reductionPct: action.pct });
        notify(`Updated target reduction to ${action.pct}%`);
      } else if (action.type === "clean_day") {
        setBadHabits((prev) => {
          const next = prev.map((h) => (h.id === action.id ? { ...h, cleanDays: (h.cleanDays || 0) + 1 } : h));
          saveBadHabitsState(next);
          return next;
        });
        notify("Logged clean day!");
      }
    },
    [handleUpdateBadHabit, notify]
  );

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/50 p-1 sm:p-2">
      <BadHabitsPage
        me={me}
        badHabits={badHabits}
        habits={habits}
        nutrition={nutrition}
        healthcare={healthcare}
        fitness={fitness}
        personalMsgs={personalMsgs}
        publicMsgs={publicMsgs}
        onUpdateBadHabit={handleUpdateBadHabit}
        onAddBadHabit={handleAddBadHabit}
        onDeleteBadHabit={handleDeleteBadHabit}
        onSendPersonalMsg={handleSendPersonalMsg}
        onSendPublicMsg={handleSendPublicMsg}
        onClearPersonalChat={handleClearPersonalChat}
        onExecuteChatAction={handleExecuteChatAction}
        notify={notify}
      />
    </div>
  );
}
