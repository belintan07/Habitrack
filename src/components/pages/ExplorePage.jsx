import React, { useState, useEffect, useRef, useMemo } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import {
  getContactMessages,
  saveContactMessages,
  getExploreReactions,
  saveExploreReactions,
  getCourseEnquiries,
  saveCourseEnquiries
} from "../../utils/storageUtils";
import Icon from "../common/Icon";

function RevealBlock({ children, delay = 0, className = "", style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.08 }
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

function ReactionBar({ itemKey, reactions, onReact, compact = false }) {
  const r = reactions[itemKey] || { like: false, fire: false, save: false, likeCount: 0, fireCount: 0 };
  const buttons = [
    {
      type: "like",
      label: r.like ? `Liked${r.likeCount ? ` ${r.likeCount}` : ""}` : r.likeCount ? `${r.likeCount}` : "Like",
      active: !!r.like,
      icon: "thumbsUp",
      color: "#38bdf8"
    },
    {
      type: "fire",
      label: r.fire ? `Hot${r.fireCount ? ` ${r.fireCount}` : ""}` : r.fireCount ? `${r.fireCount}` : "Fire",
      active: !!r.fire,
      icon: "flame",
      color: "#f97316"
    },
    {
      type: "save",
      label: r.save ? "Saved" : "Save",
      active: !!r.save,
      icon: "bookmark",
      color: "#10b981"
    }
  ];

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
      {buttons.map((b) => (
        <button
          key={b.type}
          type="button"
          aria-pressed={b.active}
          onClick={() => onReact(itemKey, b.type)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: compact ? "4px 8px" : "5px 10px",
            borderRadius: 999,
            border: b.active ? `1px solid ${b.color}` : "1px solid var(--bd)",
            background: b.active ? `${b.color}20` : "var(--bgr)",
            color: b.active ? b.color : "var(--txs)",
            fontSize: compact ? 10.5 : 11.5,
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.16s ease"
          }}
        >
          <Icon name={b.icon} size={compact ? 11 : 12} />
          <span>{b.label}</span>
        </button>
      ))}
    </div>
  );
}

const LIB_CATEGORIES = ["All", "AI & Agents", "LLM SDKs", "ML & Data", "Vector & RAG", "Backend & APIs", "Frontend & UI"];
const COURSE_LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];
const ENQUIRY_MODES = ["Live Online", "Self-Paced", "Weekend Batch", "1-on-1 Coaching"];

const INITIAL_ENQUIRY = {
  courseTitle: "Agentic AI & Tool Calling Systems",
  customTopic: "",
  mode: "Live Online",
  level: "Beginner",
  name: "",
  email: "",
  phone: "",
  message: ""
};

