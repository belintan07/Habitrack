import React from "react";
import { formatTime12h } from "../../utils/wellnessUtils";
import Icon from "./Icon";

export default function AlarmBanner({
  alarm,
  onDismiss,
  onSnooze,
  onOpenCoach,
  onLogWater
}) {
  if (!alarm) return null;

  const isWater = alarm.kind === "water";
  const snoozeLabel = alarm.snoozeMinutes ? `Snooze ${alarm.snoozeMinutes}m` : "Snooze 5m";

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
        width: "min(92vw, 460px)",
        padding: "14px 16px",
        borderRadius: 18,
        background: isWater
          ? "linear-gradient(135deg, #0369a1, #06b6d4)"
          : "linear-gradient(135deg, #0284c7, #0ea5e9)",
        border: "1.5px solid rgba(255,255,255,0.65)",
        color: "#fff",
        boxShadow: isWater
          ? "0 20px 60px rgba(6, 182, 212, 0.5)"
          : "0 20px 60px rgba(2, 132, 199, 0.55)",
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
          {alarm.icon || (isWater ? "💧" : "🔔")}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.9, textTransform: "uppercase", opacity: 0.9 }}>
            {isWater ? "Water Reminder" : "Reminder Alarm"} · {formatTime12h(alarm.time)}
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.25 }}>
            {isWater ? alarm.message || "Time to drink water!" : `Time to ${alarm.label}!`}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {isWater && onLogWater ? (
          <button
            onClick={() => {
              onLogWater(alarm.cupSizeMl || 250, "notification");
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
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5
            }}
          >
            <Icon name="droplet" size={13} /> Drank +{alarm.cupSizeMl || 250} ml
          </button>
        ) : (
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
        )}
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
          {snoozeLabel}
        </button>
        {isWater && (
          <button
            onClick={() => {
              onOpenCoach();
              onDismiss();
            }}
            style={{
              padding: "8px 12px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.4)",
              background: "rgba(0,0,0,0.16)",
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Open
          </button>
        )}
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
