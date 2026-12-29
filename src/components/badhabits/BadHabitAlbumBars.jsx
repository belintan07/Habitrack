import React, { useState, useEffect, useRef } from "react";
import { RISK_TIERS } from "../../utils/badHabitUtils";
import Icon from "../common/Icon";

export default function BadHabitAlbumBars({
  summary,
  currency = "₹",
  onSelectHabit,
  selectedId,
  onAdjustReduction,
  onCleanDay,
  onRelapse
}) {
  const items = summary.items || [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [gyroActive, setGyroActive] = useState(false);
  const stageRef = useRef(null);

  useEffect(() => {
    if (activeIdx >= items.length) setActiveIdx(0);
  }, [items.length, activeIdx]);

  // Auto-advance album carousel smoothly
  useEffect(() => {
    if (paused || items.length < 2) return;
    const iv = setInterval(() => {
      setActiveIdx((i) => (i + 1) % items.length);
    }, 4600);
    return () => clearInterval(iv);
  }, [paused, items.length]);

  // Sync active album card selection
  useEffect(() => {
    if (!selectedId) return;
    const idx = items.findIndex((x) => x.id === selectedId);
    if (idx >= 0) setActiveIdx(idx);
  }, [selectedId]);

  // Optional DeviceOrientation motion-tracking on supported mobile devices
  useEffect(() => {
    if (!gyroActive || typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
    const onOrient = (e) => {
      const rx = Math.max(-10, Math.min(10, ((e.beta || 0) - 45) * 0.2));
      const ry = Math.max(-12, Math.min(12, (e.gamma || 0) * 0.35));
      setTilt({ rx: -rx, ry });
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [gyroActive]);

  const handlePointerMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-y * 12).toFixed(2)), ry: Number((x * 16).toFixed(2)) });
  };

  const toggleGyro = async () => {
    if (gyroActive) {
      setGyroActive(false);
      setTilt({ rx: 0, ry: 0 });
      return;
    }
    try {
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== "granted") return;
      }
      setGyroActive(true);
    } catch {
      setGyroActive(false);
    }
  };

  const activeItem = items[activeIdx] || null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Overall Risk Album Banner with Animated 4-Tier Spectrum Div Bar */}
      <div
        className="ht-card"
        style={{
          padding: "20px 22px",
          background: `radial-gradient(circle at 85% 20%, ${summary.tier.color}28, transparent 48%), var(--bgc)`,
          borderColor: `${summary.tier.color}44`
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: summary.tier.color, textTransform: "uppercase", letterSpacing: 0.8 }}>
              Overall Life Risk Meter · Live Motion Bars
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4, flexWrap: "wrap" }}>
              <span style={{ fontSize: 32, fontWeight: 800, color: "var(--tx)", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                {summary.overallScore}<span style={{ fontSize: 15, color: "var(--txm)", fontWeight: 700 }}>/100</span>
              </span>
              <span
                className="ht-badge"
                style={{
                  background: `${summary.tier.color}24`,
                  color: summary.tier.color,
                  border: `1px solid ${summary.tier.color}66`,
                  fontSize: 11,
                  padding: "4px 11px"
                }}
              >
                {summary.tier.label}
              </span>
            </div>
            <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 6 }}>{summary.tier.cue}</div>
          </div>

          {/* Animated Spectrum Equalizer Pulse */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 34 }}>
            {[16, 26, 20, 32, 24, 18, 28, 14].map((h, i) => (
              <span
                key={i}
                className="bh-eq-bar"
                style={{
                  height: Math.max(8, Math.round((h * (summary.overallScore + 25)) / 120)),
                  background: summary.tier.gradient,
                  animationDelay: `${i * 0.14}s`
                }}
              />
            ))}
          </div>
        </div>

        {/* Measurable 4-Zone Spectrum Div Bar (Good | Not Bad | Medium | Danger) */}
        <div className="bh-bar-track" style={{ height: 15, marginBottom: 8 }}>
          <div
            className="bh-bar-fill"
            style={{
              width: `${Math.max(4, summary.overallScore)}%`,
              background: summary.tier.gradient,
              boxShadow: `0 0 18px ${summary.tier.color}88`
            }}
          />
          {[25, 50, 75].map((mark) => (
            <span
              key={mark}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${mark}%`,
                width: 1.5,
                background: "rgba(255,255,255,0.28)",
                zIndex: 2
              }}
            />
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }}>
          {RISK_TIERS.map((tier) => {
            const count = summary.tierCounts[tier.label] || 0;
            const active = summary.tier.label === tier.label;
            return (
              <div
                key={tier.id}
                style={{
                  padding: "7px 9px",
                  borderRadius: 10,
                  background: active ? `${tier.color}1e` : "var(--bgr)",
                  border: active ? `1px solid ${tier.color}66` : "1px solid var(--bd)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 4
                }}
              >
                <span style={{ fontSize: 10.5, fontWeight: 800, color: tier.color }}>{tier.label}</span>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--txm)", fontVariantNumeric: "tabular-nums" }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3D ALBUM COVER-FLOW TRANSITION DECK WITH MOTION TRACKING */}
      {items.length > 0 && (
        <div
          className="ht-card"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => {
            setPaused(false);
            setTilt({ rx: 0, ry: 0 });
          }}
          style={{ padding: "18px 18px 20px", overflow: "hidden" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: "#38bdf8", textTransform: "uppercase", letterSpacing: 0.7 }}>
                Album Transition Deck · Motion Tracking {paused ? "· Paused" : "· Auto"}
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>
                Move cursor or enable Gyro Tilt to inspect each habit album card
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button onClick={toggleGyro} className="ht-btn sm" style={{ fontSize: 11, borderColor: gyroActive ? "#10b981" : undefined, color: gyroActive ? "#10b981" : undefined }}>
                {gyroActive ? "Gyro On" : "Gyro Tilt"}
              </button>
              <button
                onClick={() => setActiveIdx((i) => (i - 1 + items.length) % items.length)}
                className="ht-btn sm"
                style={{ padding: "5px 8px" }}
                aria-label="Previous album card"
              >
                <Icon name="chevronLeft" size={14} />
              </button>
              <button
                onClick={() => setActiveIdx((i) => (i + 1) % items.length)}
                className="ht-btn sm"
                style={{ padding: "5px 8px" }}
                aria-label="Next album card"
              >
                <Icon name="chevronRight" size={14} />
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            className="bh-album-stage"
            onMouseMove={handlePointerMove}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setActiveIdx((i) => (i - 1 + items.length) % items.length);
              if (e.key === "ArrowRight") setActiveIdx((i) => (i + 1) % items.length);
            }}
            aria-label="Bad habit album transition carousel"
          >
            {items.map((item, idx) => {
              const rawOffset = idx - activeIdx;
              // Wrap circularly for sleek left/right peeking cards
              const half = Math.floor(items.length / 2);
              let offset = rawOffset;
              if (rawOffset > half) offset = rawOffset - items.length;
              if (rawOffset < -half) offset = rawOffset + items.length;
              const abs = Math.abs(offset);
              const isActive = offset === 0;
              if (abs > 2) return null;

              const tx = offset * 175;
              const tz = -abs * 115;
              const ryBase = offset * -26;
              const scale = isActive ? 1 : abs === 1 ? 0.84 : 0.7;
              const rx = isActive ? tilt.rx : 0;
              const ry = isActive ? tilt.ry : ryBase;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setActiveIdx(idx);
                    onSelectHabit?.(item.id);
                  }}
                  className="bh-album-card"
                  style={{
                    transform: `translate3d(${tx}px, 0, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`,
                    opacity: isActive ? 1 : abs === 1 ? 0.62 : 0.28,
                    zIndex: 10 - abs,
                    filter: isActive ? "none" : "blur(0.6px)",
                    borderColor: isActive ? `${item.impact.tier.color}88` : "var(--bd)",
                    background: `radial-gradient(circle at 86% 18%, ${item.impact.tier.color}2e, transparent 54%), var(--bgc)`,
                    boxShadow: isActive ? `0 24px 60px rgba(0,0,0,0.5), 0 0 28px ${item.impact.tier.color}30` : "0 12px 24px rgba(0,0,0,0.3)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          background: `${item.impact.tier.color}22`,
                          border: `1px solid ${item.impact.tier.color}55`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 22
                        }}
                      >
                        {item.icon || "⚠️"}
                      </span>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: "var(--tx)" }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: "var(--txm)" }}>{item.category} · {item.cleanDays || 0}d clean</div>
                      </div>
                    </div>
                    <span
                      className="ht-badge"
                      style={{ background: `${item.impact.tier.color}24`, color: item.impact.tier.color }}
                    >
                      {item.impact.tier.label}
                    </span>
                  </div>

                  {/* Animated Risk Div Bar inside Album Card */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 5 }}>
                      <span style={{ color: "var(--txs)", fontWeight: 600 }}>Risk Intensity</span>
                      <span style={{ color: item.impact.tier.color, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                        {item.impact.riskScore}%
                      </span>
                    </div>
                    <div className="bh-bar-track">
                      <div className="bh-bar-fill" style={{ width: `${Math.max(5, item.impact.riskScore)}%`, background: item.impact.tier.gradient }} />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, fontSize: 11 }}>
                    <div style={{ padding: "6px 8px", borderRadius: 10, background: "var(--bgr)", textAlign: "center" }}>
                      <div style={{ fontWeight: 800, color: "var(--tx)" }}>{currency}{item.impact.yearlyCost.toLocaleString()}</div>
                      <div style={{ fontSize: 9.5, color: "var(--txm)" }}>/ year</div>
                    </div>
                    <div style={{ padding: "6px 8px", borderRadius: 10, background: "var(--bgr)", textAlign: "center" }}>
                      <div style={{ fontWeight: 800, color: "var(--tx)" }}>{item.impact.yearlyDaysLost}d</div>
                      <div style={{ fontSize: 9.5, color: "var(--txm)" }}>lost/yr</div>
                    </div>
                    <div style={{ padding: "6px 8px", borderRadius: 10, background: "var(--bgr)", textAlign: "center" }}>
                      <div style={{ fontWeight: 800, color: "#10b981" }}>-{item.reductionPct || 0}%</div>
                      <div style={{ fontSize: 9.5, color: "var(--txm)" }}>target</div>
                    </div>
                  </div>

                  {isActive && (
                    <div style={{ display: "flex", gap: 6, justifyContent: "space-between" }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); onCleanDay?.(item.id); }}
                        className="ht-btn sm em"
                        style={{ flex: 1, justifyContent: "center", padding: "5px 8px", fontSize: 11 }}
                      >
                        + Clean Day
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onAdjustReduction?.(item.id, Math.min(100, (item.reductionPct || 0) + 25)); }}
                        className="ht-btn sm"
                        style={{ padding: "5px 9px", fontSize: 11 }}
                      >
                        Cut -25%
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onRelapse?.(item.id); }}
                        className="ht-btn sm"
                        style={{ padding: "5px 9px", fontSize: 11, color: "#f87171", borderColor: "rgba(239,68,68,0.4)" }}
                      >
                        Slip
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Album Dot Track */}
          <div style={{ display: "flex", justifyContent: "center", gap: 7, marginTop: 4 }}>
            {items.map((item, i) => (
              <button
                key={`dot-${item.id}`}
                onClick={() => {
                  setActiveIdx(i);
                  onSelectHabit?.(item.id);
                }}
                aria-label={`View ${item.name} album card`}
                style={{
                  height: 6,
                  width: i === activeIdx ? 28 : 9,
                  borderRadius: 999,
                  border: "none",
                  background: i === activeIdx ? item.impact.tier.color : "var(--bgh)",
                  cursor: "pointer",
                  transition: "all 0.28s ease"
                }}
              />
            ))}
          </div>

          {activeItem?.replacement && (
            <div style={{ marginTop: 12, padding: "9px 12px", borderRadius: 11, background: "var(--bgr)", border: "1px solid var(--bd)", fontSize: 12, color: "var(--txs)", textAlign: "center" }}>
              <strong style={{ color: "#10b981" }}>Healthy Swap for {activeItem.name}: </strong>
              {activeItem.replacement}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
