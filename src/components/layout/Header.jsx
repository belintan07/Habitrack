import React from 'react';
import Avatar from '../common/Avatar';

export default function Header({ users, me, likes, liked, toggleLike, mode, toggleMode }) {
  return (
    <div
      style={{
        padding: "10px 16px",
        borderBottom: "1px solid var(--bd)",
        background: "var(--bgc)",
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexShrink: 0
      }}
    >
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: 7,
          background: "#ea580c",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13
        }}
      >
        📋
      </div>
      <div className="ht-fd" style={{ fontSize: 15, fontWeight: 700, color: "var(--tx)", letterSpacing: "-.3px" }}>
        HabiTrack
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e", animation: "htPulse 2s infinite" }} />
        <span style={{ fontSize: 10, color: "var(--txs)" }}>{users.length} members</span>
      </div>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 7 }}>
        <button
          onClick={toggleLike}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 12px",
            borderRadius: 999,
            border: `1.5px solid ${liked ? "#ea580c" : "var(--bd)"}`,
            background: liked ? "rgba(234,88,12,.1)" : "transparent",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            color: liked ? "#ea580c" : "var(--txs)",
            transition: "all .2s",
            animation: liked ? "htHeart .4s ease" : ""
          }}
        >
          {liked ? "❤️" : "🤍"} {likes.count}
        </button>
        <button
          onClick={toggleMode}
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: "var(--bgr)",
            border: "1px solid var(--bd)",
            cursor: "pointer",
            fontSize: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          {mode === "light" ? "🌙" : "☀️"}
        </button>
        <Avatar user={me} size={26} />
      </div>
    </div>
  );
}
