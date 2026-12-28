import React, { useState, useEffect, useMemo } from "react";
import {
  DAY_META,
  formatTime12h,
  formatCountdown,
  isWithinActiveWindow,
  estimateWaterRemindersPerDay,
  calculateRecommendedIntakeMl,
  downloadWaterReminderICS
} from "../../utils/wellnessUtils";
import { todayStr } from "../../utils/dateUtils";
import Icon from "../common/Icon";

const INTERVAL_PRESETS = [1, 15, 30, 45, 60, 90, 120];
const GOAL_PRESETS = [2000, 2500, 3000, 3500, 4000];
const CUP_PRESETS = [150, 250, 350, 500];
const SNOOZE_PRESETS = [5, 10, 15, 20, 30];

function ToggleRow({ label, hint, checked, onChange, accent = "#06b6d4" }) {
  return (
    <button
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 12px",
        borderRadius: 12,
        border: checked ? `1px solid ${accent}66` : "1px solid var(--bd)",
        background: checked ? `${accent}14` : "var(--bgr)",
        color: "var(--tx)",
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.18s ease"
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--tx)" }}>{label}</div>
        {hint && (
          <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 1 }}>{hint}</div>
        )}
      </div>
      <span
        aria-hidden="true"
        style={{
          width: 40,
          height: 22,
          borderRadius: 999,
          background: checked ? accent : "rgba(148, 163, 184, 0.28)",
          position: "relative",
          flexShrink: 0,
          transition: "background 0.2s ease"
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: checked ? 21 : 3,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 2px 6px rgba(0,0,0,0.28)",
            transition: "left 0.2s cubic-bezier(0.34, 1.4, 0.64, 1)"
          }}
        />
      </span>
    </button>
  );
}

