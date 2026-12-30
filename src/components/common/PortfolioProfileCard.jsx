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
    case "snapchat":
      return (
        <svg {...props}>
          <path d="M12 3.5c-2.6 0-4.4 1.8-4.4 4.5v1.6c-.4.2-1 .2-1.4.4-.5.2-.5.9 0 1.2.4.2 1 .3 1.2.6-.3.9-1.2 2-2.4 2.5-.5.2-.4.9.1 1.1.8.2 1.7.4 2.1.8.3.3.2.8.6 1 .5.2 1.1 0 1.8.3.6.3 1.3.9 2.4.9s1.8-.6 2.4-.9c.7-.3 1.3-.1 1.8-.3.4-.2.3-.7.6-1 .4-.4 1.3-.6 2.1-.8.5-.2.6-.9.1-1.1-1.2-.5-2.1-1.6-2.4-2.5.2-.3.8-.4 1.2-.6.5-.3.5-1 0-1.2-.4-.2-1-.2-1.4-.4V8c0-2.7-1.8-4.5-4.4-4.5Z" />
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
  const [autoPaused, setAutoPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [savedStats, setSavedStats] = useState(() => getSocialStats());
  const [draft, setDraft] = useState({ handle: "", stat1Value: "", stat2Value: "", stat3Value: "" });

  const isPaused = autoPaused || hovered || !!editingId;

  useEffect(() => {
    if (isPaused) return;
    const iv = setInterval(() => {
      setSlideIdx((i) => (i + 1) % socials.length);
    }, 4400);
    return () => clearInterval(iv);
  }, [isPaused, socials.length]);

  useEffect(() => {
    const iv = setInterval(() => {
      setRoleIdx((i) => (i + 1) % portfolio.roles.length);
    }, 3200);
    return () => clearInterval(iv);
  }, [portfolio.roles.length]);

  const currentSocial = socials[slideIdx];
  const getSocialView = (s) => {
    const custom = savedStats[s.id] || {};
    const handle = custom.handle || s.handle;
    const url =
      s.id === "snapchat" && custom.handle
        ? `https://www.snapchat.com/add/${encodeURIComponent(custom.handle.replace(/^@/, ""))}`
        : s.url;
    return {
      handle,
      url,
      stat1Label: s.defaults.stat1Label,
      stat1Value: custom.stat1Value || s.defaults.stat1Value,
      stat2Label: s.defaults.stat2Label,
      stat2Value: custom.stat2Value || s.defaults.stat2Value,
      stat3Label: s.defaults.stat3Label,
      stat3Value: custom.stat3Value || s.defaults.stat3Value
    };
  };

  const startEdit = (social) => {
    const cur = getSocialView(social);
    setDraft({
      handle: social.id === "snapchat" && !savedStats[social.id]?.handle ? "" : cur.handle,
      stat1Value: savedStats[social.id]?.stat1Value || "",
      stat2Value: savedStats[social.id]?.stat2Value || "",
      stat3Value: savedStats[social.id]?.stat3Value || ""
    });
    setEditingId(social.id);
  };

  const commitEdit = (e, social) => {
    e.preventDefault();
    const cleanHandle = draft.handle.trim();
    const updated = {
      ...savedStats,
      [social.id]: {
        handle: social.id === "snapchat" ? (cleanHandle ? (cleanHandle.startsWith("@") ? cleanHandle : `@${cleanHandle}`) : "") : cleanHandle || social.handle,
        stat1Value: draft.stat1Value.trim() || social.defaults.stat1Value,
        stat2Value: draft.stat2Value.trim() || social.defaults.stat2Value,
        stat3Value: draft.stat3Value.trim() || social.defaults.stat3Value
      }
    };
    setSavedStats(updated);
    saveSocialStats(updated);
    setEditingId(null);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.url);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Barcode widths matching Portfolio_New ID pass aesthetic
  const barcodeBars = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2];

  const marqueeItems = [...socials, ...socials];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 12 : 16 }}>
      {/* 1. EMPLOYEE ID PASS + EXPERIENCE/EDUCATION + WORKS */}
      <div
        className="ht-card fh-shimmer"
        style={{
          padding: compact ? "16px 18px" : "20px 22px",
          borderRadius: 20,
          borderColor: "rgba(18, 171, 219, 0.35)",
          background:
            "radial-gradient(circle at 88% 18%, rgba(18, 171, 219, 0.16), transparent 46%), radial-gradient(circle at 8% 92%, rgba(234, 88, 12, 0.14), transparent 45%), var(--bgc)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Top Lanyard Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                display: "inline-block",
                width: 30,
                height: 6,
                borderRadius: 999,
                background: "linear-gradient(90deg, #0F5C4D, #0070AD, #12ABDB, #ea580c)"
              }}
            />
            <span style={{ fontSize: 10, fontWeight: 800, color: "#12ABDB", letterSpacing: 1.2, textTransform: "uppercase" }}>
              Employee ID · {portfolio.employeeId}
            </span>
          </div>
          <span
            className="ht-badge"
            style={{ background: "rgba(16, 185, 129, 0.16)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.38)" }}
          >
            ● {portfolio.status}
          </span>
        </div>

        {/* Avatar + Identity + CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div
              style={{
                width: compact ? 60 : 76,
                height: compact ? 60 : 76,
                borderRadius: 18,
                background: "linear-gradient(135deg, #8B0A1E, #C8102E, #D4AF37)",
                padding: 2.5,
                boxShadow: "0 10px 26px rgba(200, 16, 46, 0.30)"
              }}
            >
              {!imgErr && portfolio.avatarImage ? (
                <img
                  src={portfolio.avatarImage}
                  alt="Belintan B Employee ID Portrait"
                  onError={() => setImgErr(true)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                    borderRadius: 15.5,
                    display: "block"
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: 15.5,
                    background: "var(--bgc)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: compact ? 24 : 30
                  }}
                >
                  {me?.avatar || "🏆"}
                </div>
              )}
            </div>
            {/* Attached Animated Merged Sub-Logo Badge */}
            <img
              src="/brand/profile-sub-logo.gif"
              alt="Habitrack animated 7 sub-logo"
              title="HABITRACK · Animated Sub-Logo"
              style={{
                position: "absolute",
                right: -8,
                bottom: -8,
                width: compact ? 28 : 34,
                height: compact ? 28 : 34,
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #0D0D0F",
                boxShadow: "0 0 14px rgba(212, 175, 55, 0.5)",
                background: "#0D0D0F"
              }}
            />
          </div>

          <div style={{ flex: "1 1 210px", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: compact ? 17 : 21, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.4px" }}>
                {portfolio.displayName}
              </span>
              <span className="ht-badge" style={{ background: "rgba(221, 42, 123, 0.14)", color: "#f472b6", textTransform: "none" }}>
                {portfolio.instagramHandle}
              </span>
            </div>
            <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 2 }}>{portfolio.subtitle}</div>
            <div key={roleIdx} className="ht-up" style={{ fontSize: 12.5, fontWeight: 700, color: "#12ABDB", marginTop: 3 }}>
              {portfolio.roles[roleIdx]}
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginLeft: "auto" }}>
            <a
              href={portfolio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ht-btn sm pr"
              style={{ textDecoration: "none" }}
            >
              Visit Portfolio <Icon name="arrowRight" size={13} />
            </a>
            <button onClick={handleCopyUrl} className="ht-btn sm" title="Copy portfolio URL">
              {copied ? "Copied!" : "Copy Link"}
            </button>
            {compact && onOpenFull && (
              <button onClick={onOpenFull} className="ht-btn sm">
                Full ID &amp; Works
              </button>
            )}
          </div>
        </div>

        {/* Exact 6-field Employee ID Meta Grid (matches Portfolio_New) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
            gap: 8,
            marginTop: 14,
            paddingTop: 12,
            borderTop: "1px solid var(--bd)"
          }}
        >
          {[
            { label: "Profile ID", value: portfolio.employeeId },
            { label: "Status", value: portfolio.status, color: "#10b981" },
            { label: "Affiliation", value: portfolio.organization, href: portfolio.organizationUrl },
            { label: "Education", value: portfolio.education },
            { label: "Location", value: portfolio.location },
            { label: "Habitrackzz", value: `${bestStreak}d · ${totalDays} logs`, color: "#fb923c" }
          ].map((f) => (
            <div
              key={f.label}
              style={{
                padding: "8px 10px",
                borderRadius: 10,
                background: "var(--bgr)",
                border: "1px solid var(--bd)"
              }}
            >
              <div style={{ fontSize: 9.5, fontWeight: 700, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                {f.label}
              </div>
              {f.href ? (
                <a
                  href={f.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 12, fontWeight: 800, color: "#12ABDB", textDecoration: "none", display: "block", marginTop: 1 }}
                >
                  {f.value}
                </a>
              ) : (
                <div style={{ fontSize: 12, fontWeight: 800, color: f.color || "var(--tx)", marginTop: 1 }}>
                  {f.value}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* My Works Focus Chips + Barcode Strip */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {portfolio.worksFocus.map((chip) => (
              <span
                key={chip}
                className="ht-badge"
                style={{
                  background: "var(--bgr)",
                  color: "var(--txs)",
                  border: "1px solid var(--bd)",
                  textTransform: "none",
                  fontWeight: 600
                }}
              >
                {chip}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }} aria-hidden="true">
            <div style={{ display: "flex", alignItems: "center", gap: 1.5, height: 22 }}>
              {barcodeBars.map((w, i) => (
                <span key={i} style={{ width: w, height: i % 4 === 0 ? 22 : 18, background: "var(--tx)", opacity: 0.72, borderRadius: 0.5 }} />
              ))}
            </div>
            <span style={{ fontSize: 9.5, fontWeight: 800, color: "#10b981", letterSpacing: 1 }}>VERCEL · LIVE</span>
          </div>
        </div>

        {/* Full Profile View: Experience, Education & Real GitHub Works */}
        {!compact && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12, marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--bd)" }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 8 }}>
                  Experience
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {portfolio.experience.map((exp) => (
                    <div key={exp.role} style={{ padding: "9px 11px", borderRadius: 10, background: "var(--bgr)", border: "1px solid var(--bd)" }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--tx)" }}>{exp.role}</div>
                      <div style={{ fontSize: 10.5, fontWeight: 600, color: "#12ABDB", marginTop: 1 }}>{exp.meta}</div>
                      <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 2, lineHeight: 1.4 }}>{exp.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 8 }}>
                  Education
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {portfolio.educationList.map((edu) => (
                    <div key={edu.degree} style={{ padding: "9px 11px", borderRadius: 10, background: "var(--bgr)", border: "1px solid var(--bd)" }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--tx)" }}>{edu.degree}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#10b981", marginTop: 2 }}>{edu.meta}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--bd)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 6 }}>
                <span style={{ fontSize: 10.5, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.7 }}>
                  My Featured Works &amp; Repositories
                </span>
                <a href={portfolio.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11.5, fontWeight: 600, color: "#12ABDB", textDecoration: "none" }}>
                  Open Live Portfolio →
                </a>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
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
                      textDecoration: "none"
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
          </>
        )}
      </div>

      {/* 2. SOCIAL MEDIA PREVIEWS + ANIMATED SLIDER BAR + MARQUEE TICKER */}
      <div
        className="ht-card"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ padding: compact ? "14px 16px" : "18px 20px", borderRadius: 20, overflow: "hidden" }}
      >
        {/* Header + Controls (Prev / Pause-Play / Next) */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: currentSocial.accent, textTransform: "uppercase", letterSpacing: 0.8 }}>
              Social Media Previews {isPaused ? "· Paused" : "· Auto-Sliding"}
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)" }}>
              Hover to pause or pick any channel below
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              onClick={() => { setEditingId(null); setSlideIdx((i) => (i - 1 + socials.length) % socials.length); }}
              className="ht-btn sm"
              style={{ padding: "5px 8px" }}
              aria-label="Previous social profile"
            >
              <Icon name="chevronLeft" size={14} />
            </button>
            <button
              onClick={() => setAutoPaused((p) => !p)}
              className="ht-btn sm"
              style={{ padding: "5px 10px", fontSize: 11 }}
              aria-label={autoPaused ? "Resume slider" : "Pause slider"}
            >
              {autoPaused ? "Play" : "Pause"}
            </button>
            <button
              onClick={() => { setEditingId(null); setSlideIdx((i) => (i + 1) % socials.length); }}
              className="ht-btn sm"
              style={{ padding: "5px 8px" }}
              aria-label="Next social profile"
            >
              <Icon name="chevronRight" size={14} />
            </button>
          </div>
        </div>

        {/* Segmented Progress Track */}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${socials.length}, 1fr)`, gap: 5, marginBottom: 10 }}>
          {socials.map((s, i) => (
            <button
              key={`prog-${s.id}`}
              onClick={() => { setEditingId(null); setSlideIdx(i); }}
              aria-label={`Jump to ${s.platform}`}
              style={{
                height: 4,
                borderRadius: 999,
                border: "none",
                background: "var(--bgr)",
                overflow: "hidden",
                padding: 0,
                cursor: "pointer"
              }}
            >
              {i < slideIdx && <div style={{ width: "100%", height: "100%", background: s.accent, opacity: 0.75 }} />}
              {i === slideIdx && (
                <div
                  key={`${slideIdx}-${isPaused ? "p" : "r"}`}
                  className={!isPaused ? "fh-slide-progress" : ""}
                  style={{
                    width: "100%",
                    height: "100%",
                    background: s.gradient,
                    transform: isPaused ? "scaleX(0.55)" : undefined
                  }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Channel Pills */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 8 }}>
          {socials.map((s, i) => {
            const active = i === slideIdx;
            return (
              <button
                key={s.id}
                onClick={() => { setEditingId(null); setSlideIdx(i); }}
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

        {/* Sliding Stage */}
        <div style={{ overflow: "hidden", borderRadius: 14 }}>
          <div
            style={{
              display: "flex",
              transform: `translate3d(-${slideIdx * 100}%, 0, 0)`,
              transition: "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          >
            {socials.map((s, idx) => {
              const view = getSocialView(s);
              const isEditing = editingId === s.id;
              const isCurrent = idx === slideIdx;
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
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3.5, background: s.gradient }} />

                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
                    <div style={{ width: 48, height: 48, borderRadius: "50%", background: s.gradient, padding: 2.5, flexShrink: 0 }}>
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

                    <div style={{ flex: "1 1 170px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: "var(--tx)" }}>{s.platform}</span>
                        <span style={{ fontSize: 12, color: s.accent, fontWeight: 700 }}>{view.handle}</span>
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
                        href={view.url}
                        target={view.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel={view.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                        className="ht-btn sm pr"
                        style={{ background: s.gradient, textDecoration: "none", fontSize: 11.5 }}
                      >
                        {s.ctaText || "Open"} <Icon name="arrowRight" size={12} />
                      </a>
                    </div>
                  </div>

                  {/* Stats OR Inline Edit Form */}
                  {isEditing ? (
                    <form
                      onSubmit={(e) => commitEdit(e, s)}
                      style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--bd)" }}
                    >
                      {s.id === "snapchat" && (
                        <input
                          className="ht-inp"
                          style={{ padding: "7px 10px", fontSize: 12 }}
                          placeholder="Snapchat @handle"
                          value={draft.handle}
                          onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
                        />
                      )}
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
                        <button type="button" onClick={() => setEditingId(null)} className="ht-btn sm">Cancel</button>
                        <button type="submit" className="ht-btn sm em">Save</button>
                      </div>
                    </form>
                  ) : (
                    <>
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
                          { label: view.stat1Label, value: view.stat1Value },
                          { label: view.stat2Label, value: view.stat2Value },
                          { label: view.stat3Label, value: view.stat3Value }
                        ].map((item) => (
                          <div key={item.label} style={{ textAlign: "center", padding: "6px 4px", borderRadius: 10, background: "var(--bgc)", border: "1px solid var(--bd)" }}>
                            <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)", fontVariantNumeric: "tabular-nums" }}>
                              {item.value}
                            </div>
                            <div style={{ fontSize: 9.5, color: "var(--txm)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4, marginTop: 1 }}>
                              {item.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Animated Per-Platform Highlight Bars (matches Portfolio_New) */}
                      {s.bars?.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 12 }}>
                          {s.bars.map((bar) => (
                            <div key={bar.label}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                                <span style={{ color: "var(--txs)", fontWeight: 600 }}>{bar.label}</span>
                                <span style={{ color: s.accent, fontWeight: 700 }}>{bar.value}</span>
                              </div>
                              <div style={{ height: 5, borderRadius: 999, background: "var(--bgc)", overflow: "hidden" }}>
                                <div
                                  style={{
                                    height: "100%",
                                    width: isCurrent ? `${bar.pct}%` : "18%",
                                    background: s.gradient,
                                    borderRadius: 999,
                                    transition: "width 0.7s cubic-bezier(0.22, 1, 0.36, 1)"
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  <div style={{ fontSize: 10.5, color: "var(--txm)", marginTop: 9 }}>{s.note}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Infinite Animated Quick Social Links Marquee Bar */}
        <div
          aria-label="Quick social links ticker"
          style={{
            marginTop: 12,
            overflow: "hidden",
            maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
            WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)"
          }}
        >
          <div className="fh-marquee-track">
            {marqueeItems.map((s, i) => {
              const view = getSocialView(s);
              return (
                <a
                  key={`mq-${s.id}-${i}`}
                  href={view.url}
                  target={view.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={view.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 12px",
                    borderRadius: 999,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    color: "var(--txs)",
                    fontSize: 11,
                    fontWeight: 600,
                    textDecoration: "none",
                    whiteSpace: "nowrap"
                  }}
                >
                  <span style={{ color: s.accent, display: "flex", alignItems: "center" }}>
                    <SocialGlyph id={s.id} size={12} />
                  </span>
                  <span>{s.platform}:</span>
                  <strong style={{ color: "var(--tx)" }}>{view.handle}</strong>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
