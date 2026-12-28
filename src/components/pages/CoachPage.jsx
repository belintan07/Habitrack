import React, { useState, useEffect, useCallback, useMemo } from "react";
import { calculateWellnessScores, formatTime12h } from "../../utils/wellnessUtils";
import VoiceTrainer from "../coach/VoiceTrainer";
import WellnessQuiz from "../coach/WellnessQuiz";
import BreathAnalyzer from "../coach/BreathAnalyzer";
import ReminderScheduler from "../coach/ReminderScheduler";
import WaterReminder from "../coach/WaterReminder";
import Icon from "../common/Icon";

export default function CoachPage({
  me,
  habits,
  fitness,
  doneToday,
  mode,
  toggleMode,
  agentConfig,
  addHabit,
  logHabit,
  onCompleteAllToday,
  onAddSteps,
  onSelectWorkout,
  onFinishSet,
  setPage,
  reminders,
  onSaveReminder,
  onToggleReminder,
  onDeleteReminder,
  onTestAlarm,
  quizResult,
  onSaveQuizResult,
  hydration,
  onUpdateHydration,
  onToggleHydration,
  onLogWater,
  onUndoWater,
  onDeleteWaterLog,
  onResetTodayWater,
  onTestWaterAlert,
  initialSubTab = "trainer",
  onClearInitialSubTab,
  notify
}) {
  const [subTab, setSubTab] = useState(initialSubTab || "trainer");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [justCompletedQuiz, setJustCompletedQuiz] = useState(false);
  const [reminderPreset, setReminderPreset] = useState(null);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
      if (onClearInitialSubTab) onClearInitialSubTab();
    }
  }, [initialSubTab]);

  // Cancel lingering speech when unmounting Coach page
  useEffect(() => {
    return () => {
      try {
        if (typeof window !== "undefined" && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    };
  }, []);

  const speak = useCallback((text, rate = 1.02) => {
    try {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = rate;
      utter.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const preferred =
        voices.find((v) => /en-IN|en-US|en-GB/i.test(v.lang) && /natural|google|samantha|microsoft|aria/i.test(v.name)) ||
        voices.find((v) => /en/i.test(v.lang));
      if (preferred) utter.voice = preferred;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis restrictions gracefully
    }
  }, []);

  const scores = useMemo(
    () =>
      calculateWellnessScores(quizResult?.answers || { stress: "unsure" }, {
        doneToday,
        totalHabits: habits.length,
        steps: fitness.steps
      }),
    [quizResult, doneToday, habits.length, fitness.steps]
  );

  const handleQuizComplete = (res) => {
    onSaveQuizResult(res);
    setJustCompletedQuiz(true);
    setSubTab("analyzer");
    notify(`Quiz done! Trivia score: ${res.triviaScore}/${res.triviaTotal}`);
  };

  const handleAddRecommendedHabit = (rec) => {
    const exists = habits.some((h) => h.name.toLowerCase() === rec.name.toLowerCase());
    if (exists) {
      notify(`"${rec.name}" is already in your habit tracker!`);
      return;
    }
    addHabit(rec.name, rec.icon, rec.color, rec.duration, rec.freq);
  };

  const handleStartReminder = (rec) => {
    setReminderPreset({ activity: rec.activity, defaultTime: rec.defaultTime });
    setSubTab("reminders");
  };

  const activeRemindersCount = reminders.filter((r) => r.enabled).length;

  return (
    <div style={{ padding: "20px 24px 40px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 18
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#38bdf8", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            Voice Trainer · Quiz · Breath Gauge · Alarms
          </div>
          <h1 style={{ fontSize: "clamp(24px, 3.6vw, 32px)", fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px", lineHeight: 1.1 }}>
            Coach &amp; Wellness Studio
          </h1>
          <p style={{ fontSize: 12.5, color: "var(--txs)", marginTop: 5 }}>
            Stress score: <strong style={{ color: scores.tier.color }}>{scores.stress}%</strong> · {activeRemindersCount} active alarm{activeRemindersCount === 1 ? "" : "s"}
            {reminders[0] ? ` (next: ${reminders[0].label} ${formatTime12h(reminders[0].time)})` : ""}
          </p>
        </div>

        <button
          onClick={() => setVoiceEnabled((v) => !v)}
          className="ht-btn sm"
        >
          <Icon name={voiceEnabled ? "volume" : "volumeOff"} size={14} />
          {voiceEnabled ? "Trainer Voice On" : "Trainer Voice Off"}
        </button>
      </div>

      {/* Sub-Navigation Pills */}
      <div
        style={{
          display: "inline-flex",
          gap: 4,
          padding: 4,
          borderRadius: 999,
          background: "var(--bgr)",
          border: "1px solid var(--bd)",
          marginBottom: 20,
          flexWrap: "wrap"
        }}
      >
        {[
          { id: "trainer", label: "Voice Trainer", icon: "mic" },
          { id: "water", label: "Water Reminder", icon: "droplet" },
          { id: "quiz", label: "Quiz Challenge", icon: "sparkles" },
          { id: "analyzer", label: "Breath & Gauge", icon: "wind" },
          { id: "reminders", label: "Reminders & Clock", icon: "bell" }
        ].map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 15px",
                borderRadius: 999,
                border: "none",
                background: active ? "linear-gradient(135deg, #0284c7, #06b6d4)" : "transparent",
                color: active ? "#fff" : "var(--txs)",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              <Icon name={t.icon} size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "trainer" && (
        <VoiceTrainer
          me={me}
          habits={habits}
          fitness={fitness}
          mode={mode}
          toggleMode={toggleMode}
          agentConfig={agentConfig}
          addHabit={addHabit}
          logHabit={logHabit}
          onCompleteAllToday={onCompleteAllToday}
          onAddSteps={onAddSteps}
          onSelectWorkout={onSelectWorkout}
          onFinishSet={onFinishSet}
          setPage={setPage}
          onOpenCoachTab={setSubTab}
          onQuickSaveReminder={onSaveReminder}
          voiceEnabled={voiceEnabled}
          setVoiceEnabled={setVoiceEnabled}
          speak={speak}
          notify={notify}
        />
      )}

      {subTab === "quiz" && (
        <WellnessQuiz
          onComplete={handleQuizComplete}
          onSkip={() => setSubTab("analyzer")}
          speak={speak}
          voiceEnabled={voiceEnabled}
        />
      )}

      {subTab === "analyzer" && (
        <BreathAnalyzer
          scores={scores}
          justCompletedQuiz={justCompletedQuiz}
          onClearJustCompleted={() => setJustCompletedQuiz(false)}
          onStartReminder={handleStartReminder}
          onAddRecommendedHabit={handleAddRecommendedHabit}
          onRetakeQuiz={() => setSubTab("quiz")}
          voiceEnabled={voiceEnabled}
          speak={speak}
        />
      )}

      {subTab === "water" && (
        <WaterReminder
          hydration={hydration}
          onUpdateHydration={onUpdateHydration}
          onToggleHydration={onToggleHydration}
          onLogWater={onLogWater}
          onUndoWater={onUndoWater}
          onDeleteWaterLog={onDeleteWaterLog}
          onResetTodayWater={onResetTodayWater}
          onTestWaterAlert={onTestWaterAlert}
          notify={notify}
        />
      )}

      {subTab === "reminders" && (
        <ReminderScheduler
          reminders={reminders}
          onSaveReminder={onSaveReminder}
          onToggleReminder={onToggleReminder}
          onDeleteReminder={onDeleteReminder}
          onTestAlarm={onTestAlarm}
          onOpenWater={() => setSubTab("water")}
          initialPreset={reminderPreset}
          notify={notify}
        />
      )}
    </div>
  );
}
