import React, { useState, useEffect } from "react";
import { Timer, Play, Pause, RotateCcw, Check, Download, Plus, Minus } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { WORKOUT_PLANS } from "../data/fitnessData.js";
import { exportWorkoutsCSV } from "../utils/xpSystem.js";

function beepRestDone() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = 660;
    g.gain.setValueAtTime(0.14, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {}
}

export default function WorkoutsPage() {
  const { workouts, completeWorkoutSet, resetWorkoutSets } = useApp();
  const [planId, setPlanId] = useState(WORKOUT_PLANS[0].id);
  const plan = WORKOUT_PLANS.find((p) => p.id === planId) || WORKOUT_PLANS[0];
  const [weights, setWeights] = useState({});
  const [restSecs, setRestSecs] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || restSecs <= 0) return;
    const iv = setInterval(() => {
      setRestSecs((s) => {
        if (s <= 1) {
          setRunning(false);
          beepRestDone();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [running, restSecs]);

  const startRest = (sec) => {
    setRestSecs(sec);
    setRunning(true);
  };

  const getWeight = (ex) => (weights[ex.id] !== undefined ? weights[ex.id] : ex.weightKg);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-eliteRed">
            Sets · Reps · Rest Timer
          </div>
          <h1 className="font-display-num text-5xl sm:text-6xl text-[var(--text)] leading-none mt-1">
            WORKOUTS
          </h1>
        </div>
        <button
          type="button"
          onClick={() => exportWorkoutsCSV(workouts.history)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-bold hover:border-gold transition-colors touch-target"
        >
          <Download className="w-4 h-4 text-gold" /> Export Log CSV
        </button>
      </div>

      {/* Plan Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {WORKOUT_PLANS.map((p) => {
          const active = p.id === plan.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlanId(p.id)}
              className={`p-4 rounded-2xl border text-left transition-all touch-target ${
                active
                  ? "border-eliteRed bg-gradient-to-br from-eliteRed/25 to-[var(--surface)] shadow-elite"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-eliteRed/45"
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                {p.category} · {p.intensity}
              </div>
              <div className="font-display-num text-2xl text-[var(--text)] mt-1">{p.name}</div>
              <div className="text-xs text-[var(--text-muted)] tabular-nums">
                {p.duration} · {p.exercises.length} exercises
              </div>
            </button>
          );
        })}
      </div>

      {/* LIVE REST TIMER + EXERCISE CHECKLIST */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <div className="font-display-num text-3xl text-[var(--text)]">{plan.name}</div>
              <div className="text-xs text-[var(--text-muted)]">Complete sets to log XP &amp; auto-start rest timer</div>
            </div>
            <button
              type="button"
              onClick={() => resetWorkoutSets(plan)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--border)] text-xs font-semibold hover:border-eliteRed touch-target"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Plan
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {plan.exercises.map((ex) => {
              const doneSets = workouts.completedSets?.[ex.id] || 0;
              const finished = doneSets >= ex.sets;
              const wt = getWeight(ex);
              return (
                <div
                  key={ex.id}
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    finished
                      ? "border-gold/50 bg-gold/10"
                      : "border-[var(--border)] bg-[var(--surface-elevated)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-[var(--text)]">{ex.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--bg)] text-gold tabular-nums">
                        {doneSets}/{ex.sets} sets
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                      Target: {ex.reps} reps · Rest {ex.restSec}s
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {ex.weightKg > 0 && (
                      <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg)]">
                        <button
                          type="button"
                          aria-label={`Decrease weight for ${ex.name}`}
                          onClick={() => setWeights((w) => ({ ...w, [ex.id]: Math.max(0, wt - 2.5) }))}
                          className="p-2.5 text-[var(--text-muted)] hover:text-[var(--text)] touch-target flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold tabular-nums min-w-[54px] text-center">{wt} kg</span>
                        <button
                          type="button"
                          aria-label={`Increase weight for ${ex.name}`}
                          onClick={() => setWeights((w) => ({ ...w, [ex.id]: wt + 2.5 }))}
                          className="p-2.5 text-[var(--text-muted)] hover:text-[var(--text)] touch-target flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        completeWorkoutSet(plan, ex, ex.reps, wt);
                        startRest(ex.restSec);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition-colors touch-target ${
                        finished
                          ? "bg-gold text-charcoal"
                          : "bg-eliteRed hover:bg-deepRed text-cream shadow-elite"
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      Log Set
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rest Timer Panel */}
        <aside className="xl:col-span-4 rounded-2xl border border-eliteRed/35 bg-gradient-to-br from-charcoal via-[#1A080C] to-[var(--surface)] p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold">
              <Timer className="w-4 h-4" /> Rest Timer
            </div>
            <div
              className="font-display-num text-7xl text-cream tabular-nums mt-4 leading-none"
              role="timer"
              aria-live="off"
              aria-label={`Rest timer ${restSecs} seconds remaining`}
            >
              {String(Math.floor(restSecs / 60)).padStart(2, "0")}:{String(restSecs % 60).padStart(2, "0")}
            </div>
            <div className="text-xs text-cream/70 mt-2">
              {running ? "Recover & breathe slowly through your nose" : "Tap any preset or log a set to start"}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              {[45, 60, 90].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => startRest(s)}
                  className="py-2.5 rounded-xl border border-cream/20 bg-cream/10 hover:bg-cream/20 text-cream text-xs font-bold tabular-nums touch-target"
                >
                  {s}s
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                disabled={restSecs === 0}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-eliteRed text-cream text-xs font-bold disabled:opacity-40 touch-target"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRestSecs(0);
                }}
                className="px-4 py-3 rounded-full border border-cream/25 text-cream text-xs font-bold touch-target"
              >
                Skip
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Recent Sets Log */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold mb-3">
          Recent Logged Sets ({workouts.history.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[var(--text-muted)] border-b border-[var(--border)]">
              <tr>
                <th className="py-2 pr-4">Exercise</th>
                <th className="py-2 pr-4">Plan</th>
                <th className="py-2 pr-4">Reps</th>
                <th className="py-2 pr-4">Load</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] tabular-nums">
              {workouts.history.slice(0, 8).map((w) => (
                <tr key={w.id}>
                  <td className="py-2.5 pr-4 font-semibold text-[var(--text)]">{w.exercise}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-muted)]">{w.planName}</td>
                  <td className="py-2.5 pr-4">{w.reps}</td>
                  <td className="py-2.5 pr-4 text-gold font-semibold">{w.weightKg ? `${w.weightKg} kg` : "BW"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
