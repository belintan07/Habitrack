import React, { useState, useLayoutEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import Icon from "../common/Icon";

export default function BottomNav({ page, setPage }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const dockRef = useRef(null);
  const btnRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const primary = [
    { id: "dashboard", label: "Home", icon: "grid" },
    { id: "fitness", label: "Fitness", icon: "dumbbell" },
    { id: "health", label: "Diet", icon: "utensils" },
    { id: "habits", label: "Habits", icon: "target" },
    { id: "more", label: "More", icon: "menu" }
  ];

  const isMorePage = ["badhabits", "coach", "agent", "community", "explore", "calendar", "progress", "settings", "feed", "board", "discover", "profile"].includes(page);
  const activeKey = isMorePage ? "more" : page;

  useLayoutEffect(() => {
    const measure = () => {
      const el = btnRefs.current[activeKey];
      if (!el || !dockRef.current) return;
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeKey]);

  const jump = (id) => {
    setPage(id);
    setMoreOpen(false);
  };

  return (
    <>
      {/* Animated More Drawer Sheet */}
      {moreOpen && (
        <div
          onClick={() => setMoreOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 79,
            background: "rgba(0, 0, 0, 0.55)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            padding: "0 12px 92px"
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="ht-glass ht-in"
            style={{
              width: "100%",
              maxWidth: 420,
              borderRadius: 22,
              padding: 16,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.6 }}>
                Explore {APP_CONFIG.brand.shortName}
              </span>
              <button
                onClick={() => setMoreOpen(false)}
                style={{
                  background: "var(--bgr)",
                  border: "1px solid var(--bd)",
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--txs)",
                  cursor: "pointer"
                }}
              >
                <Icon name="x" size={14} />
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
              {[
                { id: "badhabits", label: "Bad Habit AI", icon: "shield", color: "#ef4444" },
                { id: "coach", label: "Voice Coach", icon: "mic", color: "#06b6d4" },
                { id: "water", label: "Water Reminder", icon: "droplet", color: "#0ea5e9" },
                { id: "agent", label: "AI Agent", icon: "bot", color: "#8b5cf6" },
                { id: "community", label: "Community", icon: "users", color: "#10b981" },
                { id: "progress", label: "Progress", icon: "chart", color: "#3b82f6" },
                { id: "calendar", label: "365 Calendar", icon: "calendar", color: "#f59e0b" },
                { id: "explore", label: "Resources", icon: "sparkles", color: "#a78bfa" },
                { id: "settings", label: "Profile & ID", icon: "settings", color: "#ea580c" }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => jump(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: page === item.id ? "rgba(234, 88, 12, 0.14)" : "var(--bgr)",
                    border: page === item.id ? "1px solid rgba(234, 88, 12, 0.45)" : "1px solid var(--bd)",
                    color: "var(--tx)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 10,
                      background: `${item.color}20`,
                      color: item.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    <Icon name={item.icon} size={15} />
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Glass Dock */}
      <div className="fh-mobile-dock-wrap">
        <nav className="fh-mobile-dock" ref={dockRef} aria-label="Mobile navigation">
          {indicator.ready && (
            <div
              className="fh-mobile-indicator"
              style={{
                width: indicator.width,
                transform: `translate3d(${indicator.left}px, 0, 0)`
              }}
            />
          )}
          {primary.map((item) => {
            const isActive = activeKey === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                onClick={() => (item.id === "more" ? setMoreOpen((v) => !v) : jump(item.id))}
                className={`fh-mobile-btn${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon name={item.icon} size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
