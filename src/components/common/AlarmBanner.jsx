import React from "react";
import { formatTime12h } from "../../utils/wellnessUtils";
import Icon from "./Icon";

export default function AlarmBanner({ alarm, onDismiss, onSnooze, onOpenCoach }) {
  if (!alarm) return null;

  return (
    <div
      className="ht-in fh-pulse-ring"
      role="alert"
      style={{
        position: "fixed",
        top: 74,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 180,
        width: "min(92vw, 440px)",
        padding: "14px 16px",
        borderRadius: 18,
        background: "linear-gradient(135deg, #0284c7, #0ea5e9)",
        border: "1.5px solid rgba(255,255,255,0.65)",
        color: "#fff",
        boxShadow: "0 20px 60px rgba(2, 132, 199, 0.55)",
        display: "flex",
        flexDirection: "column",
        gap: 10
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            flexShrink: 0
          }}
        >
          {alarm.icon || "🔔"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.9, textTransform: "uppercase", opacity: 0.9 }}>
            Reminder Alarm · {formatTime12h(alarm.time)}
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 800 }}>
            Time to {alarm.label}!
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          onClick={() => {
            onOpenCoach();
            onDismiss();
          }}
          style={{
            flex: 1,
            padding: "8px 12px",
            borderRadius: 999,
            border: "none",
            background: "#fff",
            color: "#0284c7",
            fontSize: 12,
            fontWeight: 800,
            cursor: "pointer"
          }}
        >
          Open Coach
        </button>
        <button
          onClick={onSnooze}
          style={{
            padding: "8px 12px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.55)",
            background: "rgba(255,255,255,0.16)",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          Snooze 5m
        </button>
        <button
          onClick={onDismiss}
          style={{
            padding: "8px 12px",
            borderRadius: 999,
            border: "none",
            background: "rgba(0,0,0,0.22)",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4
          }}
        >
          <Icon name="check" size={13} /> Done
        </button>
      </div>
    </div>
  );
}
