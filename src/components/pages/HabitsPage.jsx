import React, { useState } from 'react';
import CalendarModal from '../modals/CalendarModal';
import { SUGGEST, PALETTE, EMOJIS } from '../../constants/appConstants';
import { calcStreak } from '../../utils/dateUtils';

export default function HabitsPage({ habits, me, t, logHabit, addHabit, deleteHabit, doneToday }) {
  const [showAdd, setShowAdd] = useState(false);
  const [selSug, setSelSug] = useState(null);
  const [customName, setName] = useState("");
  const [selIcon, setIcon] = useState("🎯");
  const [selColor, setColor] = useState(me?.color || "#ea580c");
  const [selTab, setSelTab] = useState("suggested");
  const [calHabit, setCalHabit] = useState(null);

  const save = () => {
    const n = customName.trim() || selSug?.name;
    if (!n) return;
    addHabit(n, selIcon, selColor);
    setShowAdd(false);
    setSelSug(null);
    setName("");
    setColor(me?.color || "#ea580c");
  };

  return (
    <div style={{ padding: "14px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <div className="ht-fd" style={{ fontSize: 21, fontWeight: 700, color: "var(--tx)", letterSpacing: -0.5 }}>
            My Habits
          </div>
          <div style={{ fontSize: 12, color: "var(--txm)", marginTop: 2 }}>
            {habits.length} habits · {doneToday} done today
          </div>
        </div>
        <button className="ht-btn sm pr" onClick={() => setShowAdd((v) => !v)}>
          + Add
        </button>
      </div>

      {/* Calendar modal */}
      {calHabit && <CalendarModal habit={calHabit} onClose={() => setCalHabit(null)} />}

      {/* Add form */}
      {showAdd && (
        <div className="ht-card ht-in" style={{ marginBottom: 14, borderColor: "rgba(234, 88, 12, .35)" }}>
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
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer"
                }}
              >
                {t2 === "suggested" ? "💡 Suggested" : "✏️ Custom"}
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
                    padding: "5px 10px",
                    borderRadius: 999,
                    fontSize: 12,
                    cursor: "pointer",
                    border: `1.5px solid ${selSug?.name === s.name ? "#ea580c" : "var(--bd)"}`,
                    background: selSug?.name === s.name ? "rgba(234, 88, 12, .1)" : "transparent",
                    color: "var(--tx)",
                    display: "flex",
                    alignItems: "center",
                    gap: 4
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
                placeholder="Habit name"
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
                      width: 32,
                      height: 32,
                      borderRadius: 7,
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
              <div
                key={c}
                onClick={() => setColor(c)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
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
              Add Habit
            </button>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px" }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
          <div className="ht-fd" style={{ fontSize: 18, fontWeight: 700, color: "var(--tx)", marginBottom: 8 }}>
            No habits yet
          </div>
          <p style={{ color: "var(--txs)", marginBottom: 16, fontSize: 14 }}>Start your discipline journey</p>
          <button className="ht-btn pr" onClick={() => setShowAdd(true)}>
            + Create First Habit
          </button>
        </div>
      ) : (
        habits.map((hab, i) => {
          const done = hab.logs?.[t];
          const streak = calcStreak(hab.logs);
          const days = Object.keys(hab.logs || {}).length;
          return (
            <div
              key={hab.id}
              className="ht-card"
              style={{
                marginBottom: 10,
                borderLeft: `3px solid ${hab.color}`,
                animation: `htUp .3s ease ${i * 0.05}s both`,
                background: done ? `linear-gradient(135deg, ${hab.color}08, var(--bgc))` : "var(--bgc)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 19 }}>{hab.icon || "🎯"}</span>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: "var(--tx)" }}>{hab.name}</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                  <button
                    className="ht-btn sm"
                    onClick={() => logHabit(hab)}
                    style={{
                      minWidth: 66,
                      justifyContent: "center",
                      background: done ? "var(--bgr)" : "#ea580c",
                      borderColor: done ? "var(--bd)" : "#ea580c",
                      color: done ? "var(--tx)" : "#fff"
                    }}
                  >
                    {done ? "✓ Done" : "Log"}
                  </button>
                  <button
                    onClick={() => setCalHabit(hab)}
                    style={{
                      background: "none",
                      border: "1px solid var(--bd)",
                      color: "var(--txm)",
                      borderRadius: 6,
                      cursor: "pointer",
                      padding: "5px 8px",
                      fontSize: 10
                    }}
                  >
                    365
                  </button>
                  <button
                    onClick={() => deleteHabit(hab.id)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--txm)",
                      cursor: "pointer",
                      fontSize: 14,
                      padding: 3
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--txm)")}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 18 }}>
                {[
                  { l: "Days", v: days },
                  { l: "Streak", v: `${streak}🔥` },
                  { l: "Today", v: done ? "✓" : "—" }
                ].map((s) => (
                  <div key={s.l}>
                    <div style={{ fontSize: 17, fontWeight: 700, color: s.l === "Today" && done ? "#16a34a" : hab.color }}>
                      {s.v}
                    </div>
                    <div style={{ fontSize: 9, color: "var(--txm)", marginTop: 1, fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase" }}>
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
