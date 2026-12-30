import React, { useEffect, useState } from "react";
import { motion, animate } from "framer-motion";

export default function StreakRing({ value = 0, max = 7, label = "Day Streak", size = 160 }) {
  const pct = Math.min(1, Math.max(0, max ? value / max : 0));
  const stroke = 11;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const controls = animate(display, value, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v))
    });
    return () => controls.stop();
  }, [value]);

  const hitSeven = value >= 7;

  return (
    <div className="relative inline-flex flex-col items-center justify-center" role="img" aria-label={`${value} ${label}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id="ht-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={hitSeven ? "#D4AF37" : "#C8102E"} />
            <stop offset="100%" stopColor={hitSeven ? "#F5E6D3" : "#8B0A1E"} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ht-ring-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - pct) }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display-num text-5xl leading-none tabular-nums text-[var(--text)]">
          {display}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] mt-1">
          {label}
        </span>
      </div>

      {hitSeven && (
        <motion.span
          animate={{ scale: [1, 1.12, 1], opacity: [0.95, 1, 0.95] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1 -right-1 w-9 h-9 rounded-full bg-gold text-charcoal font-display-num text-xl flex items-center justify-center shadow-gold border-2 border-charcoal"
          title="7-Day Streak Achieved!"
          aria-label="7-day streak badge active"
        >
          7
        </motion.span>
      )}
    </div>
  );
}
