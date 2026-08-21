import React from 'react';
import { MONTHS, MDAYS, YEAR } from '../../constants/appConstants';
import { todayStr } from '../../utils/dateUtils';

export default function CalendarModal({ habit, onClose }) {
  if (!habit) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.6)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16
      }}
      onClick={onClose}
    >
      <div
        className="ht-card ht-in"
        style={{ width: "100%", maxWidth: 540, maxHeight: "80vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div className="ht-fd" style={{ fontSize: 15, fontWeight: 700, color: "var(--tx)" }}>
            {habit.name} · {YEAR}
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "var(--bgr)",
              border: "1px solid var(--bd)",
              cursor: "pointer",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--txm)"
            }}
          >
            ✕
          </button>
        </div>
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <div style={{ minWidth: 380 }}>
            <div style={{ display: "grid", gridTemplateColumns: "28px repeat(31, 12px)", gap: 2, marginBottom: 4 }}>
              <div />
              {Array.from({ length: 31 }, (_, i) => (
                <div key={i} style={{ fontSize: 7, color: "var(--txm)", textAlign: "center", fontWeight: 700 }}>
                  {i + 1}
                </div>
              ))}
            </div>
            {MONTHS.map((mon, mi) => (
              <div key={mon} style={{ display: "grid", gridTemplateColumns: "28px repeat(31, 12px)", gap: 2, marginBottom: 2 }}>
                <div style={{ fontSize: 7, color: "var(--txm)", fontWeight: 700, display: "flex", alignItems: "center" }}>
                  {mon}
                </div>
                {Array.from({ length: 31 }, (_, di) => {
                  const valid = di < MDAYS[mi];
                  const key = `${YEAR}-${String(mi + 1).padStart(2, "0")}-${String(di + 1).padStart(2, "0")}`;
                  const done = habit.logs?.[key];
                  const isToday = key === todayStr();
                  return (
                    <div
                      key={di}
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 2,
                        cursor: valid ? "pointer" : "default",
                        background: !valid ? "transparent" : done ? habit.color : "var(--bgr)",
                        border: valid ? (isToday ? `2px solid ${habit.color}` : "1px solid var(--bd)") : "none"
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 10, fontSize: 11, color: "var(--txm)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: habit.color, display: "inline-block" }} />
            Logged
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: "var(--bgr)", border: "1px solid var(--bd)", display: "inline-block" }} />
            Missed
          </span>
        </div>
      </div>
    </div>
  );
}