export default function WaterReminder({
  hydration,
  onUpdateHydration,
  onToggleHydration,
  onLogWater,
  onUndoWater,
  onDeleteWaterLog,
  onResetTodayWater,
  onTestWaterAlert,
  notify
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [intervalInput, setIntervalInput] = useState(String(hydration.intervalMinutes || 45));
  const [showCalc, setShowCalc] = useState(false);
  const [weightKg, setWeightKg] = useState(70);
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  // Sync local interval text when external update arrives
  useEffect(() => {
    setIntervalInput(String(hydration.intervalMinutes || 45));
  }, [hydration.intervalMinutes]);

  // Live 1-second countdown tick while enabled
  useEffect(() => {
    if (!hydration.enabled) return undefined;
    setNowMs(Date.now());
    const iv = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [hydration.enabled, hydration.nextTriggerAt]);

  // Track Notification permission changes made in browser settings
  useEffect(() => {
    let statusObj = null;
    let active = true;
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "notifications" })
        .then((res) => {
          if (!active) return;
          statusObj = res;
          setNotifPerm(res.state === "prompt" ? "default" : res.state);
          res.onchange = () => {
            if (!active) return;
            setNotifPerm(res.state === "prompt" ? "default" : res.state);
          };
        })
        .catch(() => {});
    }
    return () => {
      active = false;
      if (statusObj) statusObj.onchange = null;
    };
  }, []);

  const todayKey = todayStr();
  const todayIntake = hydration.intakeByDate?.[todayKey] || 0;
  const todayLogs = hydration.logsByDate?.[todayKey] || [];
  const goalMl = Math.max(500, hydration.dailyGoalMl || 2500);
  const cupMl = Math.max(50, hydration.cupSizeMl || 250);
  const pct = Math.min(100, Math.round((todayIntake / goalMl) * 100));
  const remainingMl = Math.max(0, goalMl - todayIntake);
  const cupsDone = Math.floor(todayIntake / cupMl);
  const cupsTarget = Math.max(1, Math.ceil(goalMl / cupMl));

  const nowDate = new Date(nowMs);
  const currentDayKey = DAY_META.find((d) => d.jsDay === nowDate.getDay())?.key;
  const isDayActive = !hydration.days?.length || hydration.days.includes(currentDayKey);
  const isWindowActive = isWithinActiveWindow(
    nowDate,
    hydration.activeHoursStart,
    hydration.activeHoursEnd
  );
  const isGoalMet = todayIntake >= goalMl;
  const isSnoozed = Boolean(hydration.snoozedUntil && hydration.snoozedUntil > nowMs);
  const isOvernightWindow =
    hydration.activeHoursStart &&
    hydration.activeHoursEnd &&
    hydration.activeHoursStart > hydration.activeHoursEnd;

  const statusMeta = useMemo(() => {
    if (!hydration.enabled) {
      return { label: "PAUSED", bg: "rgba(15, 23, 42, 0.36)", color: "rgba(255,255,255,0.84)" };
    }
    if (isSnoozed) {
      return { label: "SNOOZED", bg: "rgba(245, 158, 11, 0.28)", color: "#fef3c7" };
    }
    if (hydration.smartPauseWhenGoalMet && isGoalMet) {
      return { label: "GOAL MET", bg: "rgba(16, 185, 129, 0.32)", color: "#d1fae5" };
    }
    if (!isDayActive) {
      return { label: "DAY OFF", bg: "rgba(15, 23, 42, 0.36)", color: "rgba(255,255,255,0.85)" };
    }
    if (!isWindowActive) {
      return { label: "QUIET HOURS", bg: "rgba(139, 92, 246, 0.32)", color: "#ede9fe" };
    }
    return { label: "ACTIVE", bg: "rgba(16, 185, 129, 0.34)", color: "#ecfdf5" };
  }, [hydration.enabled, hydration.smartPauseWhenGoalMet, isSnoozed, isGoalMet, isDayActive, isWindowActive]);

  const remainingMs =
    hydration.enabled && hydration.nextTriggerAt
      ? Math.max(0, hydration.nextTriggerAt - nowMs)
      : (hydration.intervalMinutes || 45) * 60 * 1000;

  const totalCycleMs = isSnoozed
    ? (hydration.snoozeMinutes || 10) * 60 * 1000
    : (hydration.intervalMinutes || 45) * 60 * 1000;

  const cycleProgress = hydration.enabled
    ? Math.max(0, Math.min(100, Math.round(((totalCycleMs - remainingMs) / totalCycleMs) * 100)))
    : 0;

  const nextTriggerClock =
    hydration.enabled && hydration.nextTriggerAt
      ? new Date(hydration.nextTriggerAt).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
          hour12: true
        })
      : "--:--";

  const estRemindersPerDay = estimateWaterRemindersPerDay(
    hydration.activeHoursStart,
    hydration.activeHoursEnd,
    hydration.intervalMinutes
  );

  const recommendedMl = calculateRecommendedIntakeMl(weightKg, activityLevel);

  const applyInterval = (nextVal) => {
    const parsed = Math.max(1, Math.min(360, Math.round(Number(nextVal) || 1)));
    setIntervalInput(String(parsed));
    const patch = { intervalMinutes: parsed };
    if (hydration.enabled) {
      patch.nextTriggerAt = Date.now() + parsed * 60 * 1000;
      patch.snoozedUntil = null;
    }
    onUpdateHydration(patch);
  };

  const toggleDay = (key) => {
    const curr = hydration.days || [];
    const next = curr.includes(key)
      ? curr.length > 1
        ? curr.filter((d) => d !== key)
        : curr
      : [...curr, key];
    onUpdateHydration({ days: next });
  };

  const requestLocalNotifications = async () => {
    if (typeof Notification === "undefined") {
      setNotifPerm("unsupported");
      notify("Browser local notifications aren't supported here — use in-app alerts or .ICS export.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotifPerm(permission);
      if (permission === "granted") {
        onUpdateHydration({ notifyEnabled: true });
        notify("Local water notifications enabled!");
      } else if (permission === "denied") {
        notify("Notifications are blocked — allow them in your browser site settings.");
      } else {
        notify("Notification permission dismissed — tap Enable Local Notifications anytime.");
      }
    } catch {
      notify("Could not request notification permission in this browser context.");
    }
  };

  const ringRadius = 66;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);

  const notifBadge =
    notifPerm === "granted"
      ? { label: "Enabled", bg: "rgba(16, 185, 129, 0.18)", color: "#10b981" }
      : notifPerm === "denied"
      ? { label: "Blocked", bg: "rgba(244, 63, 94, 0.18)", color: "#fb7185" }
      : notifPerm === "unsupported"
      ? { label: "Unsupported", bg: "var(--bgr)", color: "var(--txm)" }
      : { label: "Not Enabled", bg: "rgba(245, 158, 11, 0.18)", color: "#fbbf24" };

  return (
    <div className="fh-water-grid">
      {/* LEFT COLUMN: Hydration Ring, Countdown & Every-Minutes Time Setting */}
      <div
        className="fh-ocean-card"
        style={{
          borderRadius: 26,
          padding: "24px 22px 26px",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 18,
          boxShadow: "0 20px 56px rgba(2, 132, 199, 0.34)"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 0.7,
                textTransform: "uppercase",
                background: "rgba(255,255,255,0.18)",
                padding: "4px 10px",
                borderRadius: 999
              }}
            >
              💧 Water Reminder
            </span>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 0.6,
                padding: "4px 10px",
                borderRadius: 999,
                background: statusMeta.bg,
                color: statusMeta.color
              }}
            >
              {statusMeta.label}
            </span>
          </div>

          <button
            type="button"
            onClick={onTestWaterAlert}
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              fontSize: 11.5,
              fontWeight: 800,
              cursor: "pointer",
              textDecoration: "underline"
            }}
          >
            Test Alert
          </button>
        </div>

        {/* Hydration Progress Ring */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ position: "relative", width: 162, height: 162 }}>
            <svg viewBox="0 0 160 160" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
              <circle
                cx="80"
                cy="80"
                r={ringRadius}
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="12"
              />
              <circle
                cx="80"
                cy="80"
                r={ringRadius}
                fill="none"
                stroke="#a5f3fc"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: "stroke-dashoffset 0.5s cubic-bezier(0.22, 1, 0.36, 1)" }}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.85, textTransform: "uppercase", letterSpacing: 0.6 }}>
                Today
              </span>
              <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>
                {pct}%
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.92, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
                {todayIntake.toLocaleString()} / {goalMl.toLocaleString()} ml
              </span>
              <span style={{ fontSize: 10, opacity: 0.8, marginTop: 2 }}>
                {cupsDone} of {cupsTarget} cups ({cupMl} ml)
              </span>
            </div>
          </div>

          {/* Live Countdown Box */}
          <div
            style={{
              width: "100%",
              marginTop: 14,
              padding: "13px 16px",
              borderRadius: 16,
              background: "rgba(0, 0, 0, 0.16)",
              border: "1px solid rgba(255,255,255,0.28)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.88, textTransform: "uppercase", letterSpacing: 0.5 }}>
                {isSnoozed ? "Snoozed Next Alert" : "Next Reminder In"}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.92, fontVariantNumeric: "tabular-nums" }}>
                {hydration.enabled ? `at ${nextTriggerClock}` : "Timer paused"}
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.5px", fontVariantNumeric: "tabular-nums" }}>
              {formatCountdown(remainingMs)}
            </div>
            <div
              style={{
                width: "100%",
                height: 6,
                borderRadius: 999,
                background: "rgba(255,255,255,0.18)",
                overflow: "hidden",
                marginTop: 8
              }}
            >
              <div
                style={{
                  width: `${cycleProgress}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #a5f3fc, #ffffff)",
                  transition: "width 0.45s ease"
                }}
              />
            </div>
          </div>
        </div>

        {/* Primary Timer + Log Water Actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <button
            type="button"
            onClick={onToggleHydration}
            style={{
              padding: "13px 16px",
              borderRadius: 999,
              border: "none",
              background: hydration.enabled ? "rgba(15, 23, 42, 0.34)" : "#ffffff",
              color: hydration.enabled ? "#ffffff" : "#0284c7",
              fontSize: 13.5,
              fontWeight: 800,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              boxShadow: "0 8px 20px rgba(0,0,0,0.16)"
            }}
          >
            <Icon name={hydration.enabled ? "stop" : "play"} size={14} />
            {hydration.enabled ? "Pause Timer" : "Start Reminder"}
          </button>

          <button
            type="button"
            onClick={() => onLogWater(cupMl, "manual")}
            style={{
              padding: "13px 16px",
              borderRadius: 999,
              border: "1.5px solid rgba(255,255,255,0.68)",
              background: "rgba(255,255,255,0.18)",
              color: "#ffffff",
              fontSize: 13.5,
              fontWeight: 800,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6
            }}
          >
            <Icon name="droplet" size={15} />
            Log +{cupMl} ml
          </button>
        </div>

        {/* Quick Drink Chips */}
        <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
          {[150, 250, 500].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => onLogWater(amt, "quick")}
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.36)",
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              +{amt} ml
            </button>
          ))}
          <button
            type="button"
            onClick={onUndoWater}
            disabled={!todayLogs.length}
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(0,0,0,0.16)",
              color: "#fff",
              fontSize: 11.5,
              fontWeight: 700,
              cursor: todayLogs.length ? "pointer" : "not-allowed",
              opacity: todayLogs.length ? 1 : 0.45,
              display: "inline-flex",
              alignItems: "center",
              gap: 4
            }}
          >
            <Icon name="rotateCcw" size={12} /> Undo
          </button>
        </div>

        {/* EVERY-MINUTES TIME SETTING SECTION */}
        <div
          style={{
            padding: "16px",
            borderRadius: 18,
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.28)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 8 }}>
            <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 0.3 }}>
              Remind Me Every (Minutes)
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.88 }}>
              ~{estRemindersPerDay}/day
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 12 }}>
            {[
              { label: "-5", delta: -5 },
              { label: "-1", delta: -1 }
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => applyInterval((hydration.intervalMinutes || 45) + b.delta)}
                style={{
                  height: 40,
                  padding: "0 11px",
                  borderRadius: 11,
                  border: "1px solid rgba(255,255,255,0.34)",
                  background: "rgba(0,0,0,0.16)",
                  color: "#fff",
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                {b.label}
              </button>
            ))}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 12px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.95)",
                color: "#0284c7"
              }}
            >
              <input
                type="number"
                min={1}
                max={360}
                value={intervalInput}
                onChange={(e) => setIntervalInput(e.target.value)}
                onBlur={() => applyInterval(intervalInput)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applyInterval(intervalInput);
                }}
                aria-label="Water reminder interval in minutes"
                style={{
                  width: 54,
                  border: "none",
                  background: "transparent",
                  color: "#0284c7",
                  fontSize: 22,
                  fontWeight: 800,
                  textAlign: "center",
                  outline: "none",
                  fontVariantNumeric: "tabular-nums"
                }}
              />
              <span style={{ fontSize: 12, fontWeight: 800 }}>min</span>
            </div>

            {[
              { label: "+1", delta: 1 },
              { label: "+5", delta: 5 }
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => applyInterval((hydration.intervalMinutes || 45) + b.delta)}
                style={{
                  height: 40,
                  padding: "0 11px",
                  borderRadius: 11,
                  border: "1px solid rgba(255,255,255,0.34)",
                  background: "rgba(0,0,0,0.16)",
                  color: "#fff",
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
            {INTERVAL_PRESETS.map((mins) => {
              const active = hydration.intervalMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => applyInterval(mins)}
                  style={{
                    padding: "5px 10px",
                    borderRadius: 999,
                    border: active ? "1.5px solid #fff" : "1px solid rgba(255,255,255,0.32)",
                    background: active ? "#fff" : "rgba(255,255,255,0.1)",
                    color: active ? "#0284c7" : "#fff",
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {mins === 1 ? "1 min (Test)" : `${mins} min`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Phone Export Row */}
        <button
          type="button"
          onClick={() => {
            downloadWaterReminderICS(hydration);
            notify(
              hydration.intervalMinutes < 5
                ? "Exported .ics schedule (uses 5-min minimum spacing for calendar apps)."
                : `Downloaded recurring water schedule (.ics) — every ${hydration.intervalMinutes} min!`
            );
          }}
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.42)",
            background: "rgba(0,0,0,0.16)",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6
          }}
        >
          <Icon name="download" size={14} /> Export Recurring Schedule (.ics)
        </button>
      </div>

      {/* RIGHT COLUMN: Local Notification Access + Advanced Features Column */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* 1. Local Notification Access Card */}
        <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#06b6d4", textTransform: "uppercase", letterSpacing: 0.7 }}>
                Device Access
              </div>
              <h3 style={{ fontSize: 17.5, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>
                Local Notifications &amp; Alert Channels
              </h3>
            </div>
            <span
              className="ht-badge"
              style={{ background: notifBadge.bg, color: notifBadge.color }}
            >
              {notifBadge.label}
            </span>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={requestLocalNotifications}
              className="ht-btn sm"
              style={{
                background:
                  notifPerm === "granted"
                    ? "rgba(16, 185, 129, 0.16)"
                    : "linear-gradient(135deg, #0284c7, #06b6d4)",
                borderColor: notifPerm === "granted" ? "rgba(16, 185, 129, 0.45)" : "transparent",
                color: notifPerm === "granted" ? "#10b981" : "#fff"
              }}
            >
              <Icon name={notifPerm === "denied" ? "bellOff" : "bell"} size={14} />
              {notifPerm === "granted"
                ? "Local Notifications Allowed"
                : notifPerm === "denied"
                ? "Permission Blocked"
                : notifPerm === "unsupported"
                ? "Notifications Unavailable"
                : "Enable Local Notifications"}
            </button>

            <button
              type="button"
              onClick={onTestWaterAlert}
              className="ht-btn sm"
            >
              <Icon name="zap" size={14} /> Send Test Alert
            </button>
          </div>

          {notifPerm === "denied" && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                background: "rgba(244, 63, 94, 0.12)",
                border: "1px solid rgba(244, 63, 94, 0.35)",
                fontSize: 11.5,
                color: "#fda4af",
                lineHeight: 1.5
              }}
            >
              Notifications are blocked by your browser. Click the <strong>site settings / lock icon</strong> in the address bar → set <strong>Notifications</strong> to <strong>Allow</strong>, then refresh.
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 8 }}>
            <ToggleRow
              label="Browser Notification"
              hint="OS toast popup with quick actions"
              checked={hydration.notifyEnabled}
              onChange={() => {
                if (!hydration.notifyEnabled && notifPerm === "default") {
                  requestLocalNotifications();
                } else {
                  onUpdateHydration({ notifyEnabled: !hydration.notifyEnabled });
                }
              }}
            />
            <ToggleRow
              label="Water Chime Sound"
              hint="Soft ascending Web Audio tone"
              checked={hydration.soundEnabled}
              onChange={() => onUpdateHydration({ soundEnabled: !hydration.soundEnabled })}
            />
            <ToggleRow
              label="Voice Prompt"
              hint="Spoken hydration cue"
              checked={hydration.voiceEnabled}
              onChange={() => onUpdateHydration({ voiceEnabled: !hydration.voiceEnabled })}
            />
            <ToggleRow
              label="Device Vibration"
              hint="Short haptic buzz on mobile"
              checked={hydration.vibrateEnabled}
              onChange={() => onUpdateHydration({ vibrateEnabled: !hydration.vibrateEnabled })}
            />
          </div>
        </div>

        {/* 2. Advanced Features Column */}
        <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: "rgba(6, 182, 212, 0.16)",
                  color: "#06b6d4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <Icon name="sliders" size={15} />
              </span>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "var(--tx)" }}>
                  Advanced Features
                </div>
                <div style={{ fontSize: 11, color: "var(--txm)" }}>
                  Active window, goals, snooze, smart pause &amp; custom message
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCalc((v) => !v)}
              className="ht-btn sm"
              style={{ fontSize: 11.5 }}
            >
              <Icon name="sparkles" size={13} />
              {showCalc ? "Hide Calculator" : "Goal Calculator"}
            </button>
          </div>

          {showCalc && (
            <div
              className="ht-in"
              style={{
                padding: 14,
                borderRadius: 14,
                background: "rgba(6, 182, 212, 0.08)",
                border: "1px solid rgba(6, 182, 212, 0.3)",
                display: "flex",
                flexDirection: "column",
                gap: 10
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800, color: "#38bdf8" }}>
                Smart Daily Intake Estimator
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 11, color: "var(--txs)", fontWeight: 600 }}>Weight (kg)</span>
                  <input
                    type="number"
                    min={30}
                    max={200}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="ht-inp"
                    style={{ padding: "8px 10px" }}
                  />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 11, color: "var(--txs)", fontWeight: 600 }}>Activity Level</span>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                    className="ht-inp"
                    style={{ padding: "8px 10px" }}
                  >
                    <option value="light">Light</option>
                    <option value="moderate">Moderate / Gym</option>
                    <option value="high">High / Intense</option>
                  </select>
                </label>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: "var(--tx)" }}>
                  Recommended: <strong style={{ color: "#22d3ee" }}>{recommendedMl.toLocaleString()} ml/day</strong>
                </span>
                <button
                  type="button"
                  className="ht-btn sm"
                  style={{ background: "#06b6d4", color: "#fff", borderColor: "transparent" }}
                  onClick={() => {
                    onUpdateHydration({ dailyGoalMl: recommendedMl });
                    setShowCalc(false);
                    notify(`Daily goal updated to ${recommendedMl.toLocaleString()} ml!`);
                  }}
                >
                  Apply Goal
                </button>
              </div>
            </div>
          )}

          {/* Active Hours Window */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>
                Active Hours Window (Quiet Hours Outside)
              </span>
              {isOvernightWindow && (
                <span style={{ fontSize: 10.5, color: "#a78bfa", fontWeight: 700 }}>Overnight window</span>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 8, alignItems: "center" }}>
              <input
                type="time"
                value={hydration.activeHoursStart}
                onChange={(e) => onUpdateHydration({ activeHoursStart: e.target.value })}
                className="ht-inp"
                style={{ padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}
                aria-label="Active hours start"
              />
              <span style={{ fontSize: 11.5, color: "var(--txm)", fontWeight: 700 }}>to</span>
              <input
                type="time"
                value={hydration.activeHoursEnd}
                onChange={(e) => onUpdateHydration({ activeHoursEnd: e.target.value })}
                className="ht-inp"
                style={{ padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}
                aria-label="Active hours end"
              />
            </div>
          </div>

          {/* Active Days */}
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", marginBottom: 7 }}>
              Active Days
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {DAY_META.map((d) => {
                const active = (hydration.days || []).includes(d.key);
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => toggleDay(d.key)}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      border: active ? "1.5px solid #06b6d4" : "1px solid var(--bd)",
                      background: active ? "rgba(6, 182, 212, 0.22)" : "var(--bgr)",
                      color: active ? "#22d3ee" : "var(--txm)",
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: "pointer"
                    }}
                  >
                    {d.short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Goal & Cup Size */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
                Daily Goal (ml)
              </label>
              <input
                type="number"
                min={500}
                max={8000}
                step={100}
                value={hydration.dailyGoalMl}
                onChange={(e) =>
                  onUpdateHydration({ dailyGoalMl: Math.max(500, Math.min(8000, Number(e.target.value) || 500)) })
                }
                className="ht-inp"
                style={{ padding: "8px 11px", fontVariantNumeric: "tabular-nums" }}
              />
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                {GOAL_PRESETS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onUpdateHydration({ dailyGoalMl: g })}
                    style={{
                      padding: "3px 8px",
                      borderRadius: 999,
                      border: hydration.dailyGoalMl === g ? "1px solid #06b6d4" : "1px solid var(--bd)",
                      background: hydration.dailyGoalMl === g ? "rgba(6,182,212,0.18)" : "var(--bgr)",
                      color: hydration.dailyGoalMl === g ? "#22d3ee" : "var(--txs)",
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    {g / 1000}L
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
                Default Cup Size (ml)
              </label>
              <input
                type="number"
                min={50}
                max={1500}
                step={25}
                value={hydration.cupSizeMl}
                onChange={(e) =>
                  onUpdateHydration({ cupSizeMl: Math.max(50, Math.min(1500, Number(e.target.value) || 50)) })
                }
                className="ht-inp"
                style={{ padding: "8px 11px", fontVariantNumeric: "tabular-nums" }}
              />
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                {CUP_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onUpdateHydration({ cupSizeMl: c })}
                    style={{
                      padding: "3px 8px",
                      borderRadius: 999,
                      border: hydration.cupSizeMl === c ? "1px solid #06b6d4" : "1px solid var(--bd)",
                      background: hydration.cupSizeMl === c ? "rgba(6,182,212,0.18)" : "var(--bgr)",
                      color: hydration.cupSizeMl === c ? "#22d3ee" : "var(--txs)",
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    {c}ml
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Snooze Duration */}
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", marginBottom: 6 }}>
              Snooze Duration
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {SNOOZE_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateHydration({ snoozeMinutes: m })}
                  style={{
                    padding: "5px 11px",
                    borderRadius: 999,
                    border: hydration.snoozeMinutes === m ? "1px solid #06b6d4" : "1px solid var(--bd)",
                    background: hydration.snoozeMinutes === m ? "rgba(6,182,212,0.18)" : "var(--bgr)",
                    color: hydration.snoozeMinutes === m ? "#22d3ee" : "var(--txs)",
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>

          {/* Smart Automation Toggles */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 8 }}>
            <ToggleRow
              label="Smart Pause at Goal"
              hint="Stop reminders once goal is hit"
              checked={hydration.smartPauseWhenGoalMet}
              onChange={() =>
                onUpdateHydration({ smartPauseWhenGoalMet: !hydration.smartPauseWhenGoalMet })
              }
              accent="#10b981"
            />
            <ToggleRow
              label="Auto-Check Hydration Habit"
              hint="Mark habit complete at 100%"
              checked={hydration.autoCheckHabit}
              onChange={() => onUpdateHydration({ autoCheckHabit: !hydration.autoCheckHabit })}
              accent="#10b981"
            />
          </div>

          {/* Custom Message */}
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>
              Custom Notification Message
            </span>
            <input
              type="text"
              value={hydration.customMessage}
              onChange={(e) => onUpdateHydration({ customMessage: e.target.value })}
              placeholder="Time to drink a glass of water!"
              className="ht-inp"
              style={{ padding: "9px 12px" }}
            />
          </label>
        </div>

        {/* 3. Today's Hydration Log */}
        <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>
                Today&apos;s Drink Log ({todayLogs.length})
              </div>
              <div style={{ fontSize: 11.5, color: "var(--txm)", marginTop: 2 }}>
                {remainingMl > 0
                  ? `${remainingMl.toLocaleString()} ml remaining · `
                  : "Daily goal achieved! · "}
                🔥 {hydration.streakDays || 0}d goal streak · Window {formatTime12h(hydration.activeHoursStart)}–{formatTime12h(hydration.activeHoursEnd)}
              </div>
            </div>
            {todayLogs.length > 0 && (
              <button
                type="button"
                onClick={onResetTodayWater}
                className="ht-btn sm"
                style={{ fontSize: 11, padding: "4px 10px" }}
              >
                <Icon name="trash" size={12} /> Reset Today
              </button>
            )}
          </div>

          {todayLogs.length === 0 ? (
            <div
              style={{
                padding: "16px 14px",
                borderRadius: 12,
                background: "var(--bgr)",
                border: "1px dashed var(--bd)",
                fontSize: 12,
                color: "var(--txm)",
                textAlign: "center"
              }}
            >
              No water logged yet today. Tap <strong>Log +{cupMl} ml</strong> or start your interval reminder.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 7, maxHeight: 200, overflowY: "auto" }}>
              {todayLogs.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    fontSize: 12.5
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <span style={{ color: "#22d3ee", display: "inline-flex" }}>
                      <Icon name="droplet" size={14} />
                    </span>
                    <strong style={{ color: "var(--tx)", fontVariantNumeric: "tabular-nums" }}>
                      +{entry.amountMl} ml
                    </strong>
                    <span style={{ fontSize: 11, color: "var(--txm)" }}>
                      {new Date(entry.ts).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true
                      })}
                    </span>
                    {entry.source === "notification" && (
                      <span
                        className="ht-badge"
                        style={{ background: "rgba(6,182,212,0.16)", color: "#22d3ee", fontSize: 9 }}
                      >
                        Alert
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteWaterLog(entry.id)}
                    aria-label={`Remove ${entry.amountMl} ml log`}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--txm)",
                      cursor: "pointer",
                      padding: 3
                    }}
                  >
                    <Icon name="x" size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
