const pad = (n) => String(n).padStart(2, "0");

export const toDateKey = (date = new Date()) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const todayStr = () => toDateKey(new Date());

export const tsNow = () => new Date().toISOString();

export const mkUID = (name) => {
  const clean = name
    .replace(/\s+/g, "")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, "X");
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `FH-${clean}-${rand}`;
};

export const calcStreak = (logs = {}) => {
  let streak = 0;
  const d = new Date();
  // If today isn't logged yet, still preserve active streak from yesterday
  if (!logs[toDateKey(d)]) {
    d.setDate(d.getDate() - 1);
  }
  while (true) {
    const k = toDateKey(d);
    if (logs[k]) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
};

export const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (isNaN(s) || s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export const getWeekDays = (refDate = new Date()) => {
  const d = new Date(refDate);
  d.setHours(12, 0, 0, 0);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today = todayStr();

  return dayNames.map((name, i) => {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    const dateStr = toDateKey(cur);
    return {
      name,
      dateStr,
      dayNum: cur.getDate(),
      month: cur.toLocaleString("default", { month: "short" }),
      isToday: dateStr === today
    };
  });
};

export const getWeekRangeStr = (refDate = new Date()) => {
  const days = getWeekDays(refDate);
  const first = days[0];
  const last = days[6];
  if (first.month === last.month) {
    return `${first.month} ${first.dayNum}–${last.dayNum}`;
  }
  return `${first.month} ${first.dayNum} – ${last.month} ${last.dayNum}`;
};

export const getWeekNumber = (d = new Date()) => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
};

export const getGreeting = (name = "Belintan") => {
  const hour = new Date().getHours();
  const firstName = name.split(" ")[0] || "Champion";
  if (hour < 12) return `Good Morning, ${firstName}!`;
  if (hour < 17) return `Good Afternoon, ${firstName}!`;
  return `Good Evening, ${firstName}!`;
};
