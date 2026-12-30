import React from "react";
import { localDateKey } from "../utils/storageMigration.js";

export default function WeeklyHeatmap({ habits = [], days = 28 }) {
  const totalHabits = Math.max(1, habits.length);
  const cells = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = localDateKey(d);
    const done = habits.filter((h) => h.logs?.[key]).length;
    const ratio = done / totalHabits;
    cells.push({
      key,
      label: d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
      done,
      total: habits.length,
      ratio,
      isToday: i === 0
    });
  }

  const cellColor = (ratio) => {
    if (ratio <= 0) return "var(--surface-elevated)";
    if (ratio < 0.34) return "#8B0A1E";
    if (ratio < 0.67) return "#C8102E";
    if (ratio < 1) return "#E11D3B";
    return "#D4AF37";
  };

  const completedDays = cells.filter((c) => c.done > 0).length;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
            Consistency Heatmap
          </div>
          <div className="text-sm font-semibold text-[var(--text)] mt-0.5 tabular-nums">
            {completedDays}/{days} active days
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]" aria-hidden="true">
          <span>Rest</span>
          {[0, 0.25, 0.5, 0.8, 1].map((r) => (
            <span
              key={r}
              className="w-3 h-3 rounded-[3px] border border-[var(--border)]"
              style={{ backgroundColor: cellColor(r) }}
            />
          ))}
          <span>100%</span>
        </div>
      </div>

      <div
        role="img"
        aria-label={`Habit consistency heatmap across the last ${days} days, ${completedDays} active days logged.`}
        className="grid grid-cols-7 gap-2"
      >
        {cells.map((c) => (
          <div
            key={c.key}
            title={`${c.label}: ${c.done}/${c.total} habits`}
            aria-label={`${c.label}: ${c.done} of ${c.total} habits completed`}
            className={`aspect-square rounded-md border transition-transform hover:scale-105 ${
              c.isToday ? "border-gold ring-1 ring-gold" : "border-[var(--border)]"
            }`}
            style={{ backgroundColor: cellColor(c.ratio) }}
          />
        ))}
      </div>
    </div>
  );
}
