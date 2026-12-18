import React, { useState } from 'react';
import Avatar from '../common/Avatar';
import Spinner from '../common/Spinner';
import { PALETTE, AVATARS } from '../../constants/appConstants';

export default function JoinScreen({ onJoin, users, mode, toggleMode }) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("🌟");
  const [color, setColor] = useState(PALETTE[1]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const go = async () => {
    if (name.trim().length < 2) {
      setErr("Min 2 characters");
      return;
    }
    setErr("");
    setLoading(true);
    await onJoin(name.trim(), avatar, color);
    setLoading(false);
  };

  const demos = [
    { name: "Belintan Ben", avatar: "🏆", color: "#ea580c", badge: "👑 Owner" },
    { name: "Arjun Sharma", avatar: "🌟", color: "#6366f1" },
    { name: "Priya Nair", avatar: "🚀", color: "#f59e0b" }
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div
        style={{
          padding: "14px 20px",
          borderBottom: "1px solid var(--bd)",
          background: "var(--bgc)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "#ea580c",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15
            }}
          >
            📋
          </div>
          <div>
            <div className="ht-fd" style={{ fontSize: 16, fontWeight: 700, color: "var(--tx)", letterSpacing: "-.3px", lineHeight: 1 }}>
              Fitness &amp; Habitrackzz
            </div>
            <div style={{ fontSize: 9, color: "var(--txm)", letterSpacing: "1.5px", fontWeight: 600 }}>
              AI AGENT APP
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", animation: "htPulse 2s infinite" }} />
            <span style={{ fontSize: 11, color: "var(--txs)" }}>{users.length} members</span>
          </div>
          <button
            onClick={toggleMode}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "var(--bgr)",
              border: "1px solid var(--bd)",
              cursor: "pointer",
              fontSize: 15,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {mode === "light" ? "🌙" : "☀️"}
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px", overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div className="ht-up" style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>
              👑 Built by BELINTAN B. · @d_freakyy_boy
            </div>
            <h1 className="ht-fd" style={{ fontSize: "clamp(30px, 8vw, 48px)", fontWeight: 800, color: "var(--tx)", lineHeight: 1.05, letterSpacing: -2, marginBottom: 10 }}>
              Join the world's<br />
              <em style={{ color: "#ea580c", fontStyle: "italic", fontWeight: 300 }}>discipline</em> community.
            </h1>
            <p style={{ fontSize: 13, color: "var(--txs)", lineHeight: 1.7 }}>
              "Ini excuses ku chance illa" — Track every day. Build real habits. Connect with people worldwide.
            </p>
          </div>

          {/* Form Card */}
          <div className="ht-card ht-in" style={{ marginBottom: 16, borderColor: "rgba(234, 88, 12, .3)" }}>
            {step === 1 ? (
              <div>
                <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10 }}>
                  Your Name
                </div>
                <input
                  className="ht-inp"
                  placeholder="Enter your full name"
                  value={name}
                  autoFocus
                  onChange={(e) => {
                    setName(e.target.value);
                    setErr("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && name.trim().length >= 2) setStep(2);
                  }}
                />
                {err && <p style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>⚠ {err}</p>}
                <button
                  className="ht-btn pr"
                  style={{ width: "100%", justifyContent: "center", marginTop: 12 }}
                  onClick={() => {
                    if (name.trim().length >= 2) setStep(2);
                    else setErr("Min 2 characters");
                  }}
                >
                  Choose Avatar →
                </button>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10 }}>
                  Pick Avatar &amp; Color
                </div>
                <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 14 }}>
                  {AVATARS.map((a) => (
                    <button
                      key={a}
                      onClick={() => setAvatar(a)}
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 8,
                        fontSize: 20,
                        border: `2px solid ${avatar === a ? "#ea580c" : "var(--bd)"}`,
                        background: avatar === a ? "rgba(234,88,12,.1)" : "var(--bgr)",
                        cursor: "pointer"
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                  {PALETTE.map((c) => (
                    <div
                      key={c}
                      onClick={() => setColor(c)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: c,
                        cursor: "pointer",
                        outline: color === c ? `3px solid ${c}` : "3px solid transparent",
                        outlineOffset: 2
                      }}
                    />
                  ))}
                </div>
                {/* Preview */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    background: "var(--bgr)",
                    borderRadius: 10,
                    marginBottom: 14
                  }}
                >
                  <Avatar user={{ avatar, color }} size={34} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: "var(--tx)" }}>{name}</div>
                    <div style={{ fontSize: 11, color: "var(--txm)" }}>Preview</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="ht-btn sm" onClick={() => setStep(1)}>
                    ← Back
                  </button>
                  <button className="ht-btn pr" style={{ flex: 1, justifyContent: "center" }} onClick={go} disabled={loading}>
                    {loading ? <Spinner /> : "Join Community →"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Demo Accounts */}
          <div style={{ marginTop: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ flex: 1, height: 1, background: "var(--bd)" }} />
              <span style={{ fontSize: 11, color: "var(--txm)", fontWeight: 600, letterSpacing: 0.5 }}>DEMO ACCOUNTS</span>
              <div style={{ flex: 1, height: 1, background: "var(--bd)" }} />
            </div>
            {demos.map((d) => (
              <div
                key={d.name}
                onClick={() => {
                  setName(d.name);
                  setAvatar(d.avatar);
                  setColor(d.color);
                  setStep(2);
                  setErr("");
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "11px 14px",
                  marginBottom: 8,
                  background: "var(--bgr)",
                  border: `1.5px solid ${d.badge ? "rgba(234,88,12,.35)" : "var(--bd)"}`,
                  borderRadius: 12,
                  cursor: "pointer",
                  transition: "all .15s"
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#ea580c")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = d.badge ? "rgba(234,88,12,.35)" : "var(--bd)")}
              >
                <span style={{ fontSize: 22 }}>{d.avatar}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: "var(--tx)" }}>{d.name}</span>
                    {d.badge && (
                      <span className="ht-badge" style={{ background: "rgba(234,88,12,.15)", color: "#ea580c" }}>
                        {d.badge}
                      </span>
                    )}
                  </div>
                </div>
                <span style={{ fontSize: 12, color: "#ea580c", fontWeight: 600 }}>Use →</span>
              </div>
            ))}
          </div>

          <p style={{ fontSize: 11, color: "var(--txm)", textAlign: "center", marginTop: 16, lineHeight: 1.8 }}>
            © 2026 TICFIBER · Studio · Built by Belintan B. · @d_freakyy_boy
          </p>
        </div>
      </div>
    </div>
  );
}
