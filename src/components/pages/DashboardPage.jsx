import React, { useState, useEffect, useMemo } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import {
  getWeekDays,
  getWeekRangeStr,
  getWeekNumber,
  getGreeting,
  calcStreak,
  todayStr
} from "../../utils/dateUtils";
import { formatCountdown } from "../../utils/wellnessUtils";
import { calcDailyMacros, calcBMI } from "../../utils/healthUtils";
import Icon from "../common/Icon";
import PortfolioProfileCard from "../common/PortfolioProfileCard";
import EditorialSpotlight from "../dashboard/EditorialSpotlight";

export default function DashboardPage({
  me,
  habits = [],
  fitness,
  hydration,
  nutrition,
  healthcare,
  onLogWater,
  onToggleHydration,
  doneToday,
  totalDays,
  bestStreak,
  logHabit,
  setPage,
  onOpenCalendar,
  onQuickAgentPrompt,
  onOpenCoach
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const weekDays = useMemo(() => getWeekDays(new Date()), []);
  const weekRange = useMemo(() => getWeekRangeStr(new Date()), []);
  const weekNo = useMemo(() => getWeekNumber(new Date()), []);
  const greeting = useMemo(() => getGreeting(me?.name || "Belintan"), [me?.name]);
  const [waterNowMs, setWaterNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!hydration?.enabled) return undefined;
    setWaterNowMs(Date.now());
    const iv = setInterval(() => setWaterNowMs(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [hydration?.enabled, hydration?.nextTriggerAt]);
  const waterIntake = hydration?.intakeByDate?.[todayStr()] || 0;
  const waterGoal = Math.max(500, hydration?.dailyGoalMl || 2500);
  const waterPct = Math.min(100, Math.round((waterIntake / waterGoal) * 100));
  const waterCup = hydration?.cupSizeMl || 250;
  const waterCountdown =
    hydration?.enabled && hydration?.nextTriggerAt
      ? formatCountdown(Math.max(0, hydration.nextTriggerAt - waterNowMs))
      : null;

  // Genuine weekly completion computed directly from habit logs
  const chartData = useMemo(() => {
    return weekDays.map((wd) => {
      const total = habits.length;
      const completed = total ? habits.filter((h) => h.logs?.[wd.dateStr]).length : 0;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      return { ...wd, completed, total, percent };
    });
  }, [weekDays, habits]);

  const weeklyCompleted = chartData.reduce((acc, d) => acc + d.completed, 0);
  const weeklyTarget = chartData.reduce((acc, d) => acc + d.total, 0);
  const weeklyPct = weeklyTarget ? Math.round((weeklyCompleted / weeklyTarget) * 100) : 0;
  const stepsPct = Math.min(100, Math.round((fitness.steps / fitness.stepsGoal) * 100));
  const dietGoal = APP_CONFIG.dietGoals.find((g) => g.id === nutrition?.goalId) || APP_CONFIG.dietGoals[1];
  const todayMacros = useMemo(() => calcDailyMacros(nutrition?.mealsByDate?.[todayStr()] || []), [nutrition]);
  const dashBmi = useMemo(() => calcBMI(healthcare?.heightCm || 174, healthcare?.weightKg || 72), [healthcare]);

  // Dual SVG Chart math
  const svgWidth = 660;
  const svgHeight = 220;
  const topPad = 34;
  const bottomPad = 34;
  const leftPad = 44;
  const rightPad = 24;
  const plotWidth = svgWidth - leftPad - rightPad;
  const plotHeight = svgHeight - topPad - bottomPad;

  const points = chartData.map((d, i) => ({
    ...d,
    x: leftPad + (i / 6) * plotWidth,
    y: topPad + plotHeight - (d.percent / 100) * plotHeight
  }));

  const curvePath = useMemo(() => {
    if (points.length < 2) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = Math.max(topPad - 4, Math.min(topPad + plotHeight + 2, p1.y + (p2.y - p0.y) / 6));
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = Math.max(topPad - 4, Math.min(topPad + plotHeight + 2, p2.y - (p3.y - p1.y) / 6));
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  }, [points]);

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Greeting Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 22,
          flexWrap: "wrap",
          gap: 14
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: "#ea580c",
              letterSpacing: 0.7,
              textTransform: "uppercase",
              marginBottom: 4
            }}
          >
            {APP_CONFIG.brand.name} · Week {weekNo}
          </div>
          <h1 style={{ fontSize: "clamp(24px, 3.5vw, 32px)", fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px", lineHeight: 1.1 }}>
            {greeting}
          </h1>
          <p style={{ fontSize: 13, color: "var(--txs)", marginTop: 6 }}>
            {doneToday}/{habits.length} habits checked today · {fitness.steps.toLocaleString()} steps · {fitness.calories} kcal burned
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => onOpenCoach?.("trainer")} className="ht-btn sm" style={{ borderColor: "rgba(6,182,212,0.45)", color: "#22d3ee" }}>
            <Icon name="mic" size={14} /> Voice Coach
          </button>
          <button onClick={() => setPage("fitness")} className="ht-btn sm">
            <Icon name="dumbbell" size={14} /> Start Workout
          </button>
          <button onClick={() => setPage("health")} className="ht-btn sm em">
            <Icon name="utensils" size={14} /> Diet &amp; Care
          </button>
          <button onClick={() => setPage("agent")} className="ht-btn sm vi">
            <Icon name="bot" size={14} /> Run AI Agent
          </button>
          <button onClick={() => setPage("habits")} className="ht-btn sm pr">
            <Icon name="plus" size={14} /> Add Habit
          </button>
        </div>
      </div>

      {/* Editorial Spotlight Carousel & Curated Collections (Fabcurate-inspired) */}
      <EditorialSpotlight onNavigate={(target) => (target === "water" ? onOpenCoach?.("water") : setPage(target))} />

      {/* Bento Grid: Dual Chart + Streak + Completed + Fitness + AI Agent */}
      <div className="fh-bento fc-stagger" style={{ marginBottom: 24 }}>
        {/* Wide: Weekly Progress Overview */}
        <div
          className="ht-card fh-bento-wide"
          style={{
            padding: "20px 22px 14px",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -50,
              right: -40,
              width: 220,
              height: 220,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(234, 88, 12, 0.14), transparent 70%)",
              pointerEvents: "none"
            }}
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.2px" }}>
                Weekly Progress Overview
              </div>
              <div style={{ fontSize: 11.5, color: "var(--txm)", marginTop: 2 }}>
                {weekRange} · Hover any day for breakdown
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 11, color: "var(--txs)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 9, height: 9, borderRadius: 2, background: "#10b981" }} />
                Bars
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 13, height: 3, borderRadius: 2, background: "#ea580c" }} />
                Trend
              </span>
            </div>
          </div>

          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: "100%", height: "auto", minWidth: 460, display: "block" }}>
              <defs>
                <linearGradient id="fhBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#047857" stopOpacity="0.24" />
                </linearGradient>
                <filter id="fhGlowOrange" x="-25%" y="-25%" width="150%" height="150%">
                  <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#ea580c" floodOpacity="0.72" />
                </filter>
              </defs>

              {[100, 80, 60, 40, 20, 0].map((val) => {
                const y = topPad + plotHeight - (val / 100) * plotHeight;
                return (
                  <g key={val}>
                    <text x={leftPad - 10} y={y + 3.5} textAnchor="end" fill="var(--txm)" fontSize="10" fontWeight="600">
                      {val}
                    </text>
                    <line
                      x1={leftPad}
                      y1={y}
                      x2={svgWidth - rightPad}
                      y2={y}
                      stroke="var(--bd)"
                      strokeDasharray={val === 0 ? "none" : "3,4"}
                    />
                  </g>
                );
              })}

              {points.map((pt, i) => {
                const barWidth = 30;
                const barHeight = Math.max(4, (pt.percent / 100) * plotHeight);
                const isHov = hoveredIdx === i;
                return (
                  <rect
                    key={`bar-${pt.dateStr}`}
                    x={pt.x - barWidth / 2}
                    y={topPad + plotHeight - barHeight}
                    width={barWidth}
                    height={barHeight}
                    rx="7"
                    fill="url(#fhBarGrad)"
                    opacity={hoveredIdx === null || isHov ? 1 : 0.45}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    style={{ transition: "all 0.25s ease", cursor: "pointer" }}
                  />
                );
              })}

              <path
                d={curvePath}
                fill="none"
                stroke="#ea580c"
                strokeWidth="3.2"
                strokeLinecap="round"
                filter="url(#fhGlowOrange)"
                className="fh-draw-line"
              />

              {points.map((pt, i) => {
                const isHov = hoveredIdx === i;
                return (
                  <g
                    key={`node-${pt.dateStr}`}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHov ? 7 : 5}
                      fill="#ea580c"
                      stroke="#ffffff"
                      strokeWidth="2"
                      filter="url(#fhGlowOrange)"
                    />
                    <g transform={`translate(${pt.x}, ${pt.y - 19})`}>
                      <rect
                        x="-19"
                        y="-9.5"
                        width="38"
                        height="19"
                        rx="6"
                        fill="var(--bgc)"
                        stroke={isHov ? "#10b981" : "#ea580c"}
                        strokeWidth="1.2"
                      />
                      <text x="0" y="3.5" textAnchor="middle" fill="var(--tx)" fontSize="9.5" fontWeight="800">
                        {isHov ? `${pt.completed}/${pt.total}` : `${pt.percent}%`}
                      </text>
                    </g>
                    <text
                      x={pt.x}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      fill={pt.isToday ? "#ea580c" : "var(--txm)"}
                      fontSize="11"
                      fontWeight={pt.isToday ? "800" : "600"}
                    >
                      {pt.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Tall Right Column Card: Quick Fitness + AI Agent */}
        <div
          className="ht-card fh-bento-tall"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
            background: "linear-gradient(160deg, rgba(139, 92, 246, 0.14) 0%, var(--bgc) 46%, rgba(234, 88, 12, 0.1) 100%)",
            borderColor: "rgba(139, 92, 246, 0.28)"
          }}
        >
          <div>
            <span className="ht-badge" style={{ background: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd" }}>
              AI Agent Studio
            </span>
            <div style={{ fontSize: 18, fontWeight: 800, color: "var(--tx)", marginTop: 10, letterSpacing: "-0.3px", lineHeight: 1.2 }}>
              Action-Taking AI Agent
            </div>
            <p style={{ fontSize: 12.5, color: "var(--txs)", marginTop: 6, lineHeight: 1.55 }}>
              Execute real actions on your habits &amp; workouts with structured tool calls and live traces.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 14 }}>
              {[
                "Analyze my streaks and progress",
                "Log 1000 steps",
                "Build me a 7-day fitness and habit plan"
              ].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => onQuickAgentPrompt(cmd)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: 11,
                    border: "1px solid var(--bd)",
                    background: "var(--bgr)",
                    color: "var(--tx)",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <span>{cmd}</span>
                  <Icon name="arrowRight" size={13} style={{ color: "#a78bfa", flexShrink: 0 }} />
                </button>
              ))}
            </div>
          </div>

          <button onClick={() => setPage("agent")} className="ht-btn vi fh-shimmer" style={{ width: "100%", justifyContent: "center" }}>
            <Icon name="bot" size={15} /> Open AI Agent Studio
          </button>
        </div>

        {/* Stat 1: Best Streak */}
        <div className="ht-card fh-card-lift" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "rgba(234, 88, 12, 0.16)",
                border: "1px solid rgba(234, 88, 12, 0.34)",
                color: "#ea580c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Icon name="flame" size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>
                Current Streak
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "var(--tx)", fontVariantNumeric: "tabular-nums" }}>
                {bestStreak} Days
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 28 }}>
            {points.map((pt, i) => (
              <div
                key={i}
                style={{
                  width: 4,
                  height: `${Math.max(20, pt.percent)}%`,
                  borderRadius: 2,
                  background: pt.isToday ? "#ea580c" : "rgba(234, 88, 12, 0.42)",
                  transition: "height 0.3s ease"
                }}
              />
            ))}
          </div>
        </div>

        {/* Stat 2: Habits Completed This Week */}
        <div className="ht-card fh-card-lift" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "rgba(16, 185, 129, 0.16)",
                border: "1px solid rgba(16, 185, 129, 0.34)",
                color: "#10b981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Icon name="check" size={20} strokeWidth={2.8} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--txm)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>
                Weekly Habits
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "var(--tx)", fontVariantNumeric: "tabular-nums" }}>
                {weeklyCompleted} / {weeklyTarget}
              </div>
            </div>
          </div>
          <div style={{ position: "relative", width: 42, height: 42 }}>
            <svg viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)" }}>
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--bd)" strokeWidth="3.8" />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#10b981"
                strokeWidth="3.8"
                strokeDasharray={`${weeklyPct}, 100`}
                strokeLinecap="round"
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#10b981" }}>
              {weeklyPct}%
            </div>
          </div>
        </div>
      </div>

      {/* Quick Fitness Banner */}
      <div
        className="ht-card fh-card-lift"
        style={{
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          background: "linear-gradient(120deg, rgba(234,88,12,0.12), var(--bgc) 60%, rgba(16,185,129,0.1))"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: "rgba(234,88,12,0.18)", color: "#ea580c", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="dumbbell" size={22} />
          </div>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>Today's Fitness Snapshot</div>
            <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 2 }}>
              <strong>{fitness.steps.toLocaleString()}</strong> steps ({stepsPct}%) · <strong>{fitness.calories}</strong> kcal · <strong>{fitness.trainingMins}</strong> min active · <strong>{fitness.currentBpm}</strong> BPM
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setPage("calendar")} className="ht-btn sm">
            <Icon name="calendar" size={14} /> 365 Matrix
          </button>
          <button onClick={() => setPage("fitness")} className="ht-btn sm pr">
            Open Fitness Studio <Icon name="arrowRight" size={13} />
          </button>
        </div>
      </div>

      {/* Diet Nutrition & Health Care Vitals Snapshot */}
      <div
        className="ht-card fh-card-lift"
        style={{
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          background: "linear-gradient(120deg, rgba(16,185,129,0.13), var(--bgc) 60%, rgba(56,189,248,0.1))",
          borderColor: "rgba(16,185,129,0.3)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: "rgba(16,185,129,0.18)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="stethoscope" size={22} />
          </div>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>Diet &amp; Health Care Snapshot</div>
            <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 2 }}>
              <strong>{todayMacros.calories}</strong> / {dietGoal.calories} kcal · <strong>{todayMacros.protein}g</strong> protein · BMI <strong>{dashBmi.bmi}</strong> ({dashBmi.category}) · BP <strong>{healthcare?.latestVitals?.bpSys || 118}/{healthcare?.latestVitals?.bpDia || 76}</strong>
            </div>
          </div>
        </div>
        <button onClick={() => setPage("health")} className="ht-btn sm em">
          Open Diet &amp; Care <Icon name="arrowRight" size={13} />
        </button>
      </div>

      {/* Bad Habit Risk Calculator & Dual AI Chat Quick Card */}
      <div
        className="ht-card fh-card-lift"
        style={{
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
          background: "linear-gradient(120deg, rgba(239,68,68,0.12), var(--bgc) 55%, rgba(139,92,246,0.14))",
          borderColor: "rgba(239,68,68,0.28)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: "rgba(239,68,68,0.16)", color: "#f87171", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="shield" size={22} />
          </div>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>Bad Habit Calculator &amp; Personal / Public AI Chat</div>
            <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 2 }}>
              4-tier meter (<strong style={{ color: "#10b981" }}>Good</strong> · <strong style={{ color: "#38bdf8" }}>Not Bad</strong> · <strong style={{ color: "#f59e0b" }}>Medium</strong> · <strong style={{ color: "#ef4444" }}>Danger</strong>) with album transition bars &amp; motion tilt.
            </div>
          </div>
        </div>
        <button onClick={() => setPage("badhabits")} className="ht-btn sm vi">
          Open Risk Lab <Icon name="arrowRight" size={13} />
        </button>
      </div>

      {/* Ocean-Blue Coach Quick Launch Strip (Voice Trainer, Quiz, Speedometer Breath Gauge, Alarms) */}
      <div
        className="fh-ocean-card"
        style={{
          borderRadius: 18,
          padding: "16px 18px",
          marginBottom: 24,
          color: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12
        }}
      >
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 0.7, textTransform: "uppercase", opacity: 0.9 }}>
            Coach &amp; Wellness Studio
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 800, marginTop: 2 }}>
            Voice Gym Trainer · Quiz · Stress Speedometer · Alarm Reminders
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { id: "water", label: "Water Reminder", icon: "droplet" },
            { id: "quiz", label: "Quiz", icon: "sparkles" },
            { id: "analyzer", label: "Breath Gauge", icon: "wind" },
            { id: "reminders", label: "Set Alarm", icon: "bell" }
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => onOpenCoach?.(btn.id)}
              style={{
                padding: "7px 13px",
                borderRadius: 999,
                border: "none",
                background: btn.id === "water" ? "#fff" : "rgba(255,255,255,0.2)",
                color: btn.id === "water" ? "#0284c7" : "#fff",
                fontSize: 12,
                fontWeight: 800,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5
              }}
            >
              <Icon name={btn.icon} size={13} /> {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Water Drinking Reminder Snapshot */}
      {hydration && (
        <div
          className="ht-card fh-card-lift"
          style={{
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 14,
            borderColor: hydration.enabled ? "rgba(6, 182, 212, 0.48)" : "var(--bd)",
            background: "linear-gradient(120deg, rgba(6,182,212,0.12), var(--bgc) 65%)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 13, flex: "1 1 260px", minWidth: 0 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 13,
                background: "rgba(6, 182, 212, 0.18)",
                border: "1px solid rgba(6, 182, 212, 0.35)",
                color: "#22d3ee",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}
            >
              <Icon name="droplet" size={20} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>
                  Water Drinking Reminder
                </span>
                <span
                  className="ht-badge"
                  style={{
                    background: hydration.enabled ? "rgba(16,185,129,0.2)" : "var(--bgr)",
                    color: hydration.enabled ? "#10b981" : "var(--txm)"
                  }}
                >
                  {hydration.enabled ? `Every ${hydration.intervalMinutes}m` : "Paused"}
                </span>
              </div>
              <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                <strong>{waterIntake.toLocaleString()}</strong> / {waterGoal.toLocaleString()} ml ({waterPct}%)
                {waterCountdown ? ` · Next alert in ${waterCountdown}` : " · Enable interval alerts & local notifications"}
              </div>
              <div
                style={{
                  width: "100%",
                  maxWidth: 320,
                  height: 5,
                  borderRadius: 999,
                  background: "var(--bgr)",
                  overflow: "hidden",
                  marginTop: 7
                }}
              >
                <div
                  style={{
                    width: `${waterPct}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #0284c7, #22d3ee)",
                    transition: "width 0.4s ease"
                  }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => onLogWater?.(waterCup, "quick")}
              className="ht-btn sm"
              style={{ borderColor: "rgba(6,182,212,0.45)", color: "#22d3ee" }}
            >
              <Icon name="plus" size={13} /> {waterCup} ml
            </button>
            <button
              type="button"
              onClick={onToggleHydration}
              className="ht-btn sm"
            >
              <Icon name={hydration.enabled ? "stop" : "play"} size={12} />
              {hydration.enabled ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => onOpenCoach?.("water")}
              className="ht-btn sm"
              style={{ background: "linear-gradient(135deg, #0284c7, #06b6d4)", color: "#fff", borderColor: "transparent" }}
            >
              Settings <Icon name="arrowRight" size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Compact Employee ID & Animated Social Profile Preview Slider */}
      <div style={{ marginBottom: 24 }}>
        <PortfolioProfileCard
          me={me}
          bestStreak={bestStreak}
          totalDays={totalDays}
          compact
          onOpenFull={() => setPage("settings")}
        />
      </div>

      {/* Interactive 7-Day Habits Grid */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "var(--tx)" }}>Today's Focus Habits</div>
          <p style={{ fontSize: 11.5, color: "var(--txm)" }}>{totalDays} cumulative habit logs · Click any day to toggle</p>
        </div>
        <button onClick={() => setPage("progress")} className="ht-btn sm">
          <Icon name="chart" size={13} /> Full Analytics
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {habits.map((hab, idx) => {
          const streak = calcStreak(hab.logs);
          const weekDone = weekDays.filter((wd) => hab.logs?.[wd.dateStr]).length;
          const habitPct = Math.round((weekDone / 7) * 100);
          return (
            <div key={hab.id} className="ht-card fh-card-lift" style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{hab.icon || "🎯"}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "var(--tx)" }}>
                    {idx + 1}. {hab.name}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                  {hab.duration && (
                    <span className="ht-badge" style={{ background: "var(--bgr)", color: "var(--txs)", textTransform: "none", fontWeight: 600 }}>
                      {hab.duration}
                    </span>
                  )}
                  <span className="ht-badge" style={{ background: "var(--bgr)", color: "var(--txs)", textTransform: "none", fontWeight: 600 }}>
                    {hab.freq || "Daily"}
                  </span>
                  <span className="ht-badge" style={{ background: "rgba(234,88,12,0.14)", color: "#ea580c", textTransform: "none" }}>
                    🔥 {streak}d streak
                  </span>
                  <span className="ht-badge" style={{ background: "rgba(16,185,129,0.14)", color: "#10b981" }}>
                    {habitPct}% wk
                  </span>
                  <button
                    onClick={() => onOpenCalendar(hab)}
                    className="ht-btn sm"
                    style={{ padding: "3px 9px", fontSize: 10.5 }}
                  >
                    365
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6, paddingTop: 10, borderTop: "1px solid var(--bd)" }}>
                {weekDays.map((wd) => {
                  const isDone = !!hab.logs?.[wd.dateStr];
                  return (
                    <button
                      key={wd.dateStr}
                      onClick={() => logHabit(hab.id, wd.dateStr)}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        padding: "7px 2px",
                        borderRadius: 10,
                        background: isDone
                          ? "linear-gradient(180deg, rgba(16,185,129,0.22), rgba(16,185,129,0.08))"
                          : "var(--bgr)",
                        border: isDone
                          ? "1px solid #10b981"
                          : wd.isToday
                          ? "1.5px solid #ea580c"
                          : "1px solid var(--bd)",
                        cursor: "pointer",
                        transition: "all 0.16s ease"
                      }}
                    >
                      <span style={{ fontSize: 9.5, fontWeight: wd.isToday ? 800 : 600, color: wd.isToday ? "#ea580c" : "var(--txm)" }}>
                        {wd.name}
                      </span>
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          background: isDone ? "#10b981" : "transparent",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 800
                        }}
                      >
                        {isDone ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
