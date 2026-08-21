import React from 'react';

export default function BottomNav({ page, setPage }) {
  const nav = [
    { k: "feed", icon: "◎", label: "Feed" },
    { k: "habits", icon: "◈", label: "Habits" },
    { k: "discover", icon: "👥", label: "People" },
    { k: "board", icon: "🏆", label: "Board" },
    { k: "profile", icon: "👤", label: "Me" }
  ];

  return (
    <div
      style={{
        borderTop: "1px solid var(--bd)",
        background: "var(--bgb)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        display: "flex",
        flexShrink: 0,
        paddingBottom: "env(safe-area-inset-bottom, 0px)"
      }}
    >
      {nav.map(({ k, icon, label }) => (
        <button key={k} onClick={() => setPage(k)} className={`ht-tab${page === k ? " ac" : ""}`}>
          <span style={{ fontSize: 20, lineHeight: 1 }}>{icon}</span>
          <span style={{ fontSize: 9, letterSpacing: 0.2 }}>{label}</span>
          {page === k && <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#ea580c" }} />}
        </button>
      ))}
    </div>
  );
}
