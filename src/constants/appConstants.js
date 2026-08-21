export const OWNER = {
  uid: "HBT-BEL-00001",
  name: "Belintan Ben",
  avatar: "🏆",
  color: "#ea580c",
  isOwner: true,
  bio: "Building discipline. @sjoshua08 · TARAMSYS PVT LTD · \"Ini excuses ku chance illa\"",
  createdAt: "2026-01-01"
};

export const SUGGEST = [
  { name: "Morning Prayer", icon: "🙏" },
  { name: "Workout / Gym", icon: "💪" },
  { name: "Read 30 Minutes", icon: "📚" },
  { name: "Code 1 Hour", icon: "💻" },
  { name: "Help Someone Today", icon: "🤝" },
  { name: "No Phone After 10pm", icon: "📵" },
  { name: "Journal Writing", icon: "✍️" },
  { name: "Cold Shower", icon: "🚿" },
  { name: "Ship Something", icon: "🚀" },
  { name: "Connect with Friend", icon: "👥" },
  { name: "Drink 2L Water", icon: "💧" },
  { name: "Walk 30 Minutes", icon: "🚶" }
];

export const PALETTE = [
  "#ea580c",
  "#6366f1",
  "#0d9488",
  "#f59e0b",
  "#8b5cf6",
  "#0891b2",
  "#16a34a",
  "#e11d48"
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
  "🎯", "🏋️", "📖", "💻", "🤝", "🧘", "✍️", "🚿", "🚀", "👥", "💧", "🌿", "🎵", "🌅", "💪"
];

export const THEMES = {
  light: {
    bg: "#fdf8f5",
    bgc: "#ffffff",
    bgr: "#faf3ee",
    bgi: "#fdf8f5",
    bgh: "#f5ece4",
    bgb: "#ffffffee",
    bd: "#edd9c8",
    bds: "#dfc0a8",
    tx: "#1a0e06",
    txs: "#78604e",
    txm: "#b8957e"
  },
  dark: {
    bg: "#0f0a06",
    bgc: "#1a1008",
    bgr: "#221508",
    bgi: "#150d04",
    bgh: "#2a1c0c",
    bgb: "#1a1008ee",
    bd: "#2e1e0a",
    bds: "#3d2810",
    tx: "#fdf0e6",
    txs: "#c4956a",
    txm: "#7a5535"
  }
};

export const applyTheme = (mode) => {
  const t = THEMES[mode] || THEMES.light;
  const r = document.documentElement.style;
  Object.entries(t).forEach(([k, v]) => r.setProperty(`--${k}`, v));
  document.body.style.background = t.bg;
  document.body.style.color = t.tx;
};
