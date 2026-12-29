import React, { useState, useEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { playTone } from "../../utils/wellnessUtils";
import Icon from "../common/Icon";

function SpeedometerGauge({ value = 42, label = "Stress Score", sub = "", idPrefix = "g", size = 230, invert = false }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const r = 82;
  const cx = 115;
  const cy = 112;
  // Angle maps 0 -> -180deg (left), 100 -> 0deg (right) along top semicircle
  const theta = Math.PI * (1 - clamped / 100);
  const needleLen = 68;
  const nx = cx + Math.cos(theta) * needleLen;
  const ny = cy - Math.sin(theta) * needleLen;
  // Triangle needle base points perpendicular to needle
  const perp = theta + Math.PI / 2;
  const bx1 = cx + Math.cos(perp) * 10;
  const by1 = cy - Math.sin(perp) * 10;
  const bx2 = cx - Math.cos(perp) * 10;
  const by2 = cy + Math.sin(perp) * 10;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg viewBox="0 0 230 140" style={{ width: "100%", maxWidth: size, height: "auto", overflow: "visible" }}>
        <defs>
          <linearGradient id={`${idPrefix}-arc`} x1="0%" y1="50%" x2="100%" y2="50%">
            {invert ? (
              <>
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="48%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#10b981" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="35%" stopColor="#6366f1" />
                <stop offset="70%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#ef4444" />
              </>
            )}
          </linearGradient>
        </defs>

        {/* Soft tinted sector wedge */}
        <path
          d={`M ${cx - 82} ${cy} A 82 82 0 0 1 ${cx + 82} ${cy} L ${cx} ${cy} Z`}
          fill="rgba(255,255,255,0.08)"
        />
        {/* Base track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Full gradient arc matching image 2 */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={`url(#${idPrefix}-arc)`}
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Animated Needle */}
        <g style={{ transition: "all 0.9s cubic-bezier(0.22, 1, 0.36, 1)" }}>
          <polygon
            points={`${bx1.toFixed(1)},${by1.toFixed(1)} ${bx2.toFixed(1)},${by2.toFixed(1)} ${nx.toFixed(1)},${ny.toFixed(1)}`}
            fill="#0c4a6e"
            opacity="0.92"
          />
        </g>
        {/* Crisp white center dial like image 2 */}
        <circle cx={cx} cy={cy} r="44" fill="#ffffff" style={{ filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.22))" }} />
        <text
          x={cx}
          y={cy + 8}
          textAnchor="middle"
          fill="#0f4c75"
          fontSize="26"
          fontWeight="800"
          fontFamily="'Geist', sans-serif"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {clamped}%
        </text>
      </svg>
      <div style={{ fontSize: 13.5, fontWeight: 800, color: "#fff", marginTop: -2 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

export default function BreathAnalyzer({
  scores,
  justCompletedQuiz = false,
  onClearJustCompleted,
  onStartReminder,
  onAddRecommendedHabit,
  onRetakeQuiz,
  voiceEnabled = true,
  speak
}) {
  const [analyzing, setAnalyzing] = useState(justCompletedQuiz);
  const [stepDone, setStepDone] = useState(justCompletedQuiz ? 0 : 4);
  const [displayStress, setDisplayStress] = useState(justCompletedQuiz ? 12 : scores.stress);

  // Breath Checker Pacer
  const protocols = APP_CONFIG.wellness.breathProtocols;
  const [protoId, setProtoId] = useState(protocols[0].id);
  const activeProto = protocols.find((p) => p.id === protoId) || protocols[0];
  const [breathing, setBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secsLeft, setSecsLeft] = useState(activeProto.phases[0].secs);
  const [cycles, setCycles] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const timerRef = useRef(null);

  const checklist = [
    "Reviewing quiz answers",
    "Measuring stress & recovery load",
    "Syncing daily habits & step telemetry",
    "Building personalized breathing cadence"
  ];

  // Animated analyzer run when user finishes quiz or clicks Re-analyze
  useEffect(() => {
    if (!analyzing) return;
    setStepDone(0);
    setDisplayStress(12);
    if (voiceEnabled && speak) {
      speak("Take a slow deep breath while we process your stress score.");
    }
    const timers = [
      setTimeout(() => { setStepDone(1); setDisplayStress(Math.round(scores.stress * 0.45)); }, 650),
      setTimeout(() => { setStepDone(2); setDisplayStress(Math.round(scores.stress * 0.8)); }, 1350),
      setTimeout(() => { setStepDone(3); setDisplayStress(scores.stress); }, 2050),
      setTimeout(() => {
        setStepDone(4);
        setAnalyzing(false);
        if (onClearJustCompleted) onClearJustCompleted();
      }, 2700)
    ];
    return () => timers.forEach(clearTimeout);
  }, [analyzing, scores.stress]);

  // Reset pacer when switching breathing protocol
  useEffect(() => {
    setBreathing(false);
    setPhaseIdx(0);
    setSecsLeft(activeProto.phases[0].secs);
    setCycles(0);
  }, [protoId]);

  // Guided Breath Timer
  useEffect(() => {
    if (!breathing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const currentPhase = activeProto.phases[phaseIdx];
    if (soundOn) {
      playTone(currentPhase.key === "inhale" ? "inhale" : currentPhase.key === "exhale" ? "exhale" : "cue");
    }
    if (voiceEnabled && speak) {
      speak(currentPhase.label);
    }

    timerRef.current = setInterval(() => {
      setSecsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((pIdx) => {
          const next = (pIdx + 1) % activeProto.phases.length;
          if (next === 0) setCycles((c) => c + 1);
          setSecsLeft(activeProto.phases[next].secs);
          return next;
        });
        return currentPhase.secs;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [breathing, phaseIdx, protoId]);

  const currentPhase = activeProto.phases[phaseIdx];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Hero Ocean-Blue Speedometer Analyzer Card (inspired by Image 2) */}
      <div
        className="fh-ocean-card"
        style={{
          borderRadius: 24,
          padding: "28px 24px 26px",
          color: "#fff",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
          <span
            className="ht-badge"
            style={{ background: "rgba(255,255,255,0.18)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
          >
            {analyzing ? "Processing Score" : scores.tier.label}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => setAnalyzing(true)}
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.18)",
                border: "1px solid rgba(255,255,255,0.35)",
                color: "#fff",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Re-analyze
            </button>
            <button
              onClick={onRetakeQuiz}
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                background: "#ffffff",
                border: "none",
                color: "#0284c7",
                fontSize: 11.5,
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              Retake Quiz
            </button>
          </div>
        </div>

        {/* Main Center Speedometer */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: 6 }}>
          <SpeedometerGauge
            value={displayStress}
            label={analyzing ? "Analyzing..." : "Stress Score"}
            sub={scores.tier.label}
            idPrefix="main-stress"
            size={260}
          />
          <div style={{ fontSize: "clamp(20px, 3.2vw, 26px)", fontWeight: 800, marginTop: 14, maxWidth: 460, lineHeight: 1.25 }}>
            {analyzing
              ? "Take a breath while we process your stress score"
              : `Your stress score is ${scores.stress}% — ${scores.tier.label}`}
          </div>
          <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.86)", marginTop: 8, maxWidth: 520, lineHeight: 1.55 }}>
            {scores.tier.advice}
          </p>

          {/* Animated Checklist (Image 2 style) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 18, width: "100%", maxWidth: 340, textAlign: "left" }}>
            {checklist.map((item, idx) => {
              const done = stepDone > idx;
              return (
                <div key={item} style={{ display: "flex", alignItems: "center", gap: 10, opacity: done ? 1 : 0.45, transition: "opacity 0.35s ease" }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      background: done ? "#ffffff" : "rgba(255,255,255,0.22)",
                      color: "#0284c7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transition: "all 0.3s ease"
                    }}
                  >
                    {done ? <Icon name="check" size={13} strokeWidth={3} /> : null}
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: "#fff" }}>{item}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Secondary Speedometer Pair: Recovery Readiness + Focus Balance */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
            marginTop: 24,
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,0.22)"
          }}
        >
          <SpeedometerGauge
            value={scores.recovery}
            label="Recovery Readiness"
            sub="Sleep + steps adjusted"
            idPrefix="rec"
            size={185}
            invert
          />
          <SpeedometerGauge
            value={scores.focus}
            label="Focus Balance"
            sub="Mental clarity index"
            idPrefix="foc"
            size={185}
            invert
          />
        </div>

        {/* Recommended Next Actions */}
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 22 }}>
          <button
            onClick={() => onStartReminder(scores.recommendedHabit)}
            style={{
              padding: "12px 22px",
              borderRadius: 999,
              border: "none",
              background: "#ffffff",
              color: "#0284c7",
              fontSize: 13,
              fontWeight: 800,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7
            }}
          >
            <Icon name="bell" size={15} /> SET REMINDER FOR {scores.recommendedHabit.activity.toUpperCase()}
          </button>
          <button
            onClick={() => onAddRecommendedHabit(scores.recommendedHabit)}
            style={{
              padding: "12px 20px",
              borderRadius: 999,
              border: "1.5px solid rgba(255,255,255,0.55)",
              background: "rgba(255,255,255,0.14)",
              color: "#fff",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7
            }}
          >
            <Icon name="plus" size={15} /> Add {scores.recommendedHabit.name}
          </button>
        </div>
      </div>

      {/* Interactive Guided Breath Checker Orb */}
      <div className="ht-card" style={{ padding: "22px 22px 26px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#06b6d4", textTransform: "uppercase", letterSpacing: 0.7 }}>
              Live Breath Checker &amp; Pacer
            </div>
            <h3 style={{ fontSize: 19, fontWeight: 800, color: "var(--tx)", marginTop: 2 }}>
              Guided Breathing Studio
            </h3>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setSoundOn((v) => !v)} className="ht-btn sm">
              <Icon name={soundOn ? "volume" : "volumeOff"} size={14} />
              {soundOn ? "Chime On" : "Muted"}
            </button>
            <span className="ht-badge" style={{ background: "rgba(16,185,129,0.16)", color: "#10b981" }}>
              {cycles} cycle{cycles === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* Protocol Tabs */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
          {protocols.map((p) => {
            const active = p.id === protoId;
            return (
              <button
                key={p.id}
                onClick={() => setProtoId(p.id)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 12,
                  border: active ? "1.5px solid #06b6d4" : "1px solid var(--bd)",
                  background: active ? "rgba(6,182,212,0.14)" : "var(--bgr)",
                  color: "var(--tx)",
                  cursor: "pointer",
                  textAlign: "left"
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 700, color: active ? "#22d3ee" : "var(--tx)" }}>{p.name}</div>
                <div style={{ fontSize: 10.5, color: "var(--txm)" }}>{p.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Breathing Expanding Orb */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "18px 0 12px" }}>
          <div
            style={{
              width: 196,
              height: 196,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `radial-gradient(circle, ${currentPhase.color}38, transparent 70%)`,
              position: "relative"
            }}
          >
            <div
              style={{
                width: 132,
                height: 132,
                borderRadius: "50%",
                background: `radial-gradient(circle at 30% 30%, ${currentPhase.color}, #0284c7)`,
                boxShadow: breathing ? `0 0 42px ${currentPhase.color}88` : "0 10px 28px rgba(0,0,0,0.3)",
                transform: `scale(${breathing ? currentPhase.scale : 1})`,
                transition: `transform ${breathing ? currentPhase.secs : 0.6}s cubic-bezier(0.37, 0, 0.63, 1), background 0.6s ease`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff"
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.4 }}>
                {breathing ? currentPhase.label : "Ready"}
              </span>
              <span style={{ fontSize: 28, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                {breathing ? `${secsLeft}s` : `${activeProto.phases[0].secs}s`}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button
              onClick={() => {
                if (breathing) {
                  setBreathing(false);
                } else {
                  setPhaseIdx(0);
                  setSecsLeft(activeProto.phases[0].secs);
                  setBreathing(true);
                }
              }}
              className={breathing ? "ht-btn" : "ht-btn pr"}
              style={{ minWidth: 160, justifyContent: "center" }}
            >
              <Icon name={breathing ? "stop" : "wind"} size={15} />
              {breathing ? "Stop Breathing" : "Start Breath Check"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
