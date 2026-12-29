import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import {
  DAY_META,
  formatTime12h,
  stepTimeHHMM,
  downloadReminderICS,
  buildAndroidClockIntentUrl
} from "../../utils/wellnessUtils";
import Icon from "../common/Icon";

export default function ReminderScheduler({
  reminders,
  onSaveReminder,
  onToggleReminder,
  onDeleteReminder,
  onTestAlarm,
  onOpenWater,
  initialPreset = null,
  notify
}) {
  const activities = APP_CONFIG.wellness.reminderActivities;
  const [activityId, setActivityId] = useState(initialPreset?.activity || "meditate");
  const [customLabel, setCustomLabel] = useState("");
  const [time, setTime] = useState(initialPreset?.defaultTime || "12:30");
  const [days, setDays] = useState(["MO", "TU", "WE", "TH", "FR", "SA", "SU"]);
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.activity) setActivityId(initialPreset.activity);
    if (initialPreset.defaultTime) setTime(initialPreset.defaultTime);
  }, [initialPreset?.activity, initialPreset?.defaultTime]);

  const currentActivity = activities.find((a) => a.id === activityId) || activities[0];
  const label = customLabel.trim() || currentActivity.label;
  const isAndroid = typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);

  const toggleDay = (key) => {
    setDays((prev) =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter((d) => d !== key) : prev) : [...prev, key]
    );
  };

  const requestNotifPermission = async () => {
    if (typeof Notification === "undefined") {
      notify("Browser notifications aren't supported here — use .ICS export for device alarms.");
      return;
    }
    const res = await Notification.requestPermission();
    setNotifPerm(res);
    notify(res === "granted" ? "Device notifications enabled!" : "Notifications blocked — you can still use in-app alarms & .ICS export.");
  };

  const handleSetReminder = () => {
    const newRem = {
      id: `rem-${Date.now()}`,
      activity: currentActivity.id,
      label,
      icon: currentActivity.icon,
      time,
      days,
      enabled: true,
      sound: true,
      voice: true
    };
    onSaveReminder(newRem);
    notify(`Reminder set: ${label} at ${formatTime12h(time)}!`);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 18 }}>
      {/* Ocean-Blue Reminder Picker Card (faithful to Images 1 & 3) */}
      <div
        className="fh-ocean-card"
        style={{
          borderRadius: 26,
          padding: "24px 22px 26px",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          boxShadow: "0 20px 56px rgba(2, 132, 199, 0.34)"
        }}
      >
        <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 0.7, textTransform: "uppercase", background: "rgba(255,255,255,0.18)", padding: "4px 10px", borderRadius: 999 }}>
            Local Device Alarm
          </span>
          <button
            onClick={() => onTestAlarm({ label, icon: currentActivity.icon, time })}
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
            Test Alarm
          </button>
        </div>

        <div style={{ fontSize: "clamp(22px, 3.3vw, 28px)", fontWeight: 800, lineHeight: 1.2, maxWidth: 340, margin: "6px 0 18px" }}>
          When would you like to be reminded?
        </div>

        {/* Activity Selector Chips */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginBottom: 16 }}>
          {activities.map((a) => {
            const active = a.id === activityId && !customLabel.trim();
            return (
              <button
                key={a.id}
                onClick={() => {
                  setActivityId(a.id);
                  setCustomLabel("");
                  setTime(a.defaultTime);
                }}
                style={{
                  padding: "6px 11px",
                  borderRadius: 999,
                  border: active ? "1.5px solid #fff" : "1px solid rgba(255,255,255,0.34)",
                  background: active ? "#fff" : "rgba(255,255,255,0.1)",
                  color: active ? "#0284c7" : "#fff",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                {a.icon} {a.label}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
          Remind me to {label.toLowerCase()} at
        </div>

        {/* Big Clean Time Picker Box (Image 1/3 style) */}
        <div
          style={{
            width: "100%",
            maxWidth: 340,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 16px",
            borderRadius: 16,
            border: "1.5px solid rgba(255,255,255,0.45)",
            background: "rgba(255,255,255,0.1)",
            marginBottom: 14
          }}
        >
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            aria-label="Reminder time"
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              fontSize: 12,
              fontWeight: 600,
              colorScheme: "dark",
              cursor: "pointer",
              width: 96
            }}
          />
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.4px", fontVariantNumeric: "tabular-nums" }}>
            {formatTime12h(time)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <button
              onClick={() => setTime((t) => stepTimeHHMM(t, 15))}
              aria-label="Add 15 minutes"
              style={{ background: "rgba(255,255,255,0.18)", border: "none", color: "#fff", borderRadius: 6, width: 26, height: 22, cursor: "pointer", fontSize: 11, fontWeight: 800 }}
            >
              ▲
            </button>
            <button
              onClick={() => setTime((t) => stepTimeHHMM(t, -15))}
              aria-label="Subtract 15 minutes"
              style={{ background: "rgba(255,255,255,0.18)", border: "none", color: "#fff", borderRadius: 6, width: 26, height: 22, cursor: "pointer", fontSize: 11, fontWeight: 800 }}
            >
              ▼
            </button>
          </div>
        </div>

        <input
          value={customLabel}
          onChange={(e) => setCustomLabel(e.target.value)}
          placeholder="Optional custom activity label..."
          style={{
            width: "100%",
            maxWidth: 340,
            padding: "8px 14px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.32)",
            background: "rgba(0,0,0,0.14)",
            color: "#fff",
            fontSize: 12.5,
            outline: "none",
            textAlign: "center",
            marginBottom: 16
          }}
        />

        <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
          on the following days
        </div>

        {/* Circular Day Pills (Image 1/3 style) */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 20 }}>
          {DAY_META.map((d) => {
            const active = days.includes(d.key);
            return (
              <button
                key={d.key}
                onClick={() => toggleDay(d.key)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  border: active ? "2px solid #ffffff" : "1.5px solid rgba(255,255,255,0.42)",
                  background: active ? "rgba(255,255,255,0.2)" : "transparent",
                  color: active ? "#ffffff" : "rgba(255,255,255,0.62)",
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: "pointer",
                  transition: "all 0.16s ease"
                }}
              >
                {d.short}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.85)", marginBottom: 14 }}>
          You can change this anytime in the settings menu
        </div>

        <button
          onClick={handleSetReminder}
          style={{
            width: "100%",
            maxWidth: 320,
            padding: "14px 22px",
            borderRadius: 999,
            border: "none",
            background: "#ffffff",
            color: "#0284c7",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: 0.7,
            cursor: "pointer",
            boxShadow: "0 10px 26px rgba(0,0,0,0.18)"
          }}
        >
          SET REMINDER
        </button>

        {/* Export to Device Clock / Calendar */}
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            onClick={() => {
              downloadReminderICS({ id: `exp-${Date.now()}`, label, time, days });
              notify("Downloaded .ics alarm — open it to add to your phone Clock/Calendar!");
            }}
            style={{
              padding: "7px 13px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.42)",
              background: "rgba(0,0,0,0.16)",
              color: "#fff",
              fontSize: 11.5,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5
            }}
          >
            <Icon name="clock" size={13} /> Export to Phone Clock (.ics)
          </button>
          {isAndroid && (
            <a
              href={buildAndroidClockIntentUrl({ label, time })}
              style={{
                padding: "7px 13px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.42)",
                background: "rgba(0,0,0,0.16)",
                color: "#fff",
                fontSize: 11.5,
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 5
              }}
            >
              <Icon name="bell" size={13} /> Open Android Clock
            </a>
          )}
        </div>
      </div>

      {/* Saved Reminders & Device Notification Controls */}
      <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#0284c7", textTransform: "uppercase", letterSpacing: 0.7 }}>
              Active Alarm Schedule
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>
              Your Saved Reminders ({reminders.length})
            </h3>
          </div>
          <button onClick={requestNotifPermission} className="ht-btn sm">
            <Icon name="bell" size={13} />
            {notifPerm === "granted" ? "Alerts Enabled" : notifPerm === "denied" ? "Alerts Blocked" : "Enable Alerts"}
          </button>
        </div>

        <div
          style={{
            padding: "11px 13px",
            borderRadius: 12,
            background: "var(--bgr)",
            border: "1px solid var(--bd)",
            fontSize: 11.5,
            color: "var(--txs)",
            lineHeight: 1.5
          }}
        >
          <strong>Device Clock sync:</strong> Browsers can't silently modify your OS Clock app for security, so active alarms ring with sound + voice + Notification whenever this app is open, and <strong>.ics export</strong> imports real recurring <code>VALARM</code> events straight into Apple Calendar, Google Calendar, or Windows Alarms.
        </div>

        {onOpenWater && (
          <button
            type="button"
            onClick={onOpenWater}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "10px 13px",
              borderRadius: 12,
              background: "rgba(6, 182, 212, 0.12)",
              border: "1px solid rgba(6, 182, 212, 0.36)",
              color: "#22d3ee",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              textAlign: "left"
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Icon name="droplet" size={14} /> Need every-X-minutes Water Drinking Reminders?
            </span>
            <Icon name="arrowRight" size={14} />
          </button>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 360, overflowY: "auto" }}>
          {reminders.map((rem) => (
            <div
              key={rem.id}
              style={{
                padding: "12px 14px",
                borderRadius: 14,
                background: "var(--bgr)",
                border: rem.enabled ? "1px solid rgba(2, 132, 199, 0.45)" : "1px solid var(--bd)",
                display: "flex",
                flexDirection: "column",
                gap: 8
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>{rem.icon || "🔔"}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)" }}>{rem.label}</div>
                  <div style={{ fontSize: 11.5, color: "#38bdf8", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                    {formatTime12h(rem.time)} · {(rem.days || []).length === 7 ? "Every day" : (rem.days || []).join(", ")}
                  </div>
                </div>
                <button
                  onClick={() => onToggleReminder(rem.id)}
                  className="ht-badge"
                  style={{
                    cursor: "pointer",
                    border: "none",
                    background: rem.enabled ? "rgba(16,185,129,0.2)" : "var(--bgc)",
                    color: rem.enabled ? "#10b981" : "var(--txm)"
                  }}
                >
                  {rem.enabled ? "ON" : "OFF"}
                </button>
                <button
                  onClick={() => onDeleteReminder(rem.id)}
                  aria-label={`Delete ${rem.label} reminder`}
                  style={{ background: "none", border: "none", color: "var(--txm)", cursor: "pointer", padding: 3 }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  onClick={() => {
                    downloadReminderICS(rem);
                    notify(`Exported ${rem.label} alarm (.ics)!`);
                  }}
                  className="ht-btn sm"
                  style={{ padding: "4px 10px", fontSize: 11 }}
                >
                  <Icon name="download" size={12} /> .ics Alarm
                </button>
                <button
                  onClick={() => onTestAlarm(rem)}
                  className="ht-btn sm"
                  style={{ padding: "4px 10px", fontSize: 11 }}
                >
                  <Icon name="bell" size={12} /> Ring Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
