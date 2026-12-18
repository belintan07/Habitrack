import React, { useState } from "react";
import FeedPage from "./FeedPage";
import BoardPage from "./BoardPage";
import DiscoverPage from "./DiscoverPage";

export default function CommunityPage({
  feed,
  users,
  me,
  habits,
  doneToday,
  totalDays,
  bestStreak,
  liked,
  likes,
  toggleLike
}) {
  const [subTab, setSubTab] = useState("board");

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            Global Accountability Network
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px" }}>
            Community Hub
          </h1>
        </div>

        <div
          style={{
            display: "flex",
            background: "var(--bgr)",
            padding: 4,
            borderRadius: 999,
            border: "1px solid var(--bd)"
          }}
        >
          {[
            { id: "board", label: "Leaderboard" },
            { id: "feed", label: "Live Feed" },
            { id: "members", label: "Members" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              style={{
                padding: "7px 15px",
                borderRadius: 999,
                border: "none",
                background: subTab === tab.id ? "linear-gradient(135deg, #ea580c, #f97316)" : "transparent",
                color: subTab === tab.id ? "#ffffff" : "var(--txs)",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "board" && (
        <BoardPage users={users} me={me} habits={habits} totalDays={totalDays} bestStreak={bestStreak} />
      )}
      {subTab === "feed" && (
        <FeedPage
          feed={feed}
          users={users}
          me={me}
          habits={habits}
          doneToday={doneToday}
          totalDays={totalDays}
          bestStreak={bestStreak}
          liked={liked}
          likes={likes}
          toggleLike={toggleLike}
        />
      )}
      {subTab === "members" && <DiscoverPage users={users} me={me} />}
    </div>
  );
}
