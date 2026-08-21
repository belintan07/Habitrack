import React from 'react';
import Avatar from '../common/Avatar';

export default function BoardPage({ users, me, habits, totalDays, bestStreak }) {
  const top = [
    { rank: 1, name: "Belintan Ben", avatar: "🏆", color: "#ea580c", stat: "4 habits · 28 days", badge: "👑", score: 28 },
    { rank: 2, name: "Arjun Sharma", avatar: "🌟", color: "#6366f1", stat: "2 habits · 18 days", badge: "", score: 18 },
    { rank: 3, name: "Priya Nair", avatar: "🚀", color: "#f59e0b", stat: "3 habits · 14 days", badge: "", score: 14 }
  ];

  return (
    <div style={{ padding: "14px 16px" }}>
      <div className="ht-fd" style={{ fontSize: 21, fontWeight: 700, color: "var(--tx)", letterSpacing: -0.5, marginBottom: 4 }}>
        Leaderboard
      </div>
      <p style={{ fontSize: 12, color: "var(--txm)", marginBottom: 16 }}>
        Global rankings by consistency
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, marginBottom: 16 }}>
        {[
          { l: "Members", v: users.length, c: "#ea580c", sub: "worldwide" },
          { l: "My Days", v: totalDays, c: "#16a34a", sub: "logged" },
          { l: "My Streak", v: `${bestStreak}🔥`, c: "#f59e0b", sub: "days best" },
          { l: "My Habits", v: habits.length, c: "#6366f1", sub: "tracking" }
        ].map((s) => (
          <div key={s.l} style={{ background: "var(--bgr)", borderRadius: 10, padding: "12px 14px" }}>
            <div className="ht-fd" style={{ fontSize: 24, fontWeight: 700, color: s.c, lineHeight: 1 }}>
              {s.v}
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--tx)", marginTop: 3 }}>
              {s.l}
            </div>
            <div style={{ fontSize: 10, color: "var(--txm)" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 10 }}>
        🏆 Top Members
      </div>

      {top.map((r, i) => (
        <div
          key={r.rank}
          className="ht-card"
          style={{
            marginBottom: 8,
            borderLeft: `3px solid ${r.color}`,
            animation: `htUp .3s ease ${i * 0.08}s both`
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="ht-fd" style={{ fontSize: 22, fontWeight: 800, color: "var(--txm)", width: 26 }}>
              #{r.rank}
            </div>
            <Avatar user={r} size={40} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: "var(--tx)" }}>{r.name}</span>
                {r.badge && (
                  <span className="ht-badge" style={{ background: "rgba(234, 88, 12, .12)", color: "#ea580c", fontSize: 9 }}>
                    {r.badge}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 1 }}>{r.stat}</div>
            </div>
            <div style={{ width: 56 }}>
              <div style={{ width: "100%", height: 5, background: "var(--bgr)", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.round((r.score / 28) * 100)}%`, background: r.color, borderRadius: 999 }} />
              </div>
              <div style={{ fontSize: 10, color: "var(--txm)", marginTop: 2, textAlign: "right" }}>{r.score}d</div>
            </div>
          </div>
        </div>
      ))}

      <div className="ht-card" style={{ marginTop: 16, borderColor: "rgba(234, 88, 12, .2)", background: "rgba(234, 88, 12, .03)" }}>
        <div className="ht-fd" style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)", marginBottom: 8 }}>
          🚀 Share &amp; Grow
        </div>
        <p style={{ fontSize: 12, color: "var(--txs)", lineHeight: 1.7 }}>
          Share this link with friends and watch them appear in the community list instantly. Every member makes the board bigger. "Ini excuses ku chance illa" — no more excuses, just discipline.
        </p>
        <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["Deploy daily", "Ship one thing", "Help someone", "Build in public", "Stay consistent"].map((tag) => (
            <span key={tag} className="ht-badge" style={{ background: "rgba(234, 88, 12, .1)", color: "#ea580c" }}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
