import React, { useState } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { AVATARS, PALETTE } from "../../constants/appConstants";
import { saveSession, saveUsers, getUsers } from "../../utils/storageUtils";
import Icon from "../common/Icon";
import PortfolioProfileCard from "../common/PortfolioProfileCard";

export default function SettingsPage({
  me,
  setMe,
  mode,
  toggleMode,
  onResetSample,
  habits,
  totalDays,
  bestStreak,
  canInstall,
  onInstall
}) {
  const [name, setName] = useState(me?.name || "Belintan Ben");
  const [avatar, setAvatar] = useState(me?.avatar || "🏆");
  const [color, setColor] = useState(me?.color || "#ea580c");
  const [savedMsg, setSavedMsg] = useState("");

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const updated = { ...me, name: name.trim(), avatar, color };
    setMe(updated);
    saveSession(updated);
    const users = getUsers().map((u) => (u.uid === updated.uid ? updated : u));
    saveUsers(users);
    setSavedMsg("Profile updated successfully!");
    setTimeout(() => setSavedMsg(""), 3000);
  };

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 860, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: "#ea580c", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
          Employee ID · Portfolio · App Settings
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px" }}>
          Profile &amp; Settings
        </h1>
        <p style={{ fontSize: 12.5, color: "var(--txm)", marginTop: 4 }}>
          {APP_CONFIG.brand.name} · {habits.length} habits · {totalDays} total logs · {bestStreak}d best streak
        </p>
      </div>

      {/* Employee ID, Portfolio Works & Animated Social Media Preview Slider */}
      <div style={{ marginBottom: 20 }}>
        <PortfolioProfileCard me={me} bestStreak={bestStreak} totalDays={totalDays} />
      </div>

      {savedMsg && (
        <div
          className="ht-in"
          style={{
            padding: "11px 16px",
            background: "rgba(16, 185, 129, 0.14)",
            border: "1px solid #10b981",
            borderRadius: 12,
            color: "#10b981",
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 16
          }}
        >
          {savedMsg}
        </div>
      )}

      {/* Installable App Card */}
      <div
        className="ht-card"
        style={{
          marginBottom: 18,
          background: "linear-gradient(135deg, rgba(234,88,12,0.12), var(--bgc) 60%, rgba(16,185,129,0.1))",
          borderColor: "rgba(234,88,12,0.3)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 14
        }}
      >
        <div>
          <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)" }}>
            Install {APP_CONFIG.brand.name}
          </div>
          <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 3 }}>
            {canInstall
              ? "Ready to install directly to your desktop or home screen as a standalone app."
              : "Use your browser menu → Add to Home Screen / Install App to launch offline."}
          </div>
        </div>
        <button onClick={onInstall} className="ht-btn pr">
          <Icon name="download" size={14} /> {canInstall ? "Install App Now" : "How to Install"}
        </button>
      </div>

      {/* Profile Card */}
      <div className="ht-card" style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)", marginBottom: 14 }}>
          Profile Information
        </div>
        <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
              Display Name
            </label>
            <input
              type="text"
              className="ht-inp"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
              Avatar Icon
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setAvatar(av)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    fontSize: 18,
                    background: avatar === av ? "rgba(234, 88, 12, 0.2)" : "var(--bgr)",
                    border: avatar === av ? "2px solid #ea580c" : "1px solid var(--bd)",
                    cursor: "pointer"
                  }}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
              Accent Color
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Accent ${c}`}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: c,
                    border: color === c ? "2px solid #fff" : "none",
                    outline: color === c ? `2px solid ${c}` : "none",
                    cursor: "pointer"
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <button type="submit" className="ht-btn pr sm">
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Theme & Sample Data */}
      <div className="ht-card">
        <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)", marginBottom: 14 }}>
          Appearance &amp; Data
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>Theme Mode</div>
              <div style={{ fontSize: 11.5, color: "var(--txm)" }}>Switch between Obsidian Dark and Warm Light</div>
            </div>
            <button onClick={toggleMode} className="ht-btn sm">
              <Icon name={mode === "dark" ? "sun" : "moon"} size={14} />
              {mode === "dark" ? "Warm Light" : "Obsidian Dark"}
            </button>
          </div>
          <div style={{ borderTop: "1px solid var(--bd)", paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>Reset Sample Data</div>
              <div style={{ fontSize: 11.5, color: "var(--txm)" }}>Restore starter habits and Fitness workout metrics</div>
            </div>
            <button onClick={onResetSample} className="ht-btn sm em">
              <Icon name="zap" size={14} /> Load Starter Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
