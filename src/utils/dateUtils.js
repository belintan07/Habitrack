export const todayStr = () => new Date().toISOString().split("T")[0];

export const tsNow = () => new Date().toISOString();

export const mkUID = (name) => {
  const clean = name.replace(/\s+/g, "").replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, 3).padEnd(3, "X");
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `HBT-${clean}-${rand}`;
};

export const calcStreak = (logs = {}) => {
  let streak = 0;
  const d = new Date();
  while (true) {
    const k = d.toISOString().split("T")[0];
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
