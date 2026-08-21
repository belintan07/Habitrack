import React from 'react';
import Avatar from '../common/Avatar';

export default function DiscoverPage({ users, me }) {
  return (
    <div style={{ padding: "14px 16px" }}>
      <div className="ht-fd" style={{ fontSize: 21, fontWeight: 700, color: "var(--tx)", letterSpacing: -0.5, marginBottom: 4 }}>
        Community
      </div>
      <p style={{ fontSize: 12, color: "var(--txm)", marginBottom: 16 }}>
        {users.length} members · new sign-ups appear here
      </p>
      {users.map((u, i) => {
        const isMe = u.uid === me.uid;
        return (
          <div
            key={u.uid}
            className="ht-card"
            style={{
              marginBottom: 10,
              animation: `htUp .35s ease ${i * 0.06}s both`,
              borderColor: u.isOwner ? "rgba(234, 88, 12, .5)" : isMe ? "rgba(234, 88, 12, .25)" : "var(--bd)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar user={u} size={44} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: "var(--tx)" }}>{u.name}</span>
                  {u.isOwner && (
                    <span className="ht-badge" style={{ background: "rgba(234, 88, 12, .15)", color: "#ea580c" }}>
                      👑 Owner
                    </span>
                  )}
                  {isMe && (
                    <span className="ht-badge" style={{ background: "var(--bgr)", color: "var(--txm)" }}>
                      You
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: "var(--txm)",
                    marginTop: 2,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}
                >
                  {u.uid}
                </div>
                <div style={{ fontSize: 10, color: "var(--txm)" }}>Joined {u.createdAt}</div>
              </div>
            </div>
            {u.bio && (
              <div
                style={{
                  fontSize: 12,
                  color: "var(--txs)",
                  marginTop: 8,
                  fontStyle: "italic",
                  borderLeft: `2px solid ${u.color}55`,
                  paddingLeft: 8,
                  lineHeight: 1.6
                }}
              >
                "{u.bio}"
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
