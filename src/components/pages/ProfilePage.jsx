import React from 'react';
import Avatar from '../common/Avatar';
import { timeAgo } from '../../utils/dateUtils';

export default function ProfilePage({ me, habits, feed, totalDays, bestStreak, users }) {
  const myFeed = feed.filter((f) => f.uid === me.uid);
  const isOwner = users.find((u) => u.uid === me.uid)?.isOwner;

  return (
    <div style={{ padding: "14px 16px" }}>
      <div className="ht-fd" style={{ fontSize: 21, fontWeight: 700, color: "var(--tx)", letterSpacing: -0.5, marginBottom: 14 }}>
        My Profile
      </div>
      <div
        style={{
          background: `linear-gradient(135deg, ${me.color}10, var(--bgc))`,
          border: `1.5px solid ${me.color}44`,
          borderRadius: 14,
          padding: "16px",
          marginBottom: 14,
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -10,
            top: -10,
            fontSize: 70,
            opacity: 0.05,
            userSelect: "none"
          }}
        >
          {me.avatar}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14, flexWrap: "wrap" }}>
          <Avatar user={me} size={58} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <span className="ht-fd" style={{ fontSize: 20, fontWeight: 700, color: "var(--tx)", letterSpacing: -0.5 }}>
                {me.name}
              </span>
              {isOwner && (
                <span className="ht-badge" style={{ background: "rgba(234, 88, 12, .15)", color: "#ea580c" }}>
                  👑 Owner
                </span>
              )}
            </div>
            <span className="ht-badge" style={{ background: "rgba(234, 88, 12, .1)", color: "#ea580c", marginTop: 5, display: "inline-block" }}>
              {me.uid}
            </span>
            <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 5 }}>
              Joined {me.createdAt}
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {[
            { l: "Habits", v: habits.length, c: me.color },
            { l: "Days", v: totalDays, c: "#16a34a" },
            { l: "Streak", v: `${bestStreak}🔥`, c: "#f59e0b" }
          ].map((s) => (
            <div key={s.l} style={{ background: "var(--bgc)", borderRadius: 8, padding: "9px 10px", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
              <div className="ht-fd" style={{ fontSize: 20, fontWeight: 700, color: s.c, lineHeight: 1 }}>
                {s.v}
              </div>
              <div style={{ fontSize: 9, color: "var(--txm)", marginTop: 3, fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase" }}>
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </div>

      {myFeed.length > 0 && (
        <div className="ht-card">
          <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 10 }}>
            My Recent Activity
          </div>
          {myFeed.slice(0, 6).map((item, i) => (
            <div key={item.id || i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--bd)", fontSize: 13 }}>
              <span style={{ fontSize: 15 }}>{item.icon || "◎"}</span>
              <span style={{ flex: 1, color: "var(--txs)" }}>
                {item.action === "completed"
                  ? `Completed ${item.habit}`
                  : item.action === "joined"
                  ? "Joined community"
                  : `Added: ${item.habit || ""}`}
              </span>
              <span style={{ fontSize: 10, color: "var(--txm)", flexShrink: 0 }}>
                {timeAgo(item.ts || new Date().toISOString())}
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 14, textAlign: "center", fontSize: 11, color: "var(--txm)", lineHeight: 2 }}>
        Fitness and Habitrackzz · Built by Belintan B. · @d_freakyy_boy<br />
        BLN-2026-001 · TICFIBER · Studio · Tuticorin, IN · © 2026
      </div>
    </div>
  );
}
