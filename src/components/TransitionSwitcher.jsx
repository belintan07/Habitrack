import React from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";

const PRESETS = [
  { id: "slide", label: "Slide" },
  { id: "blur", label: "Depth Blur" },
  { id: "curtain", label: "Curtain Wipe" }
];

export default function TransitionSwitcher({ compact = false }) {
  const { prefs, setTransition } = useApp();

  return (
    <div
      role="group"
      aria-label="Page transition preset"
      className={`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 ${compact ? "text-[11px]" : "text-xs"}`}
    >
      {PRESETS.map((p) => {
        const active = prefs.transition === p.id;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => setTransition(p.id)}
            aria-pressed={active}
            className={`relative px-2.5 sm:px-3 py-1.5 rounded-full font-semibold transition-colors whitespace-nowrap min-h-[34px] ${
              active ? "text-cream" : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            {active && (
              <motion.span
                layoutId={compact ? "tr-pill-compact" : "tr-pill"}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-eliteRed shadow-elite"
              />
            )}
            <span className="relative z-10">{p.label}</span>
          </button>
        );
      })}
    </div>
  );
}
