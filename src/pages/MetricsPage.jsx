import React, { useState } from "react";
import { Download, Plus } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { exportMetricsCSV } from "../utils/xpSystem.js";
import { localDateKey } from "../utils/storageMigration.js";
import MetricsChart from "../components/MetricsChart.jsx";

export default function MetricsPage() {
  const { metrics, addBodyMetric } = useApp();
  const latest = metrics[metrics.length - 1] || {
    weightKg: 74,
    bodyFatPct: 15.5,
    chestCm: 101,
    waistCm: 81,
    armsCm: 36.5,
    thighsCm: 58
  };

  const [form, setForm] = useState({
    date: localDateKey(),
    weightKg: String(latest.weightKg),
    bodyFatPct: String(latest.bodyFatPct),
    chestCm: String(latest.chestCm),
    waistCm: String(latest.waistCm),
    armsCm: String(latest.armsCm),
    thighsCm: String(latest.thighsCm)
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addBodyMetric(form);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-eliteRed">
            Body Composition &amp; Measurements
          </div>
          <h1 className="font-display-num text-5xl sm:text-6xl text-[var(--text)] leading-none mt-1">
            BODY METRICS
          </h1>
        </div>
        <button
          type="button"
          onClick={() => exportMetricsCSV(metrics)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-bold hover:border-gold transition-colors touch-target"
        >
          <Download className="w-4 h-4 text-gold" /> Export Metrics CSV
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricsChart data={metrics} dataKey="weightKg" label="Body Weight" unit="kg" color="#C8102E" />
        <MetricsChart data={metrics} dataKey="bodyFatPct" label="Body Fat %" unit="%" color="#D4AF37" />
        <MetricsChart data={metrics} dataKey="waistCm" label="Waist Measurement" unit="cm" color="#F5E6D3" />
        <MetricsChart data={metrics} dataKey="chestCm" label="Chest Measurement" unit="cm" color="#E11D3B" />
      </div>

      {/* Logger Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
      >
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold mb-4">
          Log New Measurement
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { key: "date", label: "Date", type: "date" },
            { key: "weightKg", label: "Weight (kg)", step: "0.1" },
            { key: "bodyFatPct", label: "Body Fat (%)", step: "0.1" },
            { key: "chestCm", label: "Chest (cm)", step: "0.1" },
            { key: "waistCm", label: "Waist (cm)", step: "0.1" },
            { key: "armsCm", label: "Arms (cm)", step: "0.1" },
            { key: "thighsCm", label: "Thighs (cm)", step: "0.1" }
          ].map((f) => (
            <label key={f.key} className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">{f.label}</span>
              <input
                type={f.type || "number"}
                step={f.step}
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] tabular-nums min-h-[44px]"
              />
            </label>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-xs font-bold shadow-elite touch-target"
          >
            <Plus className="w-4 h-4" /> Save Reading (+20 XP)
          </button>
        </div>
      </form>
    </div>
  );
}
