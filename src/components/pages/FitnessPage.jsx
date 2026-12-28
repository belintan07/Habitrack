import React, { useState, useEffect, useMemo } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { toDateKey, timeAgo } from "../../utils/dateUtils";
import Icon from "../common/Icon";
import GymReelsIconStudio from "../fitness/GymReelsIconStudio";

export default function FitnessPage({
  fitness,
  onAddSteps,
  onSelectWorkout,
  onFinishSet,
  onQuickAgentPrompt
}) {
  const activeWorkout =
    APP_CONFIG.workouts.find((w) => w.id === fitness.activeWorkoutId) || APP_CONFIG.workouts[0];
  const [selectedExId, setSelectedExId] = useState(
    fitness.activeExerciseId || activeWorkout.exercises[0].id
  );
  const activeExercise =
    activeWorkout.exercises.find((e) => e.id === selectedExId) || activeWorkout.exercises[0];

  const [reps, setReps] = useState(activeExercise.targetReps);
  const [weightKg, setWeightKg] = useState(activeExercise.weightKg);
  const [restSeconds, setRestSeconds] = useState(0);

  useEffect(() => {
    const nextEx =
      activeWorkout.exercises.find((e) => e.id === fitness.activeExerciseId) ||
      activeWorkout.exercises[0];
    setSelectedExId(nextEx.id);
    setReps(nextEx.targetReps);
    setWeightKg(nextEx.weightKg);
  }, [activeWorkout.id]);

  useEffect(() => {
    setReps(activeExercise.targetReps);
    setWeightKg(activeExercise.weightKg);
  }, [activeExercise.id]);

  useEffect(() => {
    if (restSeconds <= 0) return;
    const iv = setInterval(() => setRestSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(iv);
  }, [restSeconds]);

  const completedSetsForEx = fitness.completedSets?.[activeExercise.id] || 0;
  const totalWorkoutSets = activeWorkout.exercises.reduce((sum, ex) => sum + ex.targetSets, 0);
  const doneWorkoutSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + Math.min(ex.targetSets, fitness.completedSets?.[ex.id] || 0),
    0
  );
  const workoutPct = totalWorkoutSets ? Math.round((doneWorkoutSets / totalWorkoutSets) * 100) : 0;

  const stepsPct = Math.min(100, Math.round((fitness.steps / fitness.stepsGoal) * 100));
  const calPct = Math.min(100, Math.round((fitness.calories / fitness.caloriesGoal) * 100));

  const handleFinishSet = () => {
    onFinishSet(activeWorkout, activeExercise, reps, weightKg);
    setRestSeconds(45);
  };

  // Heart rate SVG graph
  const hrSeries = fitness.heartRateSeries || [76, 88, 102, 120, 140, 132];
  const hrW = 540;
  const hrH = 160;
  const hrPadX = 24;
  const hrPadY = 22;
  const hrMin = 55;
  const hrMax = 185;

  const hrPts = hrSeries.map((bpm, idx) => {
    const x = hrPadX + (idx / Math.max(1, hrSeries.length - 1)) * (hrW - hrPadX * 2);
    const y = hrPadY + (1 - (bpm - hrMin) / (hrMax - hrMin)) * (hrH - hrPadY * 2);
    return { x, y, bpm };
  });

  const hrPath = useMemo(() => {
    if (hrPts.length < 2) return "";
    let d = `M ${hrPts[0].x} ${hrPts[0].y}`;
    for (let i = 0; i < hrPts.length - 1; i++) {
      const p0 = hrPts[i === 0 ? 0 : i - 1];
      const p1 = hrPts[i];
      const p2 = hrPts[i + 1];
      const p3 = hrPts[i + 2] || p2;
      d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
    }
    return d;
  }, [hrPts]);

  const hrArea = hrPts.length
    ? `${hrPath} L ${hrPts[hrPts.length - 1].x} ${hrH - 12} L ${hrPts[0].x} ${hrH - 12} Z`
    : "";

  const peakBpm = Math.max(...hrSeries);

  // 12-week activity heatmap (84 days)
  const heatmapDays = useMemo(() => {
    const arr = [];
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    for (let i = 83; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      arr.push({
        key,
        label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        level: fitness.heatmap?.[key] || 0
      });
    }
    return arr;
  }, [fitness.heatmap]);

  const heatColor = (lvl) => {
    if (lvl <= 0) return "var(--bgr)";
    if (lvl === 1) return "rgba(234, 88, 12, 0.25)";
    if (lvl === 2) return "rgba(234, 88, 12, 0.5)";
    if (lvl === 3) return "rgba(249, 115, 22, 0.78)";
    return "#10b981";
  };

  const muscleEntries = Object.entries(fitness.muscleTrends || {});

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: "#ea580c",
              textTransform: "uppercase",
              letterSpacing: 0.7,
              marginBottom: 4
            }}
          >
            Fitness &amp; Strength Studio
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px" }}>
            Train Hard. Track Every Rep.
          </h1>
        </div>

        <button
          onClick={() => onQuickAgentPrompt("Build me a 7-day fitness and habit plan")}
          className="ht-btn sm vi"
        >
          <Icon name="bot" size={14} /> Ask AI Agent for Plan
        </button>
      </div>

      {/* Today's Summary KPI Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
          marginBottom: 20
        }}
      >
        {/* Steps */}
        <div className="ht-card fh-card-lift">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.4 }}>
              Steps
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#10b981" }}>{stepsPct}%</span>
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.6px", fontVariantNumeric: "tabular-nums" }}>
            {fitness.steps.toLocaleString()}
          </div>
          <div style={{ height: 5, borderRadius: 999, background: "var(--bgr)", margin: "10px 0", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${stepsPct}%`, background: "linear-gradient(90deg, #ea580c, #10b981)", borderRadius: 999, transition: "width 0.4s ease" }} />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => onAddSteps(500)} className="ht-btn sm" style={{ padding: "4px 10px", fontSize: 11 }}>
              +500
            </button>
            <button onClick={() => onAddSteps(1000)} className="ht-btn sm" style={{ padding: "4px 10px", fontSize: 11 }}>
              +1,000
            </button>
          </div>
        </div>

        {/* Calories */}
        <div className="ht-card fh-card-lift">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.4 }}>
              Calories Burned
            </span>
            <Icon name="flame" size={16} style={{ color: "#ea580c" }} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#ea580c", letterSpacing: "-0.6px", fontVariantNumeric: "tabular-nums" }}>
            {fitness.calories} <span style={{ fontSize: 13, fontWeight: 600, color: "var(--txm)" }}>kcal</span>
          </div>
          <div style={{ height: 5, borderRadius: 999, background: "var(--bgr)", margin: "10px 0 8px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${calPct}%`, background: "linear-gradient(90deg, #f59e0b, #ea580c)", borderRadius: 999, transition: "width 0.4s ease" }} />
          </div>
          <div style={{ fontSize: 11, color: "var(--txm)" }}>Goal: {fitness.caloriesGoal} kcal</div>
        </div>

        {/* Training Time */}
        <div className="ht-card fh-card-lift">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.4 }}>
              Training Time
            </span>
            <Icon name="zap" size={16} style={{ color: "#3b82f6" }} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.6px", fontVariantNumeric: "tabular-nums" }}>
            {fitness.trainingMins} <span style={{ fontSize: 13, fontWeight: 600, color: "var(--txm)" }}>mins</span>
          </div>
          <div style={{ fontSize: 11.5, color: "#10b981", marginTop: 10, fontWeight: 600 }}>
            Session completion: {workoutPct}%
          </div>
        </div>

        {/* Active Heart Rate */}
        <div className="ht-card fh-card-lift">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.4 }}>
              Heart Rate
            </span>
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#ef4444", animation: "htPulse 1.1s infinite" }} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.6px", fontVariantNumeric: "tabular-nums" }}>
            {fitness.currentBpm} <span style={{ fontSize: 13, fontWeight: 600, color: "var(--txm)" }}>BPM</span>
          </div>
          <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 10 }}>
            Peak today: <strong style={{ color: "#f97316" }}>{peakBpm} BPM</strong>
          </div>
        </div>
      </div>

      {/* Workout Selector Pills */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 16 }}>
        {APP_CONFIG.workouts.map((w) => {
          const isActive = w.id === activeWorkout.id;
          return (
            <button
              key={w.id}
              onClick={() => onSelectWorkout(w.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 16px",
                borderRadius: 999,
                border: isActive ? "1.5px solid #ea580c" : "1px solid var(--bd)",
                background: isActive ? "linear-gradient(135deg, rgba(234,88,12,0.22), rgba(249,115,22,0.08))" : "var(--bgc)",
                color: isActive ? "#ea580c" : "var(--tx)",
                fontWeight: 700,
                fontSize: 12.5,
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s ease"
              }}
            >
              <Icon name="dumbbell" size={14} />
              <span>{w.name}</span>
              <span style={{ fontSize: 10, color: "var(--txm)", fontWeight: 600 }}>{w.duration}</span>
            </button>
          );
        })}
      </div>

      {/* Active Workout + Reps Counter Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
          gap: 16,
          marginBottom: 20
        }}
      >
        {/* Exercise List */}
        <div className="ht-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "var(--tx)" }}>
                Active Workout: {activeWorkout.name}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--txm)", marginTop: 2 }}>
                {doneWorkoutSets} / {totalWorkoutSets} sets complete · {activeWorkout.intensity} intensity
              </div>
            </div>
            <span className="ht-badge" style={{ background: "rgba(234, 88, 12, 0.14)", color: "#ea580c" }}>
              {activeWorkout.focus}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {activeWorkout.exercises.map((ex, i) => {
              const setsDone = fitness.completedSets?.[ex.id] || 0;
              const isSelected = ex.id === activeExercise.id;
              const allDone = setsDone >= ex.targetSets;
              return (
                <button
                  key={ex.id}
                  onClick={() => setSelectedExId(ex.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: isSelected
                      ? "1.5px solid #ea580c"
                      : allDone
                      ? "1px solid rgba(16, 185, 129, 0.35)"
                      : "1px solid var(--bd)",
                    background: isSelected
                      ? "rgba(234, 88, 12, 0.1)"
                      : allDone
                      ? "rgba(16, 185, 129, 0.08)"
                      : "var(--bgr)",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.18s ease"
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: allDone ? "#10b981" : isSelected ? "#ea580c" : "var(--bgc)",
                      color: allDone || isSelected ? "#fff" : "var(--txm)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 800,
                      flexShrink: 0
                    }}
                  >
                    {allDone ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{ex.name}</div>
                    <div style={{ fontSize: 11, color: "var(--txm)" }}>
                      {ex.muscles} · {ex.weightKg > 0 ? `${ex.weightKg} kg` : "Bodyweight"}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: allDone ? "#10b981" : "var(--txs)", fontVariantNumeric: "tabular-nums" }}>
                    {setsDone}/{ex.targetSets}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Reps Counter */}
        <div
          className="ht-card"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "linear-gradient(155deg, rgba(234,88,12,0.09) 0%, var(--bgc) 55%, rgba(16,185,129,0.08) 100%)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.6 }}>
                Reps Counter · Set {Math.min(activeExercise.targetSets, completedSetsForEx + 1)} of {activeExercise.targetSets}
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "var(--tx)", marginTop: 4 }}>
                {activeExercise.name}
              </div>
            </div>
            {restSeconds > 0 && (
              <button
                onClick={() => setRestSeconds(0)}
                className="ht-badge"
                style={{
                  background: "rgba(6, 182, 212, 0.16)",
                  color: "#22d3ee",
                  border: "1px solid rgba(6, 182, 212, 0.4)",
                  cursor: "pointer"
                }}
              >
                Rest {restSeconds}s · Skip
              </button>
            )}
          </div>

          <div style={{ textAlign: "center", padding: "22px 0" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 6 }}>
              <span style={{ fontSize: 54, fontWeight: 800, color: "#ea580c", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                {reps}
              </span>
              <span style={{ fontSize: 22, fontWeight: 600, color: "var(--txm)" }}>
                / {activeExercise.targetReps} reps
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              <button onClick={() => setReps((r) => Math.max(1, r - 1))} className="ht-btn sm">
                <Icon name="minus" size={14} /> Rep
              </button>
              <button onClick={() => setReps((r) => r + 1)} className="ht-btn sm">
                <Icon name="plus" size={14} /> Rep
              </button>
              <div style={{ width: 1, height: 22, background: "var(--bd)" }} />
              <button onClick={() => setWeightKg((w) => Math.max(0, w - 2.5))} className="ht-btn sm">
                -2.5kg
              </button>
              <span style={{ fontSize: 13, fontWeight: 800, color: "var(--tx)", minWidth: 52, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
                {weightKg} kg
              </span>
              <button onClick={() => setWeightKg((w) => w + 2.5)} className="ht-btn sm">
                +2.5kg
              </button>
            </div>
          </div>

          <button
            onClick={handleFinishSet}
            className="ht-btn em fh-shimmer"
            style={{ width: "100%", justifyContent: "center", padding: "12px 18px", fontSize: 14 }}
          >
            <Icon name="check" size={16} strokeWidth={2.6} /> Finish Set ({completedSetsForEx}/{activeExercise.targetSets} Done)
          </button>
        </div>
      </div>

      {/* Heart Rate & Performance Trends */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
          gap: 16,
          marginBottom: 20
        }}
      >
        {/* Heart Rate Graph */}
        <div className="ht-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--tx)" }}>Heart Rate Graph</div>
              <div style={{ fontSize: 11, color: "var(--txm)" }}>Reacts live as you finish sets</div>
            </div>
            <span className="ht-badge" style={{ background: "rgba(234,88,12,0.14)", color: "#ea580c" }}>
              Peak {peakBpm} BPM
            </span>
          </div>
          <svg viewBox={`0 0 ${hrW} ${hrH}`} style={{ width: "100%", height: "auto", display: "block" }}>
            <defs>
              <linearGradient id="hrFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ea580c" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[160, 120, 80].map((v) => {
              const y = hrPadY + (1 - (v - hrMin) / (hrMax - hrMin)) * (hrH - hrPadY * 2);
              return (
                <g key={v}>
                  <line x1={hrPadX} y1={y} x2={hrW - hrPadX} y2={y} stroke="var(--bd)" strokeDasharray="3 4" />
                  <text x={hrPadX - 4} y={y + 3} textAnchor="end" fontSize="9" fill="var(--txm)">
                    {v}
                  </text>
                </g>
              );
            })}
            <path d={hrArea} fill="url(#hrFill)" />
            <path d={hrPath} fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" className="fh-draw-line" />
            {hrPts.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={i === hrPts.length - 1 ? 5 : 3}
                fill={i === hrPts.length - 1 ? "#10b981" : "#ea580c"}
                stroke="var(--bgc)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        {/* Performance Trends */}
        <div className="ht-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--tx)" }}>Performance Trends</div>
              <div style={{ fontSize: 11, color: "var(--txm)" }}>Weekly muscle-group readiness index</div>
            </div>
            <Icon name="activity" size={16} style={{ color: "#10b981" }} />
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 155, padding: "12px 8px 4px" }}>
            {muscleEntries.map(([muscle, score]) => (
              <div key={muscle} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--tx)", fontVariantNumeric: "tabular-nums" }}>
                  {score}%
                </span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: 44,
                    height: `${Math.max(12, score)}%`,
                    borderRadius: "8px 8px 4px 4px",
                    background:
                      muscle === activeWorkout.focus
                        ? "linear-gradient(180deg, #ea580c 0%, #f59e0b 100%)"
                        : "linear-gradient(180deg, #10b981 0%, rgba(16,185,129,0.28) 100%)",
                    transition: "height 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                    boxShadow: muscle === activeWorkout.focus ? "0 0 18px rgba(234, 88, 12, 0.38)" : "none"
                  }}
                />
                <span style={{ fontSize: 11, fontWeight: 600, color: muscle === activeWorkout.focus ? "#ea580c" : "var(--txm)" }}>
                  {muscle}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Heatmap + Recent Sets */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
          gap: 16
        }}
      >
        <div className="ht-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--tx)" }}>Activity Heatmap</div>
              <div style={{ fontSize: 11, color: "var(--txm)" }}>Last 12 weeks of training intensity</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--txm)" }}>
              <span>Low</span>
              {[0, 1, 2, 3, 4].map((l) => (
                <span key={l} style={{ width: 9, height: 9, borderRadius: 2, background: heatColor(l), border: "1px solid var(--bd)" }} />
              ))}
              <span>Max</span>
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(14, minmax(0, 1fr))",
              gap: 5
            }}
          >
            {heatmapDays.map((d) => (
              <div
                key={d.key}
                title={`${d.label}: intensity ${d.level}/4`}
                style={{
                  aspectRatio: "1 / 1",
                  borderRadius: 4,
                  background: heatColor(d.level),
                  border: "1px solid var(--bd)",
                  transition: "transform 0.15s ease"
                }}
              />
            ))}
          </div>
        </div>

        <div className="ht-card">
          <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--tx)", marginBottom: 12 }}>
            Recent Workout Log
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 210, overflowY: "auto" }}>
            {(fitness.history || []).map((entry) => (
              <div
                key={entry.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "var(--bgr)",
                  border: "1px solid var(--bd)"
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)" }}>{entry.exercise}</div>
                  <div style={{ fontSize: 11, color: "var(--txm)" }}>
                    {entry.workout} · {entry.sets} set{entry.sets > 1 ? "s" : ""} × {entry.reps} reps @ {entry.weightKg}kg
                  </div>
                </div>
                <span style={{ fontSize: 10.5, color: "var(--txm)", fontWeight: 600 }}>
                  {timeAgo(entry.ts)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Envato-style Gym & Instagram Fitness Advice Monoline Icon Studio */}
      <GymReelsIconStudio onQuickAgentPrompt={onQuickAgentPrompt} />
    </div>
  );
}
