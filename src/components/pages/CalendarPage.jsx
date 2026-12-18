import React, { useState } from "react";
import { MONTHS, MDAYS, YEAR } from "../../constants/appConstants";
import { todayStr } from "../../utils/dateUtils";
import Icon from "../common/Icon";

export default function CalendarPage({ habits = [], setPage }) {
  const [selectedHabitId, setSelectedHabitId] = useState(habits[0]?.id || 1);
  const activeHabit = habits.find((h) => h.id === selectedHabitId) || habits[0];

  const totalLogged = activeHabit ? Object.keys(activeHabit.logs || {}).length : 0;
  const consistencyRate = Math.round((totalLogged / 365) * 100);

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#f59e0b", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            365-Day Matrix Visualizer
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px" }}>
            Discipline Calendar — {YEAR}
          </h1>
        </div>
        <button onClick={() => setPage("habits")} className="ht-btn sm">
          <Icon name="target" size={14} /> Back to Habits
        </button>
      </div>

      {/* Habit Selector */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10, marginBottom: 18 }}>
        {habits.map((h) => {
          const isSelected = activeHabit?.id === h.id;
          return (
            <button
              key={h.id}
              onClick={() => setSelectedHabitId(h.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 999,
                border: isSelected ? "1.5px solid #ea580c" : "1px solid var(--bd)",
                background: isSelected ? "rgba(234, 88, 12, 0.14)" : "var(--bgc)",
                color: isSelected ? "#ea580c" : "var(--tx)",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap"
              }}
            >
              <span>{h.icon || "🎯"}</span>
              <span>{h.name}</span>
            </button>
          );
        })}
      </div>

      {/* Matrix */}
      <div className="ht-card" style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>{activeHabit?.icon || "🎯"}</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--tx)" }}>
                {activeHabit?.name || "Habit Tracking"}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--txm)" }}>
                {totalLogged} days logged in {YEAR} · {consistencyRate}% annual consistency
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--txs)" }}>
            <span>Open</span>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--bgr)", border: "1px solid var(--bd)" }} />
            <div style={{ width: 10, height: 10, borderRadius: 2, background: activeHabit?.color || "#10b981" }} />
            <span>Logged</span>
          </div>
        </div>

        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <div style={{ minWidth: 640 }}>
            <div style={{ display: "grid", gridTemplateColumns: "36px repeat(31, 1fr)", gap: 3, marginBottom: 6 }}>
              <div />
              {Array.from({ length: 31 }, (_, i) => (
                <div key={i} style={{ fontSize: 8.5, color: "var(--txm)", textAlign: "center", fontWeight: 700 }}>
                  {i + 1}
                </div>
              ))}
            </div>
            {MONTHS.map((mon, mi) => (
              <div key={mon} style={{ display: "grid", gridTemplateColumns: "36px repeat(31, 1fr)", gap: 3, marginBottom: 3, alignItems: "center" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "var(--txm)" }}>{mon}</div>
                {Array.from({ length: 31 }, (_, di) => {
                  if (di >= MDAYS[mi]) return <div key={di} style={{ height: 13, opacity: 0 }} />;
                  const dStr = `${YEAR}-${String(mi + 1).padStart(2, "0")}-${String(di + 1).padStart(2, "0")}`;
                  const isDone = !!activeHabit?.logs?.[dStr];
                  const isToday = dStr === todayStr();
                  return (
                    <div
                      key={di}
                      title={`${mon} ${di + 1}, ${YEAR}: ${isDone ? "Completed" : "Not logged"}`}
                      style={{
                        height: 13,
                        borderRadius: 3,
                        background: isDone ? activeHabit?.color || "#10b981" : "var(--bgr)",
                        border: isToday ? "1.5px solid #ea580c" : "1px solid var(--bd)",
                        opacity: isDone ? 1 : 0.65
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
