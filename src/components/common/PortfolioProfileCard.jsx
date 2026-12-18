import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { getSocialStats, saveSocialStats } from "../../utils/storageUtils";
import Icon from "./Icon";

function SocialGlyph({ id, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  };

  switch (id) {
    case "instagram":
      return (
        <svg {...props}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...props}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "github":
      return (
        <svg {...props}>
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...props}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "email":
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      );
    default:
      return <Icon name="compass" size={size} />;
  }
}

export default function PortfolioProfileCard({ me, bestStreak = 0, totalDays = 0, compact = false, onOpenFull }) {
  const { portfolio } = APP_CONFIG;
  const socials = portfolio.socials;
  const [slideIdx, setSlideIdx] = useState(0);
  const [roleIdx, setRoleIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [savedStats, setSavedStats] = useState(() => getSocialStats());
  const [draft, setDraft] = useState({ stat1Value: "", stat2Value: "", stat3Value: "" });

  // Auto-slide social preview bar
  useEffect(() => {
    if (paused || editingId) return;
    const iv = setInterval(() => {
      setSlideIdx((i) => (i + 1) % socials.length);
    }, 4400);
    return () => clearInterval(iv);
  }, [paused, editingId, socials.length]);

  // Subtle rotating role subtitle on Employee ID card
  useEffect(() => {
    const iv = setInterval(() => {
      setRoleIdx((i) => (i + 1) % portfolio.roles.length);
    }, 3000);
    return () => clearInterval(iv);
  }, [portfolio.roles.length]);

  const currentSocial = socials[slideIdx];
  const getStats = (s) => ({
    ...s.defaults,
    ...(savedStats[s.id] || {})
  });

  const startEdit = (social) => {
    const cur = getStats(social);
    setDraft({
      stat1Value: cur.stat1Value === "—" ? "" : cur.stat1Value,
      stat2Value: cur.stat2Value === "—" ? "" : cur.stat2Value,
      stat3Value: cur.stat3Value === "—" ? "" : cur.stat3Value
    });
    setEditingId(social.id);
    setPaused(true);
  };

  const commitEdit = (e, social) => {
    e.preventDefault();
    const updated = {
      ...savedStats,
      [social.id]: {
        stat1Value: draft.stat1Value.trim() || "—",
        stat2Value: draft.stat2Value.trim() || "—",
        stat3Value: draft.stat3Value.trim() || social.defaults.stat3Value
      }
    };
    setSavedStats(updated);
    saveSocialStats(updated);
    setEditingId(null);
    setPaused(false);
  };

  // Decorative mini QR matrix representing Employee ID
  const qrCells = [
    1, 1, 1, 0, 1, 1, 1,
    1, 0, 1, 1, 1, 0, 1,
    1, 1, 1, 0, 1, 1, 1,
    0, 1, 0, 1, 0, 1, 0,
    1, 1, 1, 1, 0, 0, 1,
    1, 0, 1, 0, 1, 1, 0,
    1, 1, 1, 0, 1, 0, 1
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 12 : 16 }}>
      {/* 1. COMPACT EMPLOYEE ID + PORTFOLIO CARD */}
      <div
        className="ht-card fh-shimmer"
        style={{
          padding: compact ? "16px 18px" : "20px 22px",
          borderRadius: 18,
          borderColor: "rgba(0, 112, 173, 0.38)",
          background:
            "radial-gradient(circle at 88% 18%, rgba(18, 171, 219, 0.16), transparent 46%), radial-gradient(circle at 8% 92%, rgba(234, 88, 12, 0.14), transparent 45%), var(--bgc)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Top Lanyard Slot visual */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                display: "inline-block",
                width: 28,
                height: 6,
                borderRadius: 999,
                background: "linear-gradient(90deg, #0070AD, #12ABDB, #ea580c)"
              }}
            />
            <span style={{ fontSize: 10, fontWeight: 800, color: "#12ABDB", letterSpacing: 1.2, textTransform: "uppercase" }}>
              Employee ID · {portfolio.organization}
            </span>
          </div>
          <span
            className="ht-badge"
            style={{ background: "rgba(16, 185, 129, 0.14)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.35)" }}
          >
            ● Active
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          {/* Photo / Avatar Badge */}
          <div
            style={{
              width: compact ? 54 : 66,
              height: compact ? 54 : 66,
              borderRadius: 16,
              background: "linear-gradient(135deg, #0070AD, #ea580c)",
              padding: 2.5,
              flexShrink: 0,
              boxShadow: "0 8px 24px rgba(0, 112, 173, 0.28)"
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 13.5,
                background: "var(--bgc)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: compact ? 24 : 30
              }}
            >
              {me?.avatar || "🏆"}
            </div>
          </div>

          {/* Core Identity Fields */}
          <div style={{ flex: "1 1 200px", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: compact ? 16 : 20, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.4px" }}>
                {portfolio.displayName}
              </span>
              <span
                className="ht-badge"
                style={{
                  background: "rgba(234, 88, 12, 0.14)",
                  color: "#fb923c",
                  fontFamily: "monospace",
                  letterSpacing: 0.5
                }}
              >
                {portfolio.employeeId}
              </span>
            </div>

            <div
              key={roleIdx}
              className="ht-up"
              style={{ fontSize: 12.5, fontWeight: 700, color: "#12ABDB", marginTop: 3 }}
            >
              {portfolio.roles[roleIdx]}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 11, color: "var(--txm)", marginTop: 6 }}>
              <span>{portfolio.location}</span>
              <span>· {bestStreak}d streak · {totalDays} logs</span>
            </div>
          </div>

          {/* Mini QR + Action CTA */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginLeft: "auto" }}>
            {!compact && (
              <a
                href={portfolio.url}
                target="_blank"
                rel="noopener noreferrer"
                title="Open live portfolio"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 4.5px)",
                  gap: 2,
                  padding: 7,
                  borderRadius: 10,
                  background: "#ffffff",
                  border: "1px solid var(--bd)",
                  flexShrink: 0
                }}
              >
                {qrCells.map((on, i) => (
                  <span key={i} style={{ width: 4.5, height: 4.5, borderRadius: 1, background: on ? "#0f172a" : "transparent" }} />
                ))}
              </a>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <a
                href={portfolio.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ht-btn sm pr"
                style={{ textDecoration: "none", justifyContent: "center" }}
              >
                Portfolio <Icon name="arrowRight" size={13} />
              </a>
              {compact && onOpenFull && (
                <button onClick={onOpenFull} className="ht-btn sm" style={{ justifyContent: "center", fontSize: 11 }}>
                  Full ID &amp; Works
                </button>
              )}
            </div>
          </div>
        </div>

        {/* My Works Compact Grid (shown in full Profile view) */}
        {!compact && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--bd)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.7 }}>
                My Featured Works
              </span>
              <a
                href={portfolio.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 11.5, fontWeight: 600, color: "#12ABDB", textDecoration: "none" }}
              >
                {portfolio.title} →
              </a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))", gap: 10 }}>
              {portfolio.works.map((work) => (
                <a
                  key={work.id}
                  href={work.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fh-card-lift"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    padding: "11px 13px",
                    borderRadius: 12,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    borderTop: `2.5px solid ${work.accent}`,
                    textDecoration: "none",
                    transition: "transform 0.2s ease, border-color 0.2s ease"
                  }}
                >
                  <span style={{ fontSize: 9.5, fontWeight: 700, color: work.accent, textTransform: "uppercase", letterSpacing: 0.5 }}>
                    {work.tag}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)" }}>{work.name}</span>
                  <span style={{ fontSize: 11, color: "var(--txm)", lineHeight: 1.4 }}>{work.summary}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. ANIMATED SOCIAL MEDIA PROFILE PREVIEW SLIDER BAR */}
      <div
        className="ht-card"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => !editingId && setPaused(false)}
        style={{ padding: compact ? "14px 16px" : "18px 20px", borderRadius: 18, overflow: "hidden" }}
      >
        {/* Header + Controls */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: currentSocial.accent, textTransform: "uppercase", letterSpacing: 0.8 }}>
              Social Profile Preview Slider {paused ? "· Paused" : "· Auto"}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>
              All Profiles &amp; Stats
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              onClick={() => {
                setEditingId(null);
                setSlideIdx((i) => (i - 1 + socials.length) % socials.length);
              }}
              className="ht-btn sm"
              style={{ padding: "5px 8px" }}
              aria-label="Previous social profile"
            >
              <Icon name="chevronLeft" size={14} />
            </button>
            <button
              onClick={() => {
                setEditingId(null);
                setSlideIdx((i) => (i + 1) % socials.length);
              }}
              className="ht-btn sm"
              style={{ padding: "5px 8px" }}
              aria-label="Next social profile"
            >
              <Icon name="chevronRight" size={14} />
            </button>
          </div>
        </div>

        {/* Platform Selector Pills */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 8 }}>
          {socials.map((s, i) => {
            const active = i === slideIdx;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setEditingId(null);
                  setSlideIdx(i);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "5px 11px",
                  borderRadius: 999,
                  border: active ? `1px solid ${s.accent}` : "1px solid var(--bd)",
                  background: active ? `${s.accent}22` : "var(--bgr)",
                  color: active ? s.accent : "var(--txs)",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s ease"
                }}
              >
                <SocialGlyph id={s.id} size={13} />
                <span>{s.platform}</span>
              </button>
            );
          })}
        </div>

        {/* Animated Auto-Advance Progress Bar */}
        <div style={{ height: 3, borderRadius: 999, background: "var(--bgr)", overflow: "hidden", marginBottom: 12 }}>
          <div
            key={`${slideIdx}-${paused ? "p" : "r"}`}
            className={!paused && !editingId ? "fh-slide-progress" : ""}
            style={{
              height: "100%",
              width: "100%",
              background: currentSocial.gradient,
              transform: paused || editingId ? "scaleX(0.4)" : undefined
            }}
          />
        </div>

        {/* Sliding Track */}
        <div style={{ overflow: "hidden", borderRadius: 14 }}>
          <div
            style={{
              display: "flex",
              transform: `translate3d(-${slideIdx * 100}%, 0, 0)`,
              transition: "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          >
            {socials.map((s) => {
              const stats = getStats(s);
              const isEditing = editingId === s.id;
              return (
                <div
                  key={s.id}
                  style={{
                    minWidth: "100%",
                    padding: "16px",
                    borderRadius: 14,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    position: "relative",
                    overflow: "hidden"
                  }}
                >
                  {/* Platform gradient accent ribbon */}
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3.5, background: s.gradient }} />

                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
                    {/* Platform Avatar Ring */}
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        background: s.gradient,
                        padding: 2.5,
                        flexShrink: 0
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          borderRadius: "50%",
                          background: "var(--bgc)",
                          color: s.accent,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                      >
                        <SocialGlyph id={s.id} size={20} />
                      </div>
                    </div>

                    <div style={{ flex: "1 1 160px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: "var(--tx)" }}>{s.platform}</span>
                        <span style={{ fontSize: 12, color: s.accent, fontWeight: 600 }}>{s.handle}</span>
                      </div>
                      <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 3, lineHeight: 1.45 }}>
                        {s.bio}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {s.editable && !isEditing && (
                        <button onClick={() => startEdit(s)} className="ht-btn sm" style={{ fontSize: 11, padding: "5px 10px" }}>
                          Edit
                        </button>
                      )}
                      <a
                        href={s.url}
                        target={s.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel={s.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                        className="ht-btn sm pr"
                        style={{ background: s.gradient, textDecoration: "none", fontSize: 11.5 }}
                      >
                        Open <Icon name="arrowRight" size={12} />
                      </a>
                    </div>
                  </div>

                  {/* Stats Strip OR Inline Edit Form */}
                  {isEditing ? (
                    <form
                      onSubmit={(e) => commitEdit(e, s)}
                      style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--bd)" }}
                    >
                      <input
                        className="ht-inp"
                        style={{ padding: "7px 10px", fontSize: 12 }}
                        placeholder={s.defaults.stat1Label}
                        value={draft.stat1Value}
                        onChange={(e) => setDraft({ ...draft, stat1Value: e.target.value })}
                      />
                      <input
                        className="ht-inp"
                        style={{ padding: "7px 10px", fontSize: 12 }}
                        placeholder={s.defaults.stat2Label}
                        value={draft.stat2Value}
                        onChange={(e) => setDraft({ ...draft, stat2Value: e.target.value })}
                      />
                      <input
                        className="ht-inp"
                        style={{ padding: "7px 10px", fontSize: 12 }}
                        placeholder={s.defaults.stat3Label}
                        value={draft.stat3Value}
                        onChange={(e) => setDraft({ ...draft, stat3Value: e.target.value })}
                      />
                      <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 6 }}>
                        <button type="button" onClick={() => { setEditingId(null); setPaused(false); }} className="ht-btn sm">
                          Cancel
                        </button>
                        <button type="submit" className="ht-btn sm em">
                          Save Counts
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        gap: 8,
                        marginTop: 14,
                        paddingTop: 12,
                        borderTop: "1px solid var(--bd)"
                      }}
                    >
                      {[
                        { label: stats.stat1Label, value: stats.stat1Value },
                        { label: stats.stat2Label, value: stats.stat2Value },
                        { label: stats.stat3Label, value: stats.stat3Value }
                      ].map((item) => (
                        <div key={item.label} style={{ textAlign: "center", padding: "6px 4px", borderRadius: 10, background: "var(--bgc)", border: "1px solid var(--bd)" }}>
                          <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", fontVariantNumeric: "tabular-nums" }}>
                            {item.value}
                          </div>
                          <div style={{ fontSize: 10, color: "var(--txm)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4, marginTop: 1 }}>
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ fontSize: 10.5, color: "var(--txm)", marginTop: 8 }}>{s.note}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
