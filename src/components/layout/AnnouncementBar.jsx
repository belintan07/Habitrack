import React from "react";
import { todayStr } from "../../utils/dateUtils";

export default function AnnouncementBar({
  doneToday = 0,
  totalHabits = 0,
  bestStreak = 0,
  steps = 0,
  stepsGoal = 10000,
  hydration,
  onNavigate
}) {
  const waterMl = hydration?.intakeByDate?.[todayStr()] || 0;
  const waterGoal = Math.max(500, hydration?.dailyGoalMl || 2500);
  const waterPct = Math.min(100, Math.round((waterMl / waterGoal) * 100));

  const items = [
    {
      icon: "🔥",
      label: `Best Streak: ${bestStreak} day${bestStreak === 1 ? "" : "s"} — Keep the momentum alive`,
      target: "habits"
    },
    {
      icon: "✅",
      label: `Today's Habits: ${doneToday}/${totalHabits} completed`,
      target: "habits"
    },
    {
      icon: "💧",
      label: `Hydration: ${waterMl.toLocaleString()} / ${waterGoal.toLocaleString()} ml (${waterPct}%)`,
      target: "water"
    },
    {
      icon: "👟",
      label: `Steps: ${steps.toLocaleString()} / ${stepsGoal.toLocaleString()}`,
      target: "fitness"
    },
    {
      icon: "🤖",
      label: "AI Wellness Coach ready — Ask for a custom workout or habit plan",
      target: "agent"
    }
  ];

  // Duplicate list for seamless infinite marquee loop
  const loopItems = [...items, ...items];

  return (
    <div className="fc-announcement-bar" role="region" aria-label="Live wellness highlights">
      <div className="fc-announcement-track">
        {loopItems.map((item, idx) => (
          <button
            key={`${item.target}-${idx}`}
            type="button"
            className="fc-announcement-item"
            onClick={() => onNavigate?.(item.target)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
            <span style={{ opacity: 0.45, marginLeft: 8 }}>✦</span>
          </button>
        ))}
      </div>
    </div>
  );
}
