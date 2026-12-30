import React from "react";
import { motion } from "framer-motion";

export default function MetricsChart({ data = [], dataKey = "weightKg", label = "Body Weight", unit = "kg", color = "#C8102E" }) {
  const valid = data.filter((d) => Number(d[dataKey]) > 0);
  if (valid.length < 2) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--text-muted)]">
        Log at least 2 readings for {label} to display your trend chart.
      </div>
    );
  }

  const values = valid.map((d) => Number(d[dataKey]));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(0.5, max - min);
  const W = 520;
  const H = 175;
  const px = 38;
  const py = 24;

  const pts = valid.map((d, i) => ({
    x: px + (i / Math.max(1, valid.length - 1)) * (W - px * 2),
    y: py + (1 - (Number(d[dataKey]) - min) / range) * (H - py * 2),
    val: Number(d[dataKey]),
    date: d.date.slice(5)
  }));

  const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${H - py} L ${pts[0].x.toFixed(1)} ${H - py} Z`;
  const delta = Number((values[values.length - 1] - values[0]).toFixed(1));

  return (
    <figure className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">{label}</div>
          <div className="text-2xl font-display-num tabular-nums text-[var(--text)] mt-0.5">
            {values[values.length - 1]} <span className="text-sm font-sans font-semibold text-[var(--text-muted)]">{unit}</span>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border ${
            delta <= 0
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/35"
              : "bg-eliteRed/15 text-eliteRed dark:text-cream border-eliteRed/40"
          }`}
        >
          {delta > 0 ? `+${delta}` : delta} {unit}
        </span>
      </figcaption>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto block"
        role="img"
        aria-label={`${label} chart from ${valid[0].date} (${values[0]}${unit}) to ${valid[valid.length - 1].date} (${values[values.length - 1]}${unit}).`}
      >
        <defs>
          <linearGradient id={`mc-fill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={px} y1={py} x2={W - px} y2={py} stroke="var(--border)" strokeDasharray="3 4" />
        <line x1={px} y1={H - py} x2={W - px} y2={H - py} stroke="var(--border)" strokeDasharray="3 4" />
        <text x={px - 6} y={py + 4} textAnchor="end" fill="var(--text-muted)" fontSize="10" className="tabular-nums">{max}</text>
        <text x={px - 6} y={H - py + 4} textAnchor="end" fill="var(--text-muted)" fontSize="10" className="tabular-nums">{min}</text>

        <path d={areaD} fill={`url(#mc-fill-${dataKey})`} />
        <motion.path
          d={lineD}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />

        {pts.map((p, i) => (
          <g key={`${p.date}-${i}`}>
            <circle cx={p.x} cy={p.y} r="4.5" fill={color} stroke="var(--surface)" strokeWidth="2" />
            <text x={p.x} y={H - 6} textAnchor="middle" fill="var(--text-muted)" fontSize="10">
              {p.date}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
