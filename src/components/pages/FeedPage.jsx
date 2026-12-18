import React from 'react';
import { timeAgo } from '../../utils/dateUtils';

export default function FeedPage({
  feed,
  habits,
  doneToday,
  totalDays,
  bestStreak,
  liked,
  likes,
  toggleLike
}) {
  return (
    <div style={{ padding: "14px 16px" }}>
      {/* Like bar */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(234, 88, 12, .1), transparent)",
          border: "1px solid rgba(234, 88, 12, .25)",
          borderRadius: 14,
          padding: "14px 16px",
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4, flexWrap: "wrap" }}>
            <span style={{ fontSize: 16 }}>👑</span>
            <span className="ht-fd" style={{ fontSize: 14, fontWeight: 700, color: "var(--tx)" }}>
              Fitness and Habitrackzz
            </span>
            <span className="ht-badge" style={{ background: "rgba(234, 88, 12, .15)", color: "#ea580c" }}>
              @d_freakyy_boy
            </span>
          </div>
          <p style={{ fontSize: 11, color: "var(--txm)" }}>
            TICFIBER · Studio · Tuticorin, IN · "Ini excuses ku chance illa"
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <div style={{ textAlign: "center" }}>
            <div
              className="ht-fd"
              style={{
                fontSize: 30,
                fontWeight: 800,
                color: liked ? "#ea580c" : "var(--tx)",
                lineHeight: 1,
                transition: "color .3s"
              }}
            >
              {likes.count}
            </div>
            <div style={{ fontSize: 9, color: "var(--txm)", fontWeight: 700, letterSpacing: 0.8 }}>
              LIKES
            </div>
          </div>
          <button
            onClick={toggleLike}
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              border: `2px solid ${liked ? "#ea580c" : "var(--bd)"}`,
              background: liked ? "rgba(234, 88, 12, .12)" : "var(--bgr)",
              fontSize: 20,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all .2s",
              boxShadow: liked ? "0 0 0 4px rgba(234, 88, 12, .15)" : "none"
            }}
          >
            {liked ? "❤️" : "🤍"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
        {[
          { l: "Today", v: `${doneToday}/${habits.length}`, c: "#ea580c" },
          { l: "Streak", v: `${bestStreak}🔥`, c: "#f59e0b" },
          { l: "Days", v: totalDays, c: "#16a34a" }
        ].map((s) => (
          <div key={s.l} style={{ background: "var(--bgr)", borderRadius: 10, padding: "11px 12px" }}>
            <div className="ht-fd" style={{ fontSize: 22, fontWeight: 700, color: s.c, lineHeight: 1 }}>
              {s.v}
            </div>
            <div style={{ fontSize: 9, color: "var(--txm)", marginTop: 3, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase" }}>
              {s.l}
            </div>
          </div>
        ))}
      </div>

      {/* Feed header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" }}>
          ◎ Activity Feed
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e", animation: "htPulse 2s infinite" }} />
          <span style={{ fontSize: 10, color: "var(--txs)" }}>Live</span>
        </div>
      </div>

      {feed.length === 0 ? (
        <div style={{ textAlign: "center", padding: "32px", color: "var(--txm)", fontSize: 13 }}>
          No activity yet. Log a habit to start the feed!
        </div>
      ) : (
        feed.map((item, i) => {
          const color = item.color || "#ea580c";
          const actionStr =
            item.action === "completed"
              ? `completed ${item.icon || ""} ${item.habit}`
              : item.action === "workout"
              ? `logged ${item.habit}`
              : item.action === "joined"
              ? "joined the community 🌍"
              : `added habit ${item.icon || ""} ${item.habit || ""}`;

          return (
            <div
              key={item.id || i}
              className="ht-slide"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                padding: "10px 0",
                borderBottom: "1px solid var(--bd)",
                animationDelay: `${i * 0.03}s`
              }}
            >
              <div
                className="ht-av"
                style={{
                  width: 34,
                  height: 34,
                  background: color + "22",
                  border: `2px solid ${color}55`,
                  fontSize: 16,
                  flexShrink: 0
                }}
              >
                {item.avatar || "👤"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: "var(--tx)", lineHeight: 1.5 }}>
                  <span style={{ fontWeight: 600 }}>{item.name}</span>{" "}
                  <span style={{ color: "var(--txs)" }}>{actionStr}</span>
                </div>
                {item.streak > 1 && (
                  <span
                    className="ht-badge"
                    style={{
                      background: "rgba(245, 158, 11, .12)",
                      color: "#f59e0b",
                      marginTop: 3,
                      display: "inline-flex"
                    }}
                  >
                    {`🔥 ${item.streak} streak`}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 10, color: "var(--txm)", flexShrink: 0, paddingTop: 2 }}>
                {timeAgo(item.ts || new Date().toISOString())}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