export default function ExplorePage({
  scrollContainerRef,
  mode,
  toggleMode,
  setPage,
  notify,
  onInstall,
  onQuickAgentPrompt
}) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [testiIdx, setTestiIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Reactions persisted locally
  const [reactions, setReactions] = useState(() => getExploreReactions());

  // AI Libraries filter state
  const [libCategory, setLibCategory] = useState("All");
  const [libSearch, setLibSearch] = useState("");
  const [libSavedOnly, setLibSavedOnly] = useState(false);

  // AI Courses filter & syllabus modal state
  const [courseLevel, setCourseLevel] = useState("All");
  const [courseSearch, setCourseSearch] = useState("");
  const [courseSavedOnly, setCourseSavedOnly] = useState(false);
  const [syllabusCourse, setSyllabusCourse] = useState(null);

  // Course enquiry state
  const [enquiry, setEnquiry] = useState(INITIAL_ENQUIRY);
  const [enquiryErr, setEnquiryErr] = useState("");
  const [enquiries, setEnquiries] = useState(() => getCourseEnquiries());

  // Quick project contact state
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [savedCount, setSavedCount] = useState(() => getContactMessages().length);

  const coursesRef = useRef(null);
  const librariesRef = useRef(null);
  const enquiryRef = useRef(null);

  const aiLibraries = APP_CONFIG.aiLibraries || [];
  const aiCourses = APP_CONFIG.aiCourses || [];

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

  // Escape closes syllabus modal
  useEffect(() => {
    if (!syllabusCourse) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setSyllabusCourse(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [syllabusCourse]);

  const handleReact = (key, type) => {
    setReactions((prev) => {
      const curr = prev[key] || { like: false, fire: false, save: false, likeCount: 0, fireCount: 0 };
      const nextVal = !curr[type];
      const updated = {
        ...prev,
        [key]: {
          ...curr,
          [type]: nextVal,
          likeCount:
            type === "like" ? Math.max(0, (curr.likeCount || 0) + (nextVal ? 1 : -1)) : curr.likeCount || 0,
          fireCount:
            type === "fire" ? Math.max(0, (curr.fireCount || 0) + (nextVal ? 1 : -1)) : curr.fireCount || 0
        }
      };
      saveExploreReactions(updated);
      return updated;
    });
    if (type === "save") {
      notify("Bookmark updated locally.");
    }
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`Copied ${label}!`);
    } catch {
      notify(`${label}: ${text}`);
    }
  };

  const scrollToRef = (ref) => {
    if (ref?.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const startCourseEnquiry = (courseTitle, messageHint = "", customTopicHint = "") => {
    setEnquiry((prev) => ({
      ...prev,
      courseTitle: courseTitle || "Custom AI Course Topic",
      customTopic: courseTitle === "Custom AI Course Topic" ? customTopicHint : "",
      message: messageHint || prev.message
    }));
    setEnquiryErr("");
    setSyllabusCourse(null);
    scrollToRef(enquiryRef);
    notify(`Selected "${customTopicHint || courseTitle}" in enquiry form.`);
  };

  const filteredLibraries = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return aiLibraries.filter((lib) => {
      if (libCategory !== "All" && lib.category !== libCategory) return false;
      if (libSavedOnly && !reactions[lib.id]?.save) return false;
      if (!q) return true;
      return (
        lib.name.toLowerCase().includes(q) ||
        lib.category.toLowerCase().includes(q) ||
        lib.lang.toLowerCase().includes(q) ||
        lib.summary.toLowerCase().includes(q) ||
        lib.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [aiLibraries, libCategory, libSearch, libSavedOnly, reactions]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    return aiCourses.filter((c) => {
      if (courseLevel !== "All" && c.level !== courseLevel) return false;
      if (courseSavedOnly && !reactions[c.id]?.save) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.track.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.libraries.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [aiCourses, courseLevel, courseSearch, courseSavedOnly, reactions]);

  const savedTotalCount = useMemo(
    () => Object.values(reactions).filter((r) => r?.save).length,
    [reactions]
  );

  const handleEnquirySubmit = (e) => {
    e.preventDefault();
    const resolvedCourse =
      enquiry.courseTitle === "Custom AI Course Topic"
        ? enquiry.customTopic.trim()
        : enquiry.courseTitle;
    if (!resolvedCourse) {
      setEnquiryErr("Please enter your custom AI course topic.");
      return;
    }
    if (!enquiry.name.trim()) {
      setEnquiryErr("Please enter your name.");
      return;
    }
    if (!enquiry.email.trim() && !enquiry.phone.trim()) {
      setEnquiryErr("Add an email or phone/WhatsApp number so we can reply.");
      return;
    }
    setEnquiryErr("");
    const record = {
      id: `enq-${Date.now()}`,
      courseTitle: resolvedCourse,
      mode: enquiry.mode,
      level: enquiry.level,
      name: enquiry.name.trim(),
      email: enquiry.email.trim(),
      phone: enquiry.phone.trim(),
      message: enquiry.message.trim(),
      status: "Saved",
      ts: new Date().toISOString()
    };
    const next = [record, ...enquiries];
    setEnquiries(next);
    saveCourseEnquiries(next);
    setEnquiry({ ...INITIAL_ENQUIRY, courseTitle: resolvedCourse === enquiry.courseTitle ? resolvedCourse : INITIAL_ENQUIRY.courseTitle });
    notify(`Enquiry saved for "${resolvedCourse}"!`);
  };

  const toggleEnquiryStatus = (id) => {
    const next = enquiries.map((item) =>
      item.id === id
        ? { ...item, status: item.status === "Follow-Up" ? "Saved" : "Follow-Up" }
        : item
    );
    setEnquiries(next);
    saveCourseEnquiries(next);
  };

  const deleteEnquiry = (id) => {
    const next = enquiries.filter((item) => item.id !== id);
    setEnquiries(next);
    saveCourseEnquiries(next);
    notify("Enquiry removed.");
  };

  const buildWhatsAppUrl = (item) => {
    const phoneDigits = (APP_CONFIG.portfolio.phone || "").replace(/[^0-9]/g, "");
    const text = `Hi! I'd like to enquire about the AI course: ${item.courseTitle} (${item.level}, ${item.mode}). Name: ${item.name}${item.email ? `, Email: ${item.email}` : ""}${item.message ? `. Notes: ${item.message}` : ""}`;
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;
  };

  const handleHeroMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x, y });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      notify("Please add both your name and message.");
      return;
    }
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
    <div style={{ padding: "18px 24px 64px", maxWidth: 1180, margin: "0 auto", position: "relative" }}>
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
          padding: "52px 30px",
          borderRadius: 26,
          marginBottom: 24,
          background:
            "radial-gradient(circle at 20% 25%, rgba(234,88,12,0.22), transparent 45%), radial-gradient(circle at 82% 70%, rgba(16,185,129,0.2), transparent 45%), var(--bgc)",
          borderColor: "rgba(234,88,12,0.25)"
        }}
      >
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
            maxWidth: 780,
            transform: `translate3d(${pointer.x * 10}px, ${pointer.y * 6}px, 0)`,
            transition: "transform 0.18s ease-out"
          }}
        >
          <span className="ht-badge" style={{ background: "rgba(234,88,12,0.16)", color: "#fb923c", marginBottom: 14 }}>
            {APP_CONFIG.brand.name} · AI Courses &amp; Libraries Hub
          </span>
          <h1 style={{ fontSize: "clamp(28px, 4.8vw, 46px)", fontWeight: 800, color: "var(--tx)", letterSpacing: "-1px", lineHeight: 1.07 }}>
            Habits, Workouts,{" "}
            <span style={{ background: "linear-gradient(90deg, #ea580c, #f59e0b, #10b981)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
              AI Libraries &amp; Courses
            </span>
          </h1>
          <p style={{ fontSize: 15, color: "var(--txs)", lineHeight: 1.65, marginTop: 14, maxWidth: 640 }}>
            Explore {aiLibraries.length} essential AI &amp; full-stack libraries, browse {aiCourses.length} AI-typed courses, react and bookmark your favorites, and submit course enquiries locally or via WhatsApp.
          </p>

          {/* Primary Action Buttons */}
          <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginTop: 22 }}>
            <button type="button" onClick={() => scrollToRef(coursesRef)} className="ht-btn pr fh-shimmer">
              <Icon name="book" size={15} /> Explore AI Courses
            </button>
            <button type="button" onClick={() => scrollToRef(librariesRef)} className="ht-btn" style={{ borderColor: "rgba(6,182,212,0.45)", color: "#22d3ee" }}>
              <Icon name="layers" size={15} /> Browse {aiLibraries.length} Libraries
            </button>
            <button type="button" onClick={() => scrollToRef(enquiryRef)} className="ht-btn em">
              <Icon name="send" size={14} /> Course Enquiry
            </button>
            <button type="button" onClick={() => setPage("agent")} className="ht-btn vi">
              <Icon name="bot" size={15} /> AI Agent
            </button>
            <button type="button" onClick={() => setPage("water")} className="ht-btn sm">
              <Icon name="droplet" size={14} /> Water Reminder
            </button>
            <button type="button" onClick={onInstall} className="ht-btn sm">
              <Icon name="download" size={14} /> Install
            </button>
            <button type="button" onClick={toggleMode} className="ht-btn sm">
              <Icon name={mode === "dark" ? "sun" : "moon"} size={14} /> {mode === "dark" ? "Light" : "Dark"}
            </button>
          </div>

          {/* Hero Reactions + Share */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            <ReactionBar itemKey="explore-hero" reactions={reactions} onReact={handleReact} />
            <button
              type="button"
              onClick={() => copyText(window.location.href, "Explore page link")}
              className="ht-btn sm"
              style={{ padding: "5px 11px", fontSize: 11.5 }}
            >
              <Icon name="share" size={12} /> Share Link
            </button>
            {savedTotalCount > 0 && (
              <span className="ht-badge" style={{ background: "rgba(16,185,129,0.16)", color: "#10b981" }}>
                {savedTotalCount} Saved Locally
              </span>
            )}
          </div>
        </div>
      </section>

      {/* 2. AI-TYPED COURSES EXPLORER */}
      <section ref={coursesRef} style={{ marginBottom: 34, scrollMarginTop: 76 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#8b5cf6", textTransform: "uppercase", letterSpacing: 0.7 }}>
              AI-Typed Courses · Enquiry Ready
            </div>
            <div style={{ fontSize: 23, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>
              AI Courses Catalogue ({filteredCourses.length}/{aiCourses.length})
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input
              className="ht-inp"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Search AI courses or libraries..."
              style={{ width: 220, padding: "8px 12px", fontSize: 12.5 }}
              aria-label="Search AI courses"
            />
            <button
              type="button"
              className="ht-btn sm"
              onClick={() => setCourseSavedOnly((v) => !v)}
              aria-pressed={courseSavedOnly}
              style={{
                borderColor: courseSavedOnly ? "#10b981" : "var(--bd)",
                background: courseSavedOnly ? "rgba(16,185,129,0.14)" : "transparent",
                color: courseSavedOnly ? "#10b981" : "var(--tx)"
              }}
            >
              <Icon name="bookmark" size={13} /> Saved Only
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
          {COURSE_LEVELS.map((lvl) => {
            const active = courseLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setCourseLevel(lvl)}
                aria-pressed={active}
                className="ht-btn sm"
                style={{
                  background: active ? "linear-gradient(135deg, #7c3aed, #8b5cf6)" : "var(--bgr)",
                  borderColor: active ? "transparent" : "var(--bd)",
                  color: active ? "#fff" : "var(--txs)"
                }}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="ht-card" style={{ textAlign: "center", padding: "32px 16px", color: "var(--txm)" }}>
            No AI courses match your filter.{" "}
            <button
              type="button"
              onClick={() => {
                setCourseLevel("All");
                setCourseSearch("");
                setCourseSavedOnly(false);
              }}
              style={{ background: "none", border: "none", color: "#ea580c", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 15 }}>
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className="ht-card fh-card-lift"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 11,
                  borderTop: `2.5px solid ${course.accent}`
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span className="ht-badge" style={{ background: `${course.accent}20`, color: course.accent }}>
                    {course.track}
                  </span>
                  <span style={{ fontSize: 11, color: "var(--txm)", fontWeight: 600 }}>
                    {course.level} · {course.duration}
                  </span>
                </div>

                <h3 style={{ fontSize: 16.5, fontWeight: 800, color: "var(--tx)", lineHeight: 1.25 }}>
                  {course.title}
                </h3>
                <p style={{ fontSize: 12.5, color: "var(--txs)", lineHeight: 1.55 }}>{course.summary}</p>

                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  {course.libraries.map((lib) => (
                    <span
                      key={lib}
                      style={{
                        fontSize: 10.5,
                        padding: "3px 8px",
                        borderRadius: 999,
                        background: "var(--bgr)",
                        border: "1px solid var(--bd)",
                        color: "var(--txs)",
                        fontWeight: 600
                      }}
                    >
                      {lib}
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--bd)", display: "flex", flexDirection: "column", gap: 9 }}>
                  <ReactionBar itemKey={course.id} reactions={reactions} onReact={handleReact} compact />
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="ht-btn sm pr"
                      onClick={() => startCourseEnquiry(course.title, `Interested in ${course.title} (${course.format}).`)}
                      style={{ padding: "5px 12px", fontSize: 11.5 }}
                    >
                      <Icon name="send" size={11} /> Enquire Now
                    </button>
                    <button
                      type="button"
                      className="ht-btn sm"
                      onClick={() => setSyllabusCourse(course)}
                      style={{ padding: "5px 11px", fontSize: 11.5 }}
                    >
                      <Icon name="book" size={11} /> Syllabus
                    </button>
                    {onQuickAgentPrompt && (
                      <button
                        type="button"
                        className="ht-btn sm"
                        onClick={() =>
                          onQuickAgentPrompt(`Build me a 7-day learning habit plan for ${course.title}`)
                        }
                        style={{ padding: "5px 11px", fontSize: 11.5, borderColor: "rgba(139,92,246,0.4)", color: "#a78bfa" }}
                      >
                        <Icon name="bot" size={11} /> Plan w/ AI
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 3. ALL AI & TECH LIBRARIES EXPLORER */}
      <section ref={librariesRef} style={{ marginBottom: 34, scrollMarginTop: 76 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#06b6d4", textTransform: "uppercase", letterSpacing: 0.7 }}>
              Stack Directory · Copy Install &amp; Docs
            </div>
            <div style={{ fontSize: 23, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>
              All AI &amp; Full-Stack Libraries ({filteredLibraries.length}/{aiLibraries.length})
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input
              className="ht-inp"
              value={libSearch}
              onChange={(e) => setLibSearch(e.target.value)}
              placeholder="Search LangChain, PyTorch, React..."
              style={{ width: 230, padding: "8px 12px", fontSize: 12.5 }}
              aria-label="Search AI libraries"
            />
            <button
              type="button"
              className="ht-btn sm"
              onClick={() => setLibSavedOnly((v) => !v)}
              aria-pressed={libSavedOnly}
              style={{
                borderColor: libSavedOnly ? "#10b981" : "var(--bd)",
                background: libSavedOnly ? "rgba(16,185,129,0.14)" : "transparent",
                color: libSavedOnly ? "#10b981" : "var(--tx)"
              }}
            >
              <Icon name="bookmark" size={13} /> Saved Only
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
          {LIB_CATEGORIES.map((cat) => {
            const active = libCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setLibCategory(cat)}
                aria-pressed={active}
                className="ht-btn sm"
                style={{
                  background: active ? "linear-gradient(135deg, #0284c7, #06b6d4)" : "var(--bgr)",
                  borderColor: active ? "transparent" : "var(--bd)",
                  color: active ? "#fff" : "var(--txs)"
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredLibraries.length === 0 ? (
          <div className="ht-card" style={{ textAlign: "center", padding: "32px 16px", color: "var(--txm)" }}>
            No libraries match your filter.{" "}
            <button
              type="button"
              onClick={() => {
                setLibCategory("All");
                setLibSearch("");
                setLibSavedOnly(false);
              }}
              style={{ background: "none", border: "none", color: "#06b6d4", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
            {filteredLibraries.map((lib) => (
              <article
                key={lib.id}
                className="ht-card fh-card-lift"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 9,
                  borderLeft: `3px solid ${lib.accent}`
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "var(--tx)" }}>{lib.name}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: lib.accent, whiteSpace: "nowrap" }}>
                    {lib.lang}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center" }}>
                  <span className="ht-badge" style={{ background: `${lib.accent}1e`, color: lib.accent, fontSize: 9 }}>
                    {lib.category}
                  </span>
                  {lib.tags.map((tag) => (
                    <span key={tag} style={{ fontSize: 10, color: "var(--txm)", fontWeight: 600 }}>
                      #{tag}
                    </span>
                  ))}
                </div>

                <p style={{ fontSize: 12, color: "var(--txs)", lineHeight: 1.5 }}>{lib.summary}</p>

                <code
                  style={{
                    fontSize: 11,
                    padding: "6px 9px",
                    borderRadius: 8,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    color: "#22d3ee",
                    overflowX: "auto",
                    whiteSpace: "nowrap"
                  }}
                >
                  {lib.install}
                </code>

                <div style={{ marginTop: "auto", paddingTop: 8, borderTop: "1px solid var(--bd)", display: "flex", flexDirection: "column", gap: 8 }}>
                  <ReactionBar itemKey={lib.id} reactions={reactions} onReact={handleReact} compact />
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="ht-btn sm"
                      onClick={() => copyText(lib.install, lib.name + " install command")}
                      style={{ padding: "4px 9px", fontSize: 11 }}
                    >
                      <Icon name="copy" size={11} /> Copy
                    </button>
                    <button
                      type="button"
                      className="ht-btn sm"
                      onClick={() =>
                        startCourseEnquiry(
                          "Custom AI Course Topic",
                          `I want to learn ${lib.name} (${lib.category}) — ${lib.install}`,
                          `${lib.name} Deep Dive`
                        )
                      }
                      style={{ padding: "4px 9px", fontSize: 11 }}
                    >
                      <Icon name="send" size={11} /> Enquire
                    </button>
                    <a
                      href={lib.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ht-btn sm"
                      style={{ padding: "4px 9px", fontSize: 11, textDecoration: "none" }}
                    >
                      <Icon name="externalLink" size={11} /> Docs
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 4. AI COURSE ENQUIRY FORM + SAVED ENQUIRIES */}
      <section ref={enquiryRef} className="ht-card" style={{ marginBottom: 30, scrollMarginTop: 76, borderColor: "rgba(16,185,129,0.32)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: 0.7 }}>
              Local + WhatsApp Handoff
            </div>
            <div style={{ fontSize: 21, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>
              AI Course Enquiry
            </div>
            <p style={{ fontSize: 12, color: "var(--txm)", marginTop: 3 }}>
              Enquiries are saved in your browser ({enquiries.length} saved). Share straight to WhatsApp or ask the AI Agent to generate a study plan.
            </p>
          </div>
        </div>

        <form onSubmit={handleEnquirySubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Select Course</span>
            <select
              className="ht-inp"
              value={enquiry.courseTitle}
              onChange={(e) => setEnquiry((prev) => ({ ...prev, courseTitle: e.target.value }))}
            >
              {aiCourses.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
              <option value="Custom AI Course Topic">Custom AI Course Topic...</option>
            </select>
          </label>

          {enquiry.courseTitle === "Custom AI Course Topic" && (
            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Custom AI Topic</span>
              <input
                className="ht-inp"
                value={enquiry.customTopic}
                onChange={(e) => setEnquiry((prev) => ({ ...prev, customTopic: e.target.value }))}
                placeholder="e.g., LangGraph + FastAPI"
              />
            </label>
          )}

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Preferred Format</span>
            <select
              className="ht-inp"
              value={enquiry.mode}
              onChange={(e) => setEnquiry((prev) => ({ ...prev, mode: e.target.value }))}
            >
              {ENQUIRY_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Experience Level</span>
            <select
              className="ht-inp"
              value={enquiry.level}
              onChange={(e) => setEnquiry((prev) => ({ ...prev, level: e.target.value }))}
            >
              {COURSE_LEVELS.filter((l) => l !== "All").map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Your Name</span>
            <input
              className="ht-inp"
              value={enquiry.name}
              onChange={(e) => {
                setEnquiry((prev) => ({ ...prev, name: e.target.value }));
                if (enquiryErr) setEnquiryErr("");
              }}
              placeholder="Full name"
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Email</span>
            <input
              className="ht-inp"
              type="email"
              value={enquiry.email}
              onChange={(e) => {
                setEnquiry((prev) => ({ ...prev, email: e.target.value }));
                if (enquiryErr) setEnquiryErr("");
              }}
              placeholder="you@example.com"
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Phone / WhatsApp</span>
            <input
              className="ht-inp"
              value={enquiry.phone}
              onChange={(e) => {
                setEnquiry((prev) => ({ ...prev, phone: e.target.value }));
                if (enquiryErr) setEnquiryErr("");
              }}
              placeholder="+91 ..."
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 5, gridColumn: "1 / -1" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)" }}>Goals / Questions</span>
            <textarea
              className="ht-inp"
              rows={2}
              value={enquiry.message}
              onChange={(e) => setEnquiry((prev) => ({ ...prev, message: e.target.value }))}
              placeholder="Tell us what AI project, batch timing, or libraries you want covered..."
              style={{ resize: "vertical" }}
            />
          </label>

          {enquiryErr && (
            <div role="alert" style={{ gridColumn: "1 / -1", fontSize: 12, color: "#fb7185", fontWeight: 600 }}>
              ⚠ {enquiryErr}
            </div>
          )}

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="ht-btn sm"
              onClick={() => {
                setEnquiry(INITIAL_ENQUIRY);
                setEnquiryErr("");
              }}
            >
              Reset Form
            </button>
            <button type="submit" className="ht-btn em">
              <Icon name="send" size={14} /> Submit Course Enquiry
            </button>
          </div>
        </form>

        {enquiries.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--bd)", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--txs)", textTransform: "uppercase", letterSpacing: 0.6 }}>
              Saved Course Enquiries ({enquiries.length})
            </div>
            {enquiries.slice(0, 6).map((item) => (
              <div
                key={item.id}
                style={{
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "var(--bgr)",
                  border: "1px solid var(--bd)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)" }}>{item.courseTitle}</div>
                    <div style={{ fontSize: 11.5, color: "var(--txm)" }}>
                      {item.name} · {item.level} · {item.mode}
                      {item.email ? ` · ${item.email}` : ""}
                      {item.phone ? ` · ${item.phone}` : ""}
                    </div>
                  </div>
                  <span
                    className="ht-badge"
                    style={{
                      background: item.status === "Follow-Up" ? "rgba(245,158,11,0.18)" : "rgba(16,185,129,0.18)",
                      color: item.status === "Follow-Up" ? "#f59e0b" : "#10b981"
                    }}
                  >
                    {item.status}
                  </span>
                </div>
                {item.message && <div style={{ fontSize: 12, color: "var(--txs)" }}>{item.message}</div>}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <a
                    href={buildWhatsAppUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ht-btn sm"
                    style={{ padding: "4px 10px", fontSize: 11, textDecoration: "none", color: "#22c55e", borderColor: "rgba(34,197,94,0.4)" }}
                  >
                    <Icon name="externalLink" size={11} /> WhatsApp
                  </a>
                  <button
                    type="button"
                    className="ht-btn sm"
                    style={{ padding: "4px 10px", fontSize: 11 }}
                    onClick={() =>
                      copyText(
                        `${item.courseTitle} | ${item.name} (${item.level}, ${item.mode}) ${item.email || item.phone} — ${item.message}`,
                        "enquiry summary"
                      )
                    }
                  >
                    <Icon name="copy" size={11} /> Copy
                  </button>
                  {onQuickAgentPrompt && (
                    <button
                      type="button"
                      className="ht-btn sm"
                      style={{ padding: "4px 10px", fontSize: 11, color: "#a78bfa", borderColor: "rgba(139,92,246,0.35)" }}
                      onClick={() => onQuickAgentPrompt(`Build me a 7-day plan for ${item.courseTitle}`)}
                    >
                      <Icon name="bot" size={11} /> AI Plan
                    </button>
                  )}
                  <button
                    type="button"
                    className="ht-btn sm"
                    style={{ padding: "4px 10px", fontSize: 11 }}
                    onClick={() => toggleEnquiryStatus(item.id)}
                  >
                    <Icon name="check" size={11} /> {item.status === "Follow-Up" ? "Mark Saved" : "Flag Follow-Up"}
                  </button>
                  <button
                    type="button"
                    className="ht-btn sm"
                    style={{ padding: "4px 10px", fontSize: 11, color: "#fb7185" }}
                    onClick={() => deleteEnquiry(item.id)}
                  >
                    <Icon name="trash" size={11} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. BENTO GRID SHOWCASE */}
      <RevealBlock style={{ marginBottom: 32 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: 0.7 }}>
            Architecture Highlights
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>Bento Grid Feature Breakdown</div>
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="ht-badge" style={{ background: `${feat.accent}20`, color: feat.accent }}>
                  {feat.metric}
                </span>
                <ReactionBar itemKey={`bento-${feat.id}`} reactions={reactions} onReact={handleReact} compact />
              </div>
            </RevealBlock>
          ))}
        </div>
      </RevealBlock>

      {/* 6. AUTO-ROTATING TESTIMONIALS */}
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
              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>What Builders &amp; Athletes Say</div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                onClick={() => setTestiIdx((i) => (i - 1 + APP_CONFIG.testimonials.length) % APP_CONFIG.testimonials.length)}
                className="ht-btn sm"
                aria-label="Previous testimonial"
              >
                <Icon name="chevronLeft" size={14} />
              </button>
              <button
                type="button"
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
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <ReactionBar itemKey={`testi-${activeTestimonial.id}`} reactions={reactions} onReact={handleReact} compact />
                <button
                  type="button"
                  className="ht-btn sm"
                  onClick={() => copyText(`"${activeTestimonial.quote}" — ${activeTestimonial.author}`, "quote")}
                  style={{ padding: "4px 9px", fontSize: 11 }}
                >
                  <Icon name="copy" size={11} /> Copy
                </button>
                <span className="ht-badge" style={{ background: `${activeTestimonial.color}20`, color: activeTestimonial.color }}>
                  {activeTestimonial.badge}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
            {APP_CONFIG.testimonials.map((t, i) => (
              <button
                key={t.id}
                type="button"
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

      {/* 7. UNIFORM ABOUT, SERVICES & CONTACT SECTIONS */}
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

      {/* Course Syllabus Modal */}
      {syllabusCourse && (
        <div
          onClick={() => setSyllabusCourse(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 160,
            background: "rgba(3, 5, 10, 0.74)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="syllabus-modal-title"
            className="ht-glass ht-in"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 540,
              borderRadius: 22,
              padding: 24,
              borderColor: `${syllabusCourse.accent}55`,
              boxShadow: "0 24px 64px rgba(0,0,0,0.55)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span className="ht-badge" style={{ background: `${syllabusCourse.accent}20`, color: syllabusCourse.accent }}>
                {syllabusCourse.track} · {syllabusCourse.level} · {syllabusCourse.duration}
              </span>
              <button
                type="button"
                aria-label="Close syllabus"
                onClick={() => setSyllabusCourse(null)}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: "var(--bgr)",
                  border: "1px solid var(--bd)",
                  color: "var(--txs)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer"
                }}
              >
                <Icon name="x" size={15} />
              </button>
            </div>
            <h3 id="syllabus-modal-title" style={{ fontSize: 20, fontWeight: 800, color: "var(--tx)", marginBottom: 8 }}>
              {syllabusCourse.title}
            </h3>
            <p style={{ fontSize: 13, color: "var(--txs)", lineHeight: 1.55, marginBottom: 14 }}>
              {syllabusCourse.summary}
            </p>
            <div style={{ fontSize: 11, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 }}>
              Curriculum Modules
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 7, listStyle: "none", marginBottom: 16 }}>
              {syllabusCourse.syllabus.map((item, idx) => (
                <li
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 9,
                    padding: "8px 11px",
                    borderRadius: 10,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    fontSize: 12.5,
                    color: "var(--tx)"
                  }}
                >
                  <span style={{ color: syllabusCourse.accent, fontWeight: 800 }}>0{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <button type="button" className="ht-btn sm" onClick={() => setSyllabusCourse(null)}>
                Close
              </button>
              <button
                type="button"
                className="ht-btn sm pr"
                onClick={() => startCourseEnquiry(syllabusCourse.title, `Requesting full syllabus & batch timing for ${syllabusCourse.title}.`)}
              >
                <Icon name="send" size={13} /> Enquire for This Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
