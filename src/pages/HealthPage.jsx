import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import {
  getNutritionState,
  saveNutritionState,
  getHealthCareState,
  saveHealthCareState,
  getHydrationState
} from "../utils/storageUtils.js";
import { todayStr } from "../utils/dateUtils.js";
import HealthCarePage from "../components/pages/HealthCarePage.jsx";

export default function HealthPage() {
  const { notify } = useApp();
  const navigate = useNavigate();
  const [nutrition, setNutrition] = useState(() => getNutritionState());
  const [healthcare, setHealthcare] = useState(() => getHealthCareState());
  const [hydration] = useState(() => getHydrationState());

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
      const item = { id: `meal-${Date.now()}`, ...meal, ts: new Date().toISOString() };
      setNutrition((prev) => {
        const list = prev.mealsByDate?.[today] || [];
        const next = { ...prev, mealsByDate: { ...(prev.mealsByDate || {}), [today]: [item, ...list] } };
        saveNutritionState(next);
        return next;
      });
      notify(`Logged ${item.name}`);
    },
    [notify]
  );

  const handleDeleteMeal = useCallback((id) => {
    const today = todayStr();
    setNutrition((prev) => {
      const list = (prev.mealsByDate?.[today] || []).filter((m) => m.id !== id);
      const next = { ...prev, mealsByDate: { ...(prev.mealsByDate || {}), [today]: list } };
      saveNutritionState(next);
      return next;
    });
  }, []);

  const handleUpdateBodyMetrics = useCallback((patch) => {
    setHealthcare((prev) => {
      const next = { ...prev, ...patch };
      saveHealthCareState(next);
      return next;
    });
  }, []);

  const handleLogVitals = useCallback(
    (vitals) => {
      const entry = { id: `vit-${Date.now()}`, ...vitals, ts: new Date().toISOString() };
      setHealthcare((prev) => {
        const next = {
          ...prev,
          weightKg: Number(vitals.weightKg) || prev.weightKg,
          latestVitals: { ...prev.latestVitals, ...vitals },
          vitalsHistory: [entry, ...(prev.vitalsHistory || [])].slice(0, 30)
        };
        saveHealthCareState(next);
        return next;
      });
      notify("Vitals saved");
    },
    [notify]
  );

  const handleToggleSupplement = useCallback((supId) => {
    const today = todayStr();
    setHealthcare((prev) => {
      const dayLog = { ...(prev.supplementLogsByDate?.[today] || {}) };
      dayLog[supId] = !dayLog[supId];
      const next = {
        ...prev,
        supplementLogsByDate: { ...(prev.supplementLogsByDate || {}), [today]: dayLog }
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
      notify(`Added ${item.name}`);
    },
    [notify]
  );

  const handleDeleteSupplement = useCallback((supId) => {
    setHealthcare((prev) => {
      const next = { ...prev, supplements: (prev.supplements || []).filter((s) => s.id !== supId) };
      saveHealthCareState(next);
      return next;
    });
  }, []);

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/50 p-1 sm:p-2">
      <HealthCarePage
        nutrition={nutrition}
        healthcare={healthcare}
        hydration={hydration}
        onSetDietGoal={handleSetDietGoal}
        onAddMeal={handleAddMeal}
        onDeleteMeal={handleDeleteMeal}
        onUpdateBodyMetrics={handleUpdateBodyMetrics}
        onLogVitals={handleLogVitals}
        onToggleSupplement={handleToggleSupplement}
        onAddSupplement={handleAddSupplement}
        onDeleteSupplement={handleDeleteSupplement}
        onOpenCoach={(tab) => navigate(`/coach?tab=${encodeURIComponent(tab || "water")}`)}
        notify={notify}
      />
    </div>
  );
}
