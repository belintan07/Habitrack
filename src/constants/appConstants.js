export const OWNER = {
  uid: "HBT-BEL-00001",
  name: "Belintan B.",
  avatar: "🏆",
  color: "#ea580c",
  isOwner: true,
  bio: "BLN-2026-001 · Technical Support (Java Backend Team), TICFIBER · @d_freakyy_boy · Tuticorin, IN · \"Ini excuses ku chance illa\"",
  createdAt: "2026-01-01"
};

export const SUGGEST = [
  { name: "Morning Meditation", icon: "🧘", duration: "10 mins", freq: "Daily" },
  { name: "Read Book", icon: "📚", duration: "30 mins", freq: "5 days/wk" },
  { name: "Hydration", icon: "💧", duration: "8 glasses", freq: "Daily" },
  { name: "Workout / Gym", icon: "💪", duration: "45 mins", freq: "4 days/wk" },
  { name: "Protein Target 120g", icon: "🥗", duration: "Daily", freq: "Daily" },
  { name: "Code 1 Hour", icon: "💻", duration: "60 mins", freq: "Daily" },
  { name: "Morning Prayer", icon: "🙏", duration: "15 mins", freq: "Daily" },
  { name: "Cold Shower", icon: "🚿", duration: "5 mins", freq: "Daily" },
  { name: "Journal Writing", icon: "✍️", duration: "15 mins", freq: "Daily" },
  { name: "Walk 10k Steps", icon: "🚶", duration: "45 mins", freq: "Daily" },
  { name: "No Phone After 10pm", icon: "📵", duration: "Nightly", freq: "Daily" },
  { name: "Ship Something", icon: "🚀", duration: "Weekly", freq: "Weekly" }
];

export const PALETTE = [
  "#ea580c",
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#14b8a6"
];

export const AVATARS = [
  "🏆", "🌟", "🔥", "⚡", "🎯", "💎", "🚀", "🌊", "🦋", "🎨", "🦁", "🐉"
];

export const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

export const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const YEAR = 2026;

export const EMOJIS = [
  "🧘", "📚", "💧", "💪", "💻", "🎯", "🏋️", "✍️", "🚿", "🚀", "🥗", "🌿", "🌅", "🙏", "📵"
];

export const THEMES = {
  dark: {
    bg: "#07090f",
    bgc: "#0f121d",
    bgr: "#161a29",
    bgi: "#0b0e17",
    bgh: "#1e2438",
    bgb: "rgba(13, 16, 26, 0.82)",
    glass: "rgba(15, 18, 29, 0.72)",
    bd: "rgba(255, 255, 255, 0.085)",
    bds: "rgba(234, 88, 12, 0.42)",
    tx: "#f8fafc",
    txs: "#a3b1c6",
    txm: "#6d7c95",
    shadow: "0 14px 40px rgba(0, 0, 0, 0.45)"
  },
  light: {
    bg: "#f8f4ef",
    bgc: "#ffffff",
    bgr: "#f2ebe2",
    bgi: "#fcf9f5",
    bgh: "#ebe1d5",
    bgb: "rgba(255, 255, 255, 0.86)",
    glass: "rgba(255, 255, 255, 0.78)",
    bd: "rgba(26, 14, 6, 0.1)",
    bds: "rgba(234, 88, 12, 0.35)",
    tx: "#18120c",
    txs: "#5e4e3f",
    txm: "#8a7562",
    shadow: "0 10px 30px rgba(24, 18, 12, 0.08)"
  }
};

export const applyTheme = (mode) => {
  const t = THEMES[mode] || THEMES.dark;
  const r = document.documentElement.style;
  Object.entries(t).forEach(([k, v]) => r.setProperty(`--${k}`, v));
  document.body.style.background = t.bg;
  document.body.style.color = t.tx;
  if (mode === "dark") {
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("light");
  } else {
    document.documentElement.classList.add("light");
    document.documentElement.classList.remove("dark");
  }
};
