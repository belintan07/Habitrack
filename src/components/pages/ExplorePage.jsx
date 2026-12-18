import React, { useState, useEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { getContactMessages, saveContactMessages } from "../../utils/storageUtils";
import Icon from "../common/Icon";

function RevealBlock({ children, delay = 0, className = "", style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`fh-reveal${visible ? " is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}

export default function ExplorePage({ scrollContainerRef, mode, toggleMode, setPage, notify, onInstall }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [testiIdx, setTestiIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [savedCount, setSavedCount] = useState(() => getContactMessages().length);

  // Scroll-driven progress & parallax
  useEffect(() => {
    const scroller = scrollContainerRef?.current;
    if (!scroller) return;
    const onScroll = () => {
      const top = scroller.scrollTop;
      const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      setScrollY(top);
      setScrollPct(Math.min(100, Math.round((top / max) * 100)));
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [scrollContainerRef]);

  // Auto-rotating testimonials (pause on hover)
  useEffect(() => {
    if (paused) return;
    const iv = setInterval(() => {
      setTestiIdx((i) => (i + 1) % APP_CONFIG.testimonials.length);
    }, 4500);
    return () => clearInterval(iv);
  }, [paused]);

  const handleHeroMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x, y });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    const existing = getContactMessages();
    const updated = [
      { id: Date.now(), ...form, ts: new Date().toISOString() },
      ...existing
    ];
    saveContactMessages(updated);
    setSavedCount(updated.length);
    setForm({ name: "", email: "", message: "" });
    notify("Message saved locally in this offline demo!");
  };

  const activeTestimonial = APP_CONFIG.testimonials[testiIdx];
  const uniformSections = [
    { key: "about", data: APP_CONFIG.sections.about, accent: "#ea580c", icon: "compass" },
    { key: "services", data: APP_CONFIG.sections.services, accent: "#10b981", icon: "zap" },
    { key: "contact", data: APP_CONFIG.sections.contact, accent: "#8b5cf6", icon: "send" }
  ];

  return (
    <div style={{ padding: "18px 24px 56px", maxWidth: 1180, margin: "0 auto", position: "relative" }}>
      {/* Live Scroll Progress Bar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          height: 3,
          borderRadius: 999,
          background: "var(--bgr)",
          marginBottom: 16,
          overflow: "hidden"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${scrollPct}%`,
            background: "linear-gradient(90deg, #ea580c, #f59e0b, #10b981, #8b5cf6)",
            transition: "width 0.1s linear"
          }}
        />
      </div>

      {/* 1. PARALLAX HERO SECTION */}
      <section
        onMouseMove={handleHeroMove}
        onMouseLeave={() => setPointer({ x: 0, y: 0 })}
        className="ht-card"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "56px 32px",
          borderRadius: 26,
          marginBottom: 28,
          background:
            "radial-gradient(circle at 20% 25%, rgba(234,88,12,0.22), transparent 45%), radial-gradient(circle at 82% 70%, rgba(16,185,129,0.2), transparent 45%), var(--bgc)",
          borderColor: "rgba(234,88,12,0.25)"
        }}
      >
        {/* Parallax Depth Layers */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 240,
            height: 240,
            borderRadius: "50%",
            border: "1px solid rgba(234,88,12,0.25)",
            top: -40,
            right: "10%",
            transform: `translate3d(${pointer.x * -28}px, ${pointer.y * -20 + scrollY * 0.08}px, 0)`,
            transition: "transform 0.18s ease-out",
            pointerEvents: "none"
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 140,
            height: 140,
            borderRadius: 28,
            background: "linear-gradient(135deg, rgba(139,92,246,0.22), rgba(6,182,212,0.1))",
            border: "1px solid rgba(139,92,246,0.3)",
            bottom: -30,
            right: "4%",
            transform: `rotate(18deg) translate3d(${pointer.x * 36}px, ${pointer.y * 28 + scrollY * -0.06}px, 0)`,
            transition: "transform 0.18s ease-out",
            pointerEvents: "none"
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: 720,
            transform: `translate3d(${pointer.x * 10}px, ${pointer.y * 6}px, 0)`,
            transition: "transform 0.18s ease-out"
          }}
        >
          <span className="ht-badge" style={{ background: "rgba(234,88,12,0.16)", color: "#fb923c", marginBottom: 14 }}>
            {APP_CONFIG.brand.name} · App Showcase
          </span>
          <h1 style={{ fontSize: "clamp(30px, 5vw, 48px)", fontWeight: 800, color: "var(--tx)", letterSpacing: "-1px", lineHeight: 1.06 }}>
            Habits, Workouts &amp;{" "}
            <span style={{ background: "linear-gradient(90deg, #ea580c, #f59e0b, #10b981)", WebkitBackgroundClip: "text", color: "transparent" }}>
              AI Agents
            </span>{" "}
            in One App.
          </h1>
          <p style={{ fontSize: 15, color: "var(--txs)", lineHeight: 1.65, marginTop: 14, maxWidth: 600 }}>
            {APP_CONFIG.brand.tagline}. Featuring parallax depth, bento grid architecture, auto-rotating testimonials, scroll-driven reveals, dark/light themes, and a centralized config file.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
            <button onClick={() => setPage("agent")} className="ht-btn vi fh-shimmer">
              <Icon name="bot" size={15} /> Try AI Agent Studio
            </button>
            <button onClick={onInstall} className="ht-btn pr">
              <Icon name="download" size={15} /> Install as App
            </button>
            <button onClick={toggleMode} className="ht-btn">
              <Icon name={mode === "dark" ? "sun" : "moon"} size={15} /> {mode === "dark" ? "Light Preview" : "Dark Preview"}
            </button>
          </div>
        </div>
      </section>

      {/* 2. BENTO GRID SHOWCASE */}
      <RevealBlock style={{ marginBottom: 32 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: 0.7 }}>
            Architecture Highlights
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>Bento Grid Feature Breakdown</h2>
        </div>
        <div className="fh-bento">
          {APP_CONFIG.bentoFeatures.map((feat, idx) => (
            <RevealBlock
              key={feat.id}
              delay={idx * 70}
              className={`ht-card fh-card-lift${feat.size === "wide" ? " fh-bento-wide" : feat.size === "tall" ? " fh-bento-tall" : ""}`}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 12,
                borderTop: `2px solid ${feat.accent}`
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: feat.accent, textTransform: "uppercase", letterSpacing: 0.6 }}>
                  {feat.eyebrow}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "var(--tx)", marginTop: 6 }}>{feat.title}</div>
                <p style={{ fontSize: 13, color: "var(--txs)", lineHeight: 1.6, marginTop: 6 }}>{feat.description}</p>
              </div>
              <span className="ht-badge" style={{ alignSelf: "flex-start", background: `${feat.accent}20`, color: feat.accent }}>
                {feat.metric}
              </span>
            </RevealBlock>
          ))}
        </div>
      </RevealBlock>

      {/* 3. AUTO-ROTATING TESTIMONIALS */}
      <RevealBlock style={{ marginBottom: 32 }}>
        <div
          className="ht-card"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          style={{
            padding: "28px",
            background: `linear-gradient(145deg, ${activeTestimonial.color}18, var(--bgc) 65%)`,
            borderColor: `${activeTestimonial.color}40`
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: activeTestimonial.color, textTransform: "uppercase", letterSpacing: 0.7 }}>
                Auto-Rotating Testimonials {paused ? "· Paused" : "· Live"}
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>What Builders &amp; Athletes Say</h2>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => setTestiIdx((i) => (i - 1 + APP_CONFIG.testimonials.length) % APP_CONFIG.testimonials.length)}
                className="ht-btn sm"
                aria-label="Previous testimonial"
              >
                <Icon name="chevronLeft" size={14} />
              </button>
              <button
                onClick={() => setTestiIdx((i) => (i + 1) % APP_CONFIG.testimonials.length)}
                className="ht-btn sm"
                aria-label="Next testimonial"
              >
                <Icon name="chevronRight" size={14} />
              </button>
            </div>
          </div>

          <div key={activeTestimonial.id} className="ht-up">
            <p className="ht-fd" style={{ fontSize: "clamp(17px, 2.4vw, 22px)", lineHeight: 1.5, color: "var(--tx)", fontStyle: "italic" }}>
              "{activeTestimonial.quote}"
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)" }}>{activeTestimonial.author}</div>
                <div style={{ fontSize: 12, color: "var(--txm)" }}>{activeTestimonial.role}</div>
              </div>
              <span className="ht-badge" style={{ background: `${activeTestimonial.color}20`, color: activeTestimonial.color }}>
                {activeTestimonial.badge}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
            {APP_CONFIG.testimonials.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setTestiIdx(i)}
                aria-label={`View testimonial ${i + 1}`}
                style={{
                  height: 6,
                  width: i === testiIdx ? 28 : 10,
                  borderRadius: 999,
                  border: "none",
                  background: i === testiIdx ? activeTestimonial.color : "var(--bgh)",
                  cursor: "pointer",
                  transition: "all 0.28s ease"
                }}
              />
            ))}
          </div>
        </div>
      </RevealBlock>

      {/* 4. UNIFORM ABOUT, SERVICES & CONTACT SECTIONS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, marginBottom: 20 }}>
        {uniformSections.map(({ key, data, accent, icon }, idx) => (
          <RevealBlock key={key} delay={idx * 90} className="ht-card fh-card-lift" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: `${accent}20`,
                  color: accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <Icon name={icon} size={16} />
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: accent, textTransform: "uppercase", letterSpacing: 0.7 }}>
                {data.eyebrow}
              </span>
            </div>
            <h3 style={{ fontSize: 19, fontWeight: 800, color: "var(--tx)", lineHeight: 1.25 }}>{data.title}</h3>
            <p style={{ fontSize: 13, color: "var(--txs)", lineHeight: 1.6 }}>{data.summary}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--bd)" }}>
              {data.items.map((item) => (
                <div key={item.label} style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                  <strong style={{ color: "var(--tx)" }}>{item.label}: </strong>
                  <span style={{ color: "var(--txs)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </RevealBlock>
        ))}
      </div>

      {/* Interactive Local Contact Form */}
      <RevealBlock className="ht-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: "var(--tx)" }}>Quick Project Inquiry</h3>
            <p style={{ fontSize: 12, color: "var(--txm)" }}>Saved locally in your browser ({savedCount} stored)</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          <input
            className="ht-inp"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="ht-inp"
            type="email"
            placeholder="Email (optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="ht-inp"
            placeholder="Tell us about your app or AI Agent idea..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            style={{ gridColumn: "1 / -1" }}
          />
          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="ht-btn pr">
              <Icon name="send" size={14} /> Save Inquiry Locally
            </button>
          </div>
        </form>
      </RevealBlock>
    </div>
  );
}
