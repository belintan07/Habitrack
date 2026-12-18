import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import Avatar from "../common/Avatar";
import Icon from "../common/Icon";

export default function Header({
  page,
  setPage,
  me,
  mode,
  toggleMode,
  canInstall,
  onInstall,
  onOpenPalette
}) {
  const [timeObj, setTimeObj] = useState({ time: "", period: "", day: "", month: "" });
  const navTrackRef = useRef(null);
  const btnRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const full = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      const parts = full.split(" ");
      setTimeObj({
        time: parts[0] || full,
        period: parts[1] || "",
        day: String(now.getDate()),
        month: now.toLocaleString("default", { month: "short" })
      });
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  // Map secondary views back to nearest primary highlight
  const activeNavId =
    page === "progress" || page === "calendar"
      ? "habits"
      : page === "settings" || page === "profile"
      ? null
      : page === "feed" || page === "board" || page === "discover"
      ? "community"
      : page;

  useLayoutEffect(() => {
    const measure = () => {
      const el = activeNavId ? btnRefs.current[activeNavId] : null;
      if (!el || !navTrackRef.current) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      setIndicator({
        left: el.offsetLeft,
        width: el.offsetWidth,
        ready: true
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (navTrackRef.current) ro.observe(navTrackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeNavId, mode]);

  return (
    <header className="fh-topbar-wrap">
      <div className="fh-pill-nav">
        {/* Left: Brand Identity */}
        <button
          onClick={() => setPage("dashboard")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            textAlign: "left",
            padding: "2px 4px",
            flexShrink: 0
          }}
        >
          <div
            className="fh-pulse-ring"
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #ea580c 0%, #f59e0b 55%, #10b981 100%)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 12.5,
              letterSpacing: "-0.4px",
              flexShrink: 0
            }}
          >
            {APP_CONFIG.brand.monogram}
          </div>
          <div style={{ lineHeight: 1.15 }}>
            <div
              style={{
                fontSize: 13.5,
                fontWeight: 800,
                letterSpacing: "-0.3px",
                color: "var(--tx)",
                whiteSpace: "nowrap"
              }}
            >
              Fitness <span style={{ color: "#ea580c" }}>&amp;</span> Habitrackzz
            </div>
            <div
              className="fh-brand-sub"
              style={{
                fontSize: 10,
                color: "var(--txm)",
                fontWeight: 500,
                letterSpacing: 0.2
              }}
            >
              {APP_CONFIG.brand.urlLabel}
            </div>
          </div>
        </button>

        {/* Center: Floating Animated Glass Pill Track */}
        <nav className="fh-nav-track" ref={navTrackRef} aria-label="Primary navigation">
          {indicator.ready && (
            <div
              className="fh-nav-indicator"
              style={{
                width: indicator.width,
                transform: `translate3d(${indicator.left}px, 0, 0)`
              }}
            />
          )}
          {APP_CONFIG.navItems.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                onClick={() => setPage(item.id)}
                className={`fh-nav-btn${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon name={item.icon} size={14} strokeWidth={2.2} />
                <span>{item.label}</span>
                {item.badge && <span className="fh-nav-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* Right: Quick Search, Live Clock, Install, Theme, Profile */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {/* Command Palette Trigger */}
          <button
            onClick={onOpenPalette}
            title="Quick Command (Ctrl+K)"
            style={{
              height: 32,
              padding: "0 10px",
              borderRadius: 999,
              background: "var(--bgr)",
              border: "1px solid var(--bd)",
              color: "var(--txs)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11.5,
              fontWeight: 600,
              transition: "all 0.18s ease"
            }}
          >
            <Icon name="search" size={13} />
            <span className="fh-desktop-only" style={{ fontSize: 10, color: "var(--txm)", letterSpacing: 0.2 }}>
              ⌘K
            </span>
          </button>

          {/* Live Clock Pill */}
          <div
            className="fh-clock-pill"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "4px 10px",
              borderRadius: 999,
              background: "var(--bgr)",
              border: "1px solid var(--bd)",
              fontVariantNumeric: "tabular-nums"
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#10b981",
                animation: "htPulse 2s infinite"
              }}
            />
            <div style={{ lineHeight: 1.05, fontSize: 10, fontWeight: 700, color: "var(--tx)" }}>
              {timeObj.time || "00:00"}
              <span style={{ color: "var(--txm)", marginLeft: 3, fontWeight: 600 }}>
                {timeObj.period}
              </span>
            </div>
            <div
              style={{
                fontSize: 10,
                color: "var(--txm)",
                borderLeft: "1px solid var(--bd)",
                paddingLeft: 6,
                lineHeight: 1.05,
                fontWeight: 600
              }}
            >
              {timeObj.day} {timeObj.month}
            </div>
          </div>

          {/* Install App Button */}
          <button
            onClick={onInstall}
            title={canInstall ? "Install Fitness and Habitrackzz App" : "Install as App (PWA Guide)"}
            className={canInstall ? "ht-btn sm pr fh-shimmer" : ""}
            style={
              canInstall
                ? { padding: "6px 12px", fontSize: 11.5 }
                : {
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    color: "var(--txs)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }
            }
          >
            <Icon name="download" size={14} />
            {canInstall && <span className="fh-desktop-only">Install</span>}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleMode}
            title={mode === "dark" ? "Switch to Warm Light" : "Switch to Obsidian Dark"}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--bgr)",
              border: "1px solid var(--bd)",
              color: mode === "dark" ? "#fbbf24" : "#4f46e5",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.25s ease"
            }}
          >
            <Icon name={mode === "dark" ? "sun" : "moon"} size={14} />
          </button>

          {/* Profile / Settings */}
          <button
            onClick={() => setPage("settings")}
            title="Profile, Portfolio & Settings"
            style={{
              background: "transparent",
              border: page === "settings" ? "2px solid #ea580c" : "2px solid transparent",
              borderRadius: "50%",
              padding: 1,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "border-color 0.2s ease"
            }}
          >
            <Avatar user={me} size={30} />
          </button>
        </div>
      </div>
    </header>
  );
}
