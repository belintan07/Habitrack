export const DAY_META = [
  { key: "MO", short: "Mo", label: "Monday", jsDay: 1 },
  { key: "TU", short: "Tu", label: "Tuesday", jsDay: 2 },
  { key: "WE", short: "We", label: "Wednesday", jsDay: 3 },
  { key: "TH", short: "Th", label: "Thursday", jsDay: 4 },
  { key: "FR", short: "Fr", label: "Friday", jsDay: 5 },
  { key: "SA", short: "Sa", label: "Saturday", jsDay: 6 },
  { key: "SU", short: "Su", label: "Sunday", jsDay: 0 }
];

export function formatTime12h(hhmm = "12:30") {
  const [hRaw, mRaw] = String(hhmm).split(":");
  const h24 = Math.max(0, Math.min(23, parseInt(hRaw || "12", 10)));
  const min = Math.max(0, Math.min(59, parseInt(mRaw || "0", 10)));
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${period}`;
}

export function stepTimeHHMM(hhmm = "12:30", deltaMins = 15) {
  const [hRaw, mRaw] = String(hhmm).split(":");
  const total = ((parseInt(hRaw || "12", 10) * 60 + parseInt(mRaw || "0", 10) + deltaMins) % 1440 + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Genuine score calculator driven by Quiz answers + live habit/fitness consistency.
 */
export function calculateWellnessScores(answers = {}, context = {}) {
  const stressMap = {
    calm: 24,
    bumpy: 50,
    stormy: 78,
    unsure: 42
  };
  const sleepAdjust = {
    "lt5": 16,
    "5to6": 8,
    "7to8": -8,
    "8plus": -12
  };
  const activityAdjust = {
    starter: 6,
    mod: -4,
    strong: -9,
    athlete: -6
  };

  let stress = stressMap[answers.stress] ?? 42;
  stress += sleepAdjust[answers.sleep] ?? 0;
  stress += activityAdjust[answers.activity] ?? 0;

  const doneToday = context.doneToday ?? 0;
  const totalHabits = context.totalHabits ?? 0;
  if (totalHabits > 0) {
    const habitRatio = doneToday / totalHabits;
    stress -= Math.round(habitRatio * 8);
  }
  stress = Math.max(12, Math.min(96, stress));

  const sleepBonus = { lt5: -18, "5to6": -6, "7to8": 14, "8plus": 18 }[answers.sleep] ?? 0;
  const stepBonus = Math.min(12, Math.round(((context.steps || 0) / 10000) * 12));
  const recovery = Math.max(18, Math.min(98, Math.round(100 - stress * 0.55 + sleepBonus + stepBonus * 0.4)));

  const focusBase = 62 + (answers.goal === "focus" ? 4 : 8);
  const focus = Math.max(
    20,
    Math.min(
      98,
      Math.round(focusBase + (answers.sleep === "7to8" || answers.sleep === "8plus" ? 12 : -8) - Math.max(0, stress - 45) * 0.35)
    )
  );

  const recommendedHabit =
    answers.goal === "sleep"
      ? { name: "Sleep Wind-Down", icon: "🌙", duration: "15 mins", freq: "Daily", color: "#8b5cf6", activity: "sleep", defaultTime: "22:00" }
      : answers.goal === "focus"
      ? { name: "Deep Focus Block", icon: "🎯", duration: "25 mins", freq: "Daily", color: "#3b82f6", activity: "focus", defaultTime: "09:00" }
      : answers.goal === "energy"
      ? { name: "Morning Strength", icon: "💪", duration: "35 mins", freq: "5 days/wk", color: "#ea580c", activity: "workout", defaultTime: "07:00" }
      : { name: "Guided Meditation", icon: "🧘", duration: "10 mins", freq: "Daily", color: "#12ABDB", activity: "meditate", defaultTime: "12:30" };

  const tier =
    stress <= 35
      ? { label: "Calm & Ready", color: "#10b981", advice: "Great baseline. Push progressive overload today and keep your sleep anchor locked." }
      : stress <= 60
      ? { label: "Balanced Load", color: "#38bdf8", advice: "Moderate tension detected. Pair your workout with 4 minutes of box breathing after." }
      : { label: "High Stress Zone", color: "#f43f5e", advice: "Prioritize recovery: lower heavy volume by 15%, hydrate well, and run 4-7-8 calm breathing." };

  return { stress, recovery, focus, tier, recommendedHabit };
}

/**
 * Generates a real RFC 5545 recurring calendar/alarm (.ics) file with VALARM
 * so iOS Calendar, Android/Google Calendar, and Windows Calendar ring natively.
 */
export function buildReminderICS(reminder) {
  const [hStr, mStr] = String(reminder.time || "12:30").split(":");
  const hour = Math.max(0, Math.min(23, parseInt(hStr || "12", 10)));
  const min = Math.max(0, Math.min(59, parseInt(mStr || "0", 10)));

  const start = new Date();
  start.setHours(hour, min, 0, 0);
  if (start.getTime() < Date.now()) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const fmtLocal = (d) => {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
  };
  const fmtUtc = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const validDays = (reminder.days?.length ? reminder.days : ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]).filter((d) =>
    ["MO", "TU", "WE", "TH", "FR", "SA", "SU"].includes(d)
  );
  const safeTitle = String(reminder.label || "Meditate").replace(/[\r\n;,\\]/g, " ");
  const safeDesc = `Fitness and Habitrackzz recurring reminder (${formatTime12h(reminder.time)}). Stay consistent!`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Fitness and Habitrackzz//Reminder Alarm//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reminder.id || Date.now()}@habitrackzz.local`,
    `DTSTAMP:${fmtUtc(new Date())}`,
    `DTSTART:${fmtLocal(start)}`,
    `DTEND:${fmtLocal(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${validDays.join(",")}`,
    `SUMMARY:${safeTitle} — Habitrackzz`,
    `DESCRIPTION:${safeDesc}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:Time to ${safeTitle}!`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
}

export function downloadReminderICS(reminder) {
  const ics = buildReminderICS(reminder);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `habitrackzz-reminder-${String(reminder.label || "activity").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Play a gentle synthesized Web Audio chime for breath phase cues or ringing alarms.
 */
export function playTone(kind = "cue") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === "alarm"
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === "inhale"
        ? [396]
        : kind === "exhale"
        ? [293.66]
        : [440];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "alarm" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(kind === "alarm" ? 0.18 : 0.08, ctx.currentTime + idx * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + (kind === "alarm" ? 0.48 : 0.35));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + (kind === "alarm" ? 0.52 : 0.4));
    });
  } catch {
    // Ignore autoplay restriction errors silently
  }
}

export function buildAndroidClockIntentUrl(reminder) {
  const [hStr, mStr] = String(reminder.time || "12:30").split(":");
  const hour = Math.max(0, Math.min(23, parseInt(hStr || "12", 10)));
  const min = Math.max(0, Math.min(59, parseInt(mStr || "0", 10)));
  const msg = encodeURIComponent(`${reminder.label || "Meditate"} — Habitrackzz`);
  return `intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=${hour};i.android.intent.extra.alarm.MINUTES=${min};S.android.intent.extra.alarm.MESSAGE=${msg};B.android.intent.extra.alarm.SKIP_UI=false;end`;
}
