import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sun,
  Moon,
  Vibrate,
  Bell,
  BellRing,
  CalendarPlus,
  Trash2,
  Download,
  Database,
  Palette,
  ArrowRight,
  Clock,
  Info
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import TransitionSwitcher from "../components/TransitionSwitcher.jsx";
import {
  DAY_META,
  formatTime12h,
  downloadReminderICS,
  buildAndroidClockIntentUrl,
  playTone
} from "../utils/wellnessUtils.js";

const DEFAULT_DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

export default function SettingsPage() {
  const {
    prefs,
    setTheme,
    toggleHaptics,
    reminders,
    addReminder,
    toggleReminder,
    deleteReminder,
    canInstall,
    installApp,
    migratedAt,
    notify
  } = useApp();

  const [label, setLabel] = useState("Workout Session");
  const [time, setTime] = useState("07:00");
  const [days, setDays] = useState(DEFAULT_DAYS);
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  const toggleDay = (key) => {
    setDays((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((d) => d !== key)
          : prev
        : [...prev, key]
    );
  };

  const handleRequestNotifications = async () => {
    if (typeof Notification === "undefined") {
      notify("Browser notifications are not supported on this device.");
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
      if (res === "granted") {
        notify("Notifications enabled for open-tab reminders.");
        playTone("cue");
      } else {
        notify(`Notification permission: ${res}`);
      }
    } catch {
      notify("Could not request notification permission.");
    }
  };

  const handleTestNotification = () => {
    playTone("alarm");
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification("HABITRACK Reminder Test", {
          body: "Your reminder chime and notification channel are active.",
          icon: "/brand/icon-192.png"
        });
      } catch {
        // Fallback toast below
      }
    }
    notify("Test alarm chime fired!");
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    const clean = label.trim();
    if (!clean) return;
    addReminder({ label: clean, time, days: [...days] });
    setLabel("");
  };

  const isAndroid = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent || "");

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section aria-label="Settings overview">
        <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-eliteRed">
          System Control
        </div>
        <h1 className="font-display-num text-5xl sm:text-6xl leading-[0.95] text-[var(--text)] tracking-[0.03em] mt-1">
          SETTINGS &amp; <span className="text-gold">REMINDERS</span>
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 max-w-2xl">
          Tune theme polarity, page transition motion, tactile haptics, device reminders, and installable PWA status.
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Appearance & Motion */}
        <section
          aria-label="Appearance and motion preferences"
          className="xl:col-span-5 flex flex-col gap-4"
        >
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
                Theme Polarity
              </div>
              <div className="text-base font-bold text-[var(--text)] mt-0.5">
                Performance Mode
              </div>
              <div className="grid grid-cols-2 gap-2.5 mt-3">
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-pressed={prefs.theme === "dark"}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border text-sm font-bold transition-colors touch-target ${
                    prefs.theme === "dark"
                      ? "bg-eliteRed border-eliteRed text-cream shadow-elite"
                      : "bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <Moon className="w-4 h-4" aria-hidden="true" />
                  <span>Dark (Default)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-pressed={prefs.theme === "light"}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border text-sm font-bold transition-colors touch-target ${
                    prefs.theme === "light"
                      ? "bg-eliteRed border-eliteRed text-cream shadow-elite"
                      : "bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <Sun className="w-4 h-4" aria-hidden="true" />
                  <span>Light</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border)]">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
                Page Transitions
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5 mb-3">
                All transitions animate GPU-only properties (transform, opacity, filter) and respect reduced-motion preferences.
              </div>
              <TransitionSwitcher />
            </div>

            <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <Vibrate className="w-4 h-4 text-gold" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-bold text-[var(--text)]">Haptic Feedback</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Subtle vibration on supported mobile devices.
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!!prefs.haptics}
                aria-label="Toggle haptic feedback"
                onClick={toggleHaptics}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors touch-target shrink-0 ${
                  prefs.haptics
                    ? "bg-gold text-charcoal border-gold"
                    : "bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border)]"
                }`}
              >
                {prefs.haptics ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          {/* PWA & Migration Status */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-eliteRed/15 text-eliteRed flex items-center justify-center shrink-0">
                  <Download className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-bold text-[var(--text)]">Install App (PWA)</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {canInstall
                      ? "Ready to install on your home screen."
                      : "Use browser menu → Install / Add to Home Screen."}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={installApp}
                className="px-4 py-2.5 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-xs font-bold shadow-elite transition-colors touch-target shrink-0"
              >
                Install
              </button>
            </div>

            <div className="pt-4 border-t border-[var(--border)] flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <Database className="w-4 h-4 text-gold" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--text)]">Storage &amp; Migration</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  {migratedAt
                    ? `Legacy data migrated non-destructively (${new Date(migratedAt).toLocaleDateString()}). Older ht_*/fh_* keys remain preserved.`
                    : "Running clean v3 localStorage store. Legacy keys are never deleted automatically."}
                </div>
              </div>
            </div>

            <Link
              to="/brand"
              className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2 text-sm font-bold text-gold hover:underline min-h-[44px]"
            >
              <span className="inline-flex items-center gap-2">
                <Palette className="w-4 h-4" aria-hidden="true" />
                <span>Open HABITRACK Brand Guide &amp; Logo Assets</span>
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Reminders Section */}
        <section
          aria-label="Workout and habit reminders"
          className="xl:col-span-7 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
                Local Alerts &amp; Calendar Alarms
              </div>
              <div className="text-lg font-bold text-[var(--text)] mt-0.5">
                Device Reminders
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRequestNotifications}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-bold border transition-colors touch-target ${
                  notifPermission === "granted"
                    ? "bg-gold/15 border-gold/50 text-gold"
                    : "bg-eliteRed border-eliteRed text-cream shadow-elite"
                }`}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span>
                  {notifPermission === "granted"
                    ? "Alerts Allowed"
                    : notifPermission === "denied"
                    ? "Alerts Blocked"
                    : "Enable Alerts"}
                </span>
              </button>
              <button
                type="button"
                onClick={handleTestNotification}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-bold border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-gold text-[var(--text)] transition-colors touch-target"
              >
                <BellRing className="w-4 h-4 text-gold" aria-hidden="true" />
                <span>Test Chime</span>
              </button>
            </div>
          </div>

          {/* Honest Technical Note */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs text-[var(--text-muted)] leading-relaxed">
            <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Reminders trigger locally while HABITRACK is open via the browser <strong className="text-[var(--text)]">Notification API</strong> and chime. Closed-app background Web Push requires a push server with VAPID keys — export a recurring <strong className="text-[var(--text)]">.ics alarm</strong> below so your native phone/desktop Clock or Calendar app rings reliably offline.
            </span>
          </div>

          {/* Create Reminder Form */}
          <form onSubmit={handleAddReminder} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label htmlFor="rem-label" className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Activity Label
              </label>
              <input
                id="rem-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Protein Shake, Leg Day, Stretch"
                className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-eliteRed min-h-[44px]"
                required
              />
            </div>
            <div className="sm:col-span-5">
              <label htmlFor="rem-time" className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Time
              </label>
              <input
                id="rem-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] tabular-nums focus:outline-none focus:border-eliteRed min-h-[44px]"
                required
              />
            </div>

            <div className="sm:col-span-12">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Repeat Days
              </div>
              <div className="flex flex-wrap gap-2">
                {DAY_META.map((d) => {
                  const active = days.includes(d.key);
                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => toggleDay(d.key)}
                      aria-pressed={active}
                      aria-label={d.label}
                      className={`w-11 h-11 rounded-full text-xs font-bold border transition-colors ${
                        active
                          ? "bg-eliteRed border-eliteRed text-cream"
                          : "bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-eliteRed/50"
                      }`}
                    >
                      {d.short}
                    </button>
                  );
                })}
                <button
                  type="submit"
                  className="ml-auto px-5 py-2.5 rounded-full bg-gold hover:bg-gold/90 text-charcoal text-xs font-extrabold uppercase tracking-wider transition-colors touch-target"
                >
                  + Add Reminder
                </button>
              </div>
            </div>
          </form>

          {/* Reminder List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[var(--border)]">
            {reminders.length === 0 ? (
              <div className="text-center py-8 text-sm text-[var(--text-muted)]">
                No reminders configured yet. Add one above to stay locked on schedule.
              </div>
            ) : (
              reminders.map((rem) => (
                <div
                  key={rem.id}
                  className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-4 rounded-2xl border transition-colors ${
                    rem.enabled
                      ? "border-eliteRed/35 bg-[var(--surface-elevated)]"
                      : "border-[var(--border)] bg-[var(--bg)] opacity-70"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                      <span className="font-bold text-sm text-[var(--text)] truncate">
                        {rem.label}
                      </span>
                      <span className="font-display-num text-xl text-eliteRed tabular-nums ml-1">
                        {formatTime12h(rem.time)}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">
                      {(rem.days || DEFAULT_DAYS).join(" · ")}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleReminder(rem.id)}
                      aria-pressed={rem.enabled}
                      aria-label={`${rem.enabled ? "Disable" : "Enable"} ${rem.label}`}
                      className={`px-3 py-2 rounded-full text-xs font-bold border touch-target ${
                        rem.enabled
                          ? "bg-gold text-charcoal border-gold"
                          : "bg-[var(--surface)] text-[var(--text-muted)] border-[var(--border)]"
                      }`}
                    >
                      {rem.enabled ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadReminderICS(rem);
                        notify(`Downloaded .ics alarm for ${rem.label}`);
                      }}
                      className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-gold text-[var(--text)] touch-target"
                      aria-label={`Export calendar alarm (.ics) for ${rem.label}`}
                      title="Download recurring .ics alarm"
                    >
                      <CalendarPlus className="w-4 h-4" />
                    </button>
                    {isAndroid && (
                      <a
                        href={buildAndroidClockIntentUrl(rem)}
                        className="px-3 py-2 rounded-xl border border-gold/40 text-gold text-xs font-bold hover:bg-gold/10 inline-flex items-center touch-target"
                      >
                        Clock
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteReminder(rem.id)}
                      className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-eliteRed text-[var(--text-muted)] hover:text-eliteRed touch-target"
                      aria-label={`Delete ${rem.label}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
