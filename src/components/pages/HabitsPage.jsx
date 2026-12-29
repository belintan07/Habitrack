import React, { useState } from "react";
import { SUGGEST, PALETTE, EMOJIS } from "../../constants/appConstants";
import { calcStreak, getWeekDays } from "../../utils/dateUtils";
import Icon from "../common/Icon";

export default function HabitsPage({
  habits,
  me,
  t,
  logHabit,
  addHabit,
  deleteHabit,
  doneToday,
  setPage,
  onOpenCalendar
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [selSug, setSelSug] = useState(null);
  const [customName, setName] = useState("");
  const [selIcon, setIcon] = useState("🎯");
  const [selColor, setColor] = useState(me?.color || "#ea580c");
  const [selTab, setSelTab] = useState("suggested");

  const weekDays = getWeekDays(new Date());

  const save = () => {
    const n = customName.trim() || selSug?.name;
    if (!n) return;
    addHabit(n, selIcon, selColor, selSug?.duration || "20 mins", selSug?.freq || "Daily");
    setShowAdd(false);
    setSelSug(null);
    setName("");
    setColor(me?.color || "#ea580c");
  };

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1080, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: 18,
          flexWrap: "wrap",
          gap: 12
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            Micro-Habit Tracker
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px" }}>
            My Habits
          </h1>
          <div style={{ fontSize: 12.5, color: "var(--txm)", marginTop: 4 }}>
            {habits.length} habits · {doneToday} done today
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            className="ht-btn sm"
            onClick={() => setPage("badhabits")}
            style={{ borderColor: "rgba(239,68,68,0.45)", color: "#f87171" }}
          >
            <Icon name="shield" size={14} /> Bad Habit AI Lab
          </button>
          <button className="ht-btn sm" onClick={() => setPage("calendar")}>
            <Icon name="calendar" size={14} /> 365 Matrix
          </button>
          <button className="ht-btn sm" onClick={() => setPage("progress")}>
            <Icon name="chart" size={14} /> Analytics
          </button>
          <button className="ht-btn sm vi" onClick={() => setPage("agent")}>
            <Icon name="bot" size={14} /> AI Agent
          </button>
          <button className="ht-btn sm pr" onClick={() => setShowAdd((v) => !v)}>
            <Icon name="plus" size={14} /> Add Habit
          </button>
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="ht-card ht-in" style={{ marginBottom: 16, borderColor: "rgba(234, 88, 12, 0.45)" }}>
          <div style={{ display: "flex", background: "var(--bgr)", borderRadius: 999, padding: 3, marginBottom: 12, gap: 3 }}>
            {["suggested", "custom"].map((t2) => (
              <button
                key={t2}
                onClick={() => setSelTab(t2)}
                style={{
                  flex: 1,
                  padding: "7px",
                  borderRadius: 999,
                  border: "none",
                  background: selTab === t2 ? "var(--bgc)" : "transparent",
                  color: selTab === t2 ? "var(--tx)" : "var(--txm)",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {t2 === "suggested" ? "Suggested Habits" : "Custom Habit"}
              </button>
            ))}
          </div>

          {selTab === "suggested" ? (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {SUGGEST.map((s) => (
                <button
                  key={s.name}
                  onClick={() => {
                    setSelSug(s);
                    setName(s.name);
                    setIcon(s.icon);
                  }}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: "pointer",
                    border: `1.5px solid ${selSug?.name === s.name ? "#ea580c" : "var(--bd)"}`,
                    background: selSug?.name === s.name ? "rgba(234, 88, 12, 0.14)" : "var(--bgr)",
                    color: "var(--tx)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5
                  }}
                >
                  {s.icon} {s.name}
                </button>
              ))}
            </div>
          ) : (
            <div>
              <input
                className="ht-inp"
                placeholder="Habit name (e.g. Evening Walk 20 mins)"
                value={customName}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                style={{ marginBottom: 10 }}
              />
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {EMOJIS.map((em) => (
                  <button
                    key={em}
                    onClick={() => setIcon(em)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      fontSize: 17,
                      border: `2px solid ${selIcon === em ? "#ea580c" : "var(--bd)"}`,
                      background: "var(--bgr)",
                      cursor: "pointer"
                    }}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {PALETTE.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={`Select color ${c}`}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  border: "none",
                  background: c,
                  cursor: "pointer",
                  outline: selColor === c ? `3px solid ${c}` : "3px solid transparent",
                  outlineOffset: 2
                }}
              />
            ))}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="ht-btn sm"
              onClick={() => {
                setShowAdd(false);
                setSelSug(null);
              }}
            >
              Cancel
            </button>
            <button className="ht-btn sm pr" style={{ flex: 1, justifyContent: "center" }} onClick={save}>
              Save Habit
            </button>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="ht-card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
          <div className="ht-fd" style={{ fontSize: 20, fontWeight: 700, color: "var(--tx)", marginBottom: 8 }}>
            No habits yet
          </div>
          <p style={{ color: "var(--txs)", marginBottom: 16, fontSize: 13.5 }}>Start your discipline streak today.</p>
          <button className="ht-btn pr" onClick={() => setShowAdd(true)}>
            + Create First Habit
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 14 }}>
          {habits.map((hab, i) => {
            const done = !!hab.logs?.[t];
            const streak = calcStreak(hab.logs);
            const days = Object.keys(hab.logs || {}).length;
            return (
              <div
                key={hab.id}
                className="ht-card fh-card-lift ht-up"
                style={{
                  borderLeft: `3px solid ${hab.color || "#ea580c"}`,
                  animationDelay: `${i * 45}ms`,
                  background: done ? `linear-gradient(135deg, ${hab.color || "#10b981"}18, var(--bgc))` : "var(--bgc)"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ fontSize: 22 }}>{hab.icon || "🎯"}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--tx)" }}>{hab.name}</div>
                    <div style={{ fontSize: 11, color: "var(--txm)" }}>
                      {hab.duration || "Daily"} · {hab.freq || "Daily"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <button
                      className={done ? "ht-btn sm" : "ht-btn sm pr"}
                      onClick={() => logHabit(hab.id, t)}
                      style={{ minWidth: 68, justifyContent: "center" }}
                    >
                      {done ? "✓ Done" : "Log"}
                    </button>
                    <button
                      onClick={() => onOpenCalendar(hab)}
                      className="ht-btn sm"
                      style={{ padding: "5px 8px", fontSize: 10.5 }}
                      title="Open 365-day calendar"
                    >
                      365
                    </button>
                    <button
                      onClick={() => deleteHabit(hab.id)}
                      aria-label={`Delete ${hab.name}`}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--txm)",
                        cursor: "pointer",
                        padding: 4
                      }}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  </div>
                </div>

                {/* Interactive Week Strip */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5, marginBottom: 12 }}>
                  {weekDays.map((wd) => {
                    const isDone = !!hab.logs?.[wd.dateStr];
                    return (
                      <button
                        key={wd.dateStr}
                        onClick={() => logHabit(hab.id, wd.dateStr)}
                        title={wd.dateStr}
                        style={{
                          height: 22,
                          borderRadius: 6,
                          fontSize: 9,
                          fontWeight: 700,
                          border: wd.isToday ? `1.5px solid ${hab.color || "#ea580c"}` : "1px solid var(--bd)",
                          background: isDone ? hab.color || "#10b981" : "var(--bgr)",
                          color: isDone ? "#fff" : "var(--txm)",
                          cursor: "pointer"
                        }}
                      >
                        {wd.name[0]}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "flex", gap: 22 }}>
                  {[
                    { l: "Total Days", v: days, c: hab.color || "#ea580c" },
                    { l: "Streak", v: `${streak}d`, c: "#f59e0b" },
                    { l: "Today", v: done ? "Done" : "Open", c: done ? "#10b981" : "var(--txm)" }
                  ].map((s) => (
                    <div key={s.l}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: s.c, fontVariantNumeric: "tabular-nums" }}>{s.v}</div>
                      <div style={{ fontSize: 9.5, color: "var(--txm)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3 }}>
                        {s.l}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
