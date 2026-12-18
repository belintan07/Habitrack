import React from "react";
import { calcStreak } from "../../utils/dateUtils";
import Icon from "../common/Icon";

export default function ProgressPage({ habits = [], fitness, setPage }) {
  const totalDays = habits.reduce((acc, h) => acc + Object.keys(h.logs || {}).length, 0);
  const bestStreak = habits.length ? Math.max(0, ...habits.map((h) => calcStreak(h.logs))) : 0;
  const consistencyScore = habits.length
    ? Math.min(100, Math.round((totalDays / (habits.length * 30)) * 100))
    : 0;

  const milestones = [
    { title: "First Step", desc: "Log your first habit", icon: "🌱", done: totalDays >= 1 },
    { title: "7-Day Momentum", desc: "Maintain 7 consecutive days", icon: "⚡", done: bestStreak >= 7 },
    { title: "14-Day Builder", desc: "Sustain a 14-day rhythm", icon: "🧠", done: bestStreak >= 14 },
    { title: "30-Day Master", desc: "Reach a 30-day unbroken streak", icon: "👑", done: bestStreak >= 30 },
    { title: "Century Club", desc: "Complete 100 total habit logs", icon: "🏆", done: totalDays >= 100 },
    { title: "Active Mover", desc: "Hit 8,000+ steps today", icon: "🏃", done: (fitness?.steps || 0) >= 8000 }
  ];

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            Analytics &amp; Milestones
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px" }}>
            Personal Progress
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setPage("habits")} className="ht-btn sm">
            <Icon name="target" size={14} /> Habits
          </button>
          <button onClick={() => setPage("calendar")} className="ht-btn sm pr">
            <Icon name="calendar" size={14} /> 365 Matrix
          </button>
        </div>
      </div>

      {/* Top Metrics Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 20 }}>
        {[
          { label: "30-Day Index", val: `${consistencyScore}%`, color: "#10b981", sub: "Across active habits" },
          { label: "Best Streak", val: `${bestStreak}d`, color: "#ea580c", sub: "Current active best" },
          { label: "Total Habit Logs", val: String(totalDays), color: "#3b82f6", sub: "All-time check-ins" },
          { label: "Steps Today", val: (fitness?.steps || 0).toLocaleString(), color: "#8b5cf6", sub: `${fitness?.calories || 0} kcal burned` }
        ].map((stat) => (
          <div key={stat.label} className="ht-card fh-card-lift">
            <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4 }}>
              {stat.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: stat.color, letterSpacing: "-0.6px", marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
              {stat.val}
            </div>
            <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 4 }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Habit Breakdown */}
      <div className="ht-card" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)", marginBottom: 16 }}>
          Habit Consistency Breakdown
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {habits.map((h) => {
            const count = Object.keys(h.logs || {}).length;
            const pct = Math.min(100, Math.round((count / 30) * 100));
            const streak = calcStreak(h.logs);
            return (
              <div key={h.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{h.icon || "🎯"}</span>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{h.name}</span>
                    <span style={{ fontSize: 11, color: "var(--txm)" }}>({h.duration || "Daily"})</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12 }}>
                    <span style={{ color: "#ea580c", fontWeight: 700 }}>🔥 {streak}d</span>
                    <span style={{ color: "var(--txm)" }}>{count} logs</span>
                    <span style={{ fontWeight: 800, color: "var(--tx)" }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ width: "100%", height: 8, background: "var(--bgr)", borderRadius: 999, overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${h.color || "#ea580c"}, #10b981)`,
                      borderRadius: 999,
                      transition: "width 0.45s ease"
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestones */}
      <div className="ht-card">
        <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)", marginBottom: 14 }}>
          Discipline Milestones
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12 }}>
          {milestones.map((m) => (
            <div
              key={m.title}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 14px",
                borderRadius: 12,
                background: m.done ? "rgba(16, 185, 129, 0.1)" : "var(--bgr)",
                border: m.done ? "1px solid rgba(16, 185, 129, 0.35)" : "1px solid var(--bd)"
              }}
            >
              <span style={{ fontSize: 24 }}>{m.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)" }}>{m.title}</div>
                <div style={{ fontSize: 11, color: "var(--txm)" }}>{m.desc}</div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 800, color: m.done ? "#10b981" : "var(--txm)" }}>
                {m.done ? "✓" : "Locked"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
