import React, { useState, useEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import Icon from "../common/Icon";

export default function CommandPalette({
  open,
  onClose,
  setPage,
  toggleMode,
  mode,
  onInstall,
  onQuickAgentPrompt
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const actions = [
    ...APP_CONFIG.navItems.map((n) => ({
      id: `nav-${n.id}`,
      group: "Navigation",
      label: `Go to ${n.label}`,
      hint: `/${n.path}`,
      icon: n.icon,
      run: () => setPage(n.id)
    })),
    ...APP_CONFIG.secondaryPages.map((n) => ({
      id: `nav-${n.id}`,
      group: "Navigation",
      label: `Open ${n.label}`,
      hint: `/${n.path}`,
      icon: n.icon,
      run: () => setPage(n.id)
    })),
    {
      id: "act-water",
      group: "Actions",
      label: "Open Water Drinking Reminder & Notifications",
      hint: "Hydration",
      icon: "droplet",
      run: () => setPage("water")
    },
    {
      id: "act-theme",
      group: "Actions",
      label: mode === "dark" ? "Switch to Warm Light Theme" : "Switch to Obsidian Dark Theme",
      hint: "Theme",
      icon: mode === "dark" ? "sun" : "moon",
      run: toggleMode
    },
    {
      id: "act-install",
      group: "Actions",
      label: "Install Fitness and Habitrackzz App",
      hint: "PWA",
      icon: "download",
      run: onInstall
    },
    {
      id: "agent-audit",
      group: "AI Agent",
      label: "AI Agent: Analyze my streaks & progress",
      hint: "Run Tool",
      icon: "bot",
      run: () => onQuickAgentPrompt("Analyze my streaks and progress")
    },
    {
      id: "agent-plan",
      group: "AI Agent",
      label: "AI Agent: Build a 7-day fitness & habit plan",
      hint: "Run Tool",
      icon: "sparkles",
      run: () => onQuickAgentPrompt("Build me a 7-day fitness and habit plan")
    }
  ];

  const q = query.trim().toLowerCase();
  const filtered = q
    ? actions.filter(
        (a) =>
          a.label.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q) ||
          a.hint.toLowerCase().includes(q)
      )
    : actions;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 150,
        background: "rgba(3, 5, 10, 0.72)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "12vh 16px 16px"
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ht-glass ht-in"
        style={{
          width: "100%",
          maxWidth: 560,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 28px 80px rgba(0,0,0,0.6)"
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 16px",
            borderBottom: "1px solid var(--bd)"
          }}
        >
          <Icon name="search" size={16} style={{ color: "var(--txm)" }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && filtered[0]) {
                filtered[0].run();
                onClose();
              } else if (e.key === "Enter" && q) {
                onQuickAgentPrompt(query.trim());
                onClose();
              }
            }}
            placeholder="Jump to page or type an AI Agent command..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "var(--tx)",
              fontSize: 14,
              fontFamily: "'Geist', sans-serif"
            }}
          />
          <button
            onClick={onClose}
            style={{
              padding: "3px 8px",
              borderRadius: 6,
              background: "var(--bgr)",
              border: "1px solid var(--bd)",
              color: "var(--txm)",
              fontSize: 10,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            ESC
          </button>
        </div>

        <div style={{ maxHeight: "55vh", overflowY: "auto", padding: 8 }}>
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.run();
                onClose();
              }}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 12px",
                borderRadius: 12,
                background: "transparent",
                border: "none",
                color: "var(--tx)",
                cursor: "pointer",
                textAlign: "left",
                transition: "background 0.15s ease"
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bgh)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: item.group === "AI Agent" ? "rgba(139, 92, 246, 0.16)" : "var(--bgr)",
                  color: item.group === "AI Agent" ? "#a78bfa" : "#ea580c",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}
              >
                <Icon name={item.icon} size={14} />
              </span>
              <span style={{ flex: 1, fontSize: 13.5, fontWeight: 500 }}>{item.label}</span>
              <span style={{ fontSize: 10.5, color: "var(--txm)", fontWeight: 600 }}>{item.hint}</span>
            </button>
          ))}

          {q && (
            <button
              onClick={() => {
                onQuickAgentPrompt(query.trim());
                onClose();
              }}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 12px",
                borderRadius: 12,
                marginTop: 4,
                background: "rgba(139, 92, 246, 0.14)",
                border: "1px solid rgba(139, 92, 246, 0.35)",
                color: "var(--tx)",
                cursor: "pointer",
                textAlign: "left"
              }}
            >
              <Icon name="bot" size={16} style={{ color: "#a78bfa" }} />
              <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>
                Ask AI Agent to run: "{query.trim()}"
              </span>
              <Icon name="arrowRight" size={14} style={{ color: "#a78bfa" }} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
