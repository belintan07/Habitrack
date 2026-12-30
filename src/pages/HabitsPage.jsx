import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, Trash2, Download, X, Flame } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { calcStreak, exportHabitsCSV } from "../utils/xpSystem.js";

const CATEGORIES = ["all", "strength", "cardio", "mobility", "nutrition"];
const QUICK_PRESETS = [
  { name: "Cold Shower", category: "mobility", target: "3 min cold", icon: "droplets", xp: 20 },
  { name: "Creatine 5g", category: "nutrition", target: "Daily dose", icon: "flame", xp: 15 },
  { name: "Morning Walk", category: "cardio", target: "25 min Zone 2", icon: "footprints", xp: 25 },
  { name: "Core Finisher", category: "strength", target: "10 min abs", icon: "dumbbell", xp: 25 }
];

export default function HabitsPage() {
  const { habits, today, toggleHabit, addHabit, deleteHabit } = useApp();
  const [filter, setFilter] = useState("all");
  const [openAdd, setOpenAdd] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("strength");
  const [target, setTarget] = useState("Daily");

  const visible = habits.filter((h) => filter === "all" || h.category === filter);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit({ name, category, target, icon: "target", xp: 25, color: "#C8102E" });
    setName("");
    setTarget("Daily");
    setOpenAdd(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-eliteRed">
            Daily Execution
          </div>
          <h1 className="font-display-num text-5xl sm:text-6xl text-[var(--text)] leading-none mt-1">
            HABITS
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Tap once to complete with haptics &amp; XP. Create a habit in 2 taps.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportHabitsCSV(habits)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-bold hover:border-gold transition-colors touch-target"
          >
            <Download className="w-4 h-4 text-gold" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-xs font-bold shadow-elite transition-colors touch-target"
          >
            <Plus className="w-4 h-4" />
            New Habit
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter habits by category">
        {CATEGORIES.map((c) => {
          const active = filter === c;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(c)}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-colors touch-target ${
                active
                  ? "bg-eliteRed text-cream border-eliteRed"
                  : "bg-[var(--surface)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]"
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      {/* Habit List or Empty State Illustration */}
      {visible.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center flex flex-col items-center">
          <img
            src="/images/empty-habits.svg"
            alt="No habits in this filter yet"
            loading="lazy"
            className="w-56 h-auto mb-4 rounded-xl"
          />
          <div className="font-display-num text-3xl text-[var(--text)]">NO HABITS HERE YET</div>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-sm">
            Add a habit in two taps to start building your 7-day athlete streak.
          </p>
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="mt-5 px-5 py-3 rounded-full bg-eliteRed text-cream text-sm font-bold touch-target"
          >
            Add First Habit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.map((h) => {
            const done = !!h.logs?.[today];
            const streak = calcStreak(h.logs);
            const total = Object.keys(h.logs || {}).length;
            return (
              <motion.div
                key={h.id}
                layout
                whileHover={{ y: -2 }}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  done
                    ? "border-gold/55 bg-gradient-to-br from-eliteRed/15 to-[var(--surface)]"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                      {h.category}
                    </span>
                    <div className="text-lg font-bold text-[var(--text)] mt-0.5">{h.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{h.target}</div>
                  </div>
                  {streak >= 7 && (
                    <motion.span
                      animate={{ scale: [1, 1.12, 1] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                      className="w-8 h-8 rounded-full bg-gold text-charcoal font-display-num text-lg flex items-center justify-center shadow-gold shrink-0"
                      title="7-day streak active"
                    >
                      7
                    </motion.span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-eliteRed">
                    <Flame className="w-3.5 h-3.5" /> {streak} day streak
                  </span>
                  <span>{total} total logs · +{h.xp || 25} XP</span>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => toggleHabit(h.id, today)}
                    aria-pressed={done}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-colors touch-target ${
                      done
                        ? "bg-gold text-charcoal"
                        : "bg-eliteRed hover:bg-deepRed text-cream shadow-elite"
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>{done ? "Completed Today" : "Mark Complete"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHabit(h.id)}
                    aria-label={`Delete ${h.name}`}
                    className="inline-flex items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/40 touch-target"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 2-TAP CREATE HABIT MODAL */}
      <AnimatePresence>
        {openAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenAdd(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Create new habit"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-eliteRed/40 bg-[var(--surface)] p-6 shadow-cardDark"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="font-display-num text-3xl text-[var(--text)]">ADD HABIT</div>
                <button
                  type="button"
                  onClick={() => setOpenAdd(false)}
                  aria-label="Close modal"
                  className="rounded-full border border-[var(--border)] inline-flex items-center justify-center touch-target"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold mb-2">
                1-Tap Quick Presets
              </div>
              <div className="grid grid-cols-2 gap-2 mb-5">
                {QUICK_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      addHabit(p);
                      setOpenAdd(false);
                    }}
                    className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-eliteRed text-left transition-colors touch-target"
                  >
                    <div className="text-xs font-bold text-[var(--text)]">{p.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{p.target}</div>
                  </button>
                ))}
              </div>

              <form onSubmit={handleCreate} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Habit Name</span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Evening Foam Roll"
                    className="px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-[var(--text-muted)]">Category</span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="px-3 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
                    >
                      <option value="strength">Strength</option>
                      <option value="cardio">Cardio</option>
                      <option value="mobility">Mobility</option>
                      <option value="nutrition">Nutrition</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-[var(--text-muted)]">Daily Target</span>
                    <input
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      placeholder="15 min"
                      className="px-3 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="mt-2 py-3 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-sm font-bold shadow-elite touch-target"
                >
                  Save Habit
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
