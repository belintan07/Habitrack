import React, { useState, useEffect } from "react";

const SLIDES = [
  {
    id: "habits",
    eyebrow: "Daily Rituals",
    title: "Build Unbreakable Momentum",
    subtitle: "Check off your core habits with zero friction and watch your streak compound.",
    cta: "Open Habits",
    target: "habits",
    gradient: "linear-gradient(135deg, rgba(234, 88, 12, 0.28) 0%, rgba(245, 158, 11, 0.14) 50%, rgba(15, 18, 29, 0.85) 100%)",
    accent: "#fb923c",
    badge: "🔥 Streak Engine"
  },
  {
    id: "fitness",
    eyebrow: "Training Studio",
    title: "Track Sets, Steps & Heart Rate",
    subtitle: "Log active sets, monitor muscle focus trends, and hit your daily step target.",
    cta: "Start Workout",
    target: "fitness",
    gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.26) 0%, rgba(6, 182, 212, 0.14) 50%, rgba(15, 18, 29, 0.85) 100%)",
    accent: "#34d399",
    badge: "💪 Live Telemetry"
  },
  {
    id: "coach",
    eyebrow: "Hydration & Voice",
    title: "Stay Hydrated & Coached",
    subtitle: "Smart water interval alerts, guided breathing, and voice-powered wellness check-ins.",
    cta: "Open Coach",
    target: "coach",
    gradient: "linear-gradient(135deg, rgba(6, 182, 212, 0.28) 0%, rgba(139, 92, 246, 0.16) 50%, rgba(15, 18, 29, 0.85) 100%)",
    accent: "#22d3ee",
    badge: "💧 Smart Alerts"
  }
];

const COLLECTIONS = [
  {
    title: "Habit Matrix",
    desc: "Daily check-ins & 365-day heatmap",
    tag: "Consistency",
    color: "#ea580c",
    bg: "radial-gradient(circle at 85% 20%, rgba(234, 88, 12, 0.26), transparent 65%)",
    target: "habits"
  },
  {
    title: "Strength Lab",
    desc: "Workouts, reps & calorie burn",
    tag: "Performance",
    color: "#10b981",
    bg: "radial-gradient(circle at 85% 20%, rgba(16, 185, 129, 0.24), transparent 65%)",
    target: "fitness"
  },
  {
    title: "Hydration Flow",
    desc: "Cup tracker & timed reminders",
    tag: "Recovery",
    color: "#06b6d4",
    bg: "radial-gradient(circle at 85% 20%, rgba(6, 182, 212, 0.26), transparent 65%)",
    target: "water"
  },
  {
    title: "AI Coach",
    desc: "Personalized plans & insights",
    tag: "Intelligence",
    color: "#8b5cf6",
    bg: "radial-gradient(circle at 85% 20%, rgba(139, 92, 246, 0.26), transparent 65%)",
    target: "agent"
  }
];

export default function EditorialSpotlight({ onNavigate }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const iv = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SLIDES.length);
    }, 4400);
    return () => clearInterval(iv);
  }, [paused]);

  const slide = SLIDES[activeIdx];

  return (
    <section aria-label="Editorial spotlight and curated collections" style={{ marginBottom: 22 }}>
      {/* Spotlight Carousel */}
      <div
        className="ht-card fc-slider-wrap"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "22px 24px 24px",
          marginBottom: 14,
          borderRadius: 18
        }}
      >
        {/* Subtle Ken-Burns animated backdrop */}
        <div
          key={slide.id}
          className="fc-ken-burns"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: slide.gradient,
            pointerEvents: "none",
            transition: "background 0.6s ease"
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap"
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span
                className="ht-badge"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  color: slide.accent,
                  border: `1px solid ${slide.accent}44`
                }}
              >
                {slide.badge}
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--txs)", textTransform: "uppercase", letterSpacing: 0.7 }}>
                {slide.eyebrow}
              </span>
            </div>

            <div
              key={`title-${slide.id}`}
              style={{
                fontSize: "clamp(18px, 2.4vw, 23px)",
                fontWeight: 800,
                color: "var(--tx)",
                letterSpacing: "-0.4px",
                marginBottom: 6,
                animation: "htUp 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              {slide.title}
            </div>
            <p style={{ fontSize: 13, color: "var(--txs)", lineHeight: 1.5 }}>{slide.subtitle}</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={() => onNavigate?.(slide.target)}
              className="ht-btn pr"
              style={{
                background: slide.accent,
                color: "#090d16",
                fontWeight: 800,
                borderRadius: 999,
                padding: "9px 18px"
              }}
            >
              <span className="fc-arrow-link">
                {slide.cta} <span className="fc-arrow-icon">→</span>
              </span>
            </button>
          </div>
        </div>

        {/* Hover-revealed prev / next arrows */}
        <button
          type="button"
          aria-label="Previous slide"
          className="fc-slider-arrow"
          onClick={() => setActiveIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
          style={{
            position: "absolute",
            left: 10,
            top: "50%",
            zIndex: 4,
            width: 30,
            height: 30,
            borderRadius: "50%",
            border: "1px solid var(--bd)",
            background: "var(--bgb)",
            color: "var(--tx)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next slide"
          className="fc-slider-arrow"
          onClick={() => setActiveIdx((prev) => (prev + 1) % SLIDES.length)}
          style={{
            position: "absolute",
            right: 10,
            top: "50%",
            zIndex: 4,
            width: 30,
            height: 30,
            borderRadius: "50%",
            border: "1px solid var(--bd)",
            background: "var(--bgb)",
            color: "var(--tx)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          ›
        </button>

        {/* Slide dots */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Go to ${s.eyebrow}`}
              onClick={() => setActiveIdx(idx)}
              style={{
                width: idx === activeIdx ? 22 : 7,
                height: 7,
                borderRadius: 999,
                border: "none",
                cursor: "pointer",
                background: idx === activeIdx ? slide.accent : "rgba(255,255,255,0.22)",
                transition: "width 0.3s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s ease"
              }}
            />
          ))}
        </div>

        {/* Hairline animated progress bar */}
        {!paused && (
          <div
            key={`prog-${activeIdx}`}
            className="fh-slide-progress"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 2.5,
              background: slide.accent
            }}
          />
        )}
      </div>

      {/* Curated Collections Strip */}
      <div
        className="fc-stagger"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 12
        }}
      >
        {COLLECTIONS.map((col) => (
          <button
            key={col.title}
            type="button"
            onClick={() => onNavigate?.(col.target)}
            className="ht-card fc-card-lift"
            style={{
              position: "relative",
              overflow: "hidden",
              textAlign: "left",
              padding: "14px 16px",
              cursor: "pointer",
              background: "var(--bgc)"
            }}
          >
            <div
              className="fc-card-zoom-bg"
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background: col.bg,
                pointerEvents: "none"
              }}
            />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.7, color: col.color, marginBottom: 4 }}>
                {col.tag}
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", marginBottom: 3 }}>
                <span className="fc-arrow-link">
                  {col.title} <span className="fc-arrow-icon">→</span>
                </span>
              </div>
              <div style={{ fontSize: 11.5, color: "var(--txs)" }}>{col.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
