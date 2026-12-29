import React, { useState, useMemo } from "react";
import { calcPortfolioRiskSummary } from "../../utils/badHabitUtils";
import { todayStr } from "../../utils/dateUtils";
import BadHabitAlbumBars from "../badhabits/BadHabitAlbumBars";
import AdvancedHabitChat from "../badhabits/AdvancedHabitChat";
import Icon from "../common/Icon";

export default function BadHabitsPage({
  me,
  badHabits,
  habits,
  nutrition,
  healthcare,
  fitness,
  personalMsgs,
  publicMsgs,
  onUpdateBadHabit,
  onAddBadHabit,
  onDeleteBadHabit,
  onSendPersonalMsg,
  onSendPublicMsg,
  onClearPersonalChat,
  onExecuteChatAction,
  notify
}) {
  const [currency, setCurrency] = useState("₹");
  const [selectedId, setSelectedId] = useState(badHabits[0]?.id || null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    icon: "⚠️",
    category: "Daily Habit",
    timesPerWeek: 5,
    minsEach: 20,
    costEach: 80,
    severity: 7,
    replacement: ""
  });

  const today = todayStr();
  const doneToday = habits.filter((h) => h.logs?.[today]).length;
  const goodPct = habits.length ? Math.round((doneToday / habits.length) * 100) : 0;

  const summary = useMemo(
    () => calcPortfolioRiskSummary(badHabits, goodPct),
    [badHabits, goodPct]
  );

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAddBadHabit({
      name: form.name.trim(),
      icon: form.icon || "⚠️",
      category: form.category.trim() || "Daily Habit",
      timesPerWeek: Number(form.timesPerWeek) || 1,
      minsEach: Number(form.minsEach) || 10,
      costEach: Number(form.costEach) || 0,
      severity: Number(form.severity) || 5,
      reductionPct: 0,
      cleanDays: 0,
      replacement: form.replacement.trim() || "10-min walk + glass of water"
    });
    setForm({ name: "", icon: "⚠️", category: "Daily Habit", timesPerWeek: 5, minsEach: 20, costEach: 80, severity: 7, replacement: "" });
    setShowAdd(false);
  };

  return (
    <div style={{ padding: "20px 24px 40px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Header (zero h2) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 18
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#ef4444", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            Risk Lab · Calculator · Album Motion Bars · Dual AI Chat
          </div>
          <h1 style={{ fontSize: "clamp(24px, 3.6vw, 32px)", fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px", lineHeight: 1.1 }}>
            Bad Habit Calculator &amp; AI Chat
          </h1>
          <p style={{ fontSize: 12.5, color: "var(--txs)", marginTop: 5 }}>
            Measure risk across <strong style={{ color: "#10b981" }}>Good</strong>, <strong style={{ color: "#38bdf8" }}>Not Bad</strong>, <strong style={{ color: "#f59e0b" }}>Medium</strong>, and <strong style={{ color: "#ef4444" }}>Danger</strong> tiers with live motion-tracked bars.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "inline-flex", background: "var(--bgr)", padding: 3, borderRadius: 999, border: "1px solid var(--bd)" }}>
            {["₹", "$"].map((sym) => (
              <button
                key={sym}
                onClick={() => setCurrency(sym)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  border: "none",
                  background: currency === sym ? "#ea580c" : "transparent",
                  color: currency === sym ? "#fff" : "var(--txs)",
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                {sym}
              </button>
            ))}
          </div>
          <button onClick={() => setShowAdd((v) => !v)} className="ht-btn sm pr">
            <Icon name="plus" size={14} /> Add Bad Habit
          </button>
        </div>
      </div>

      {/* Add Custom Bad Habit Form */}
      {showAdd && (
        <div className="ht-card ht-in" style={{ marginBottom: 16, borderColor: "rgba(239,68,68,0.45)" }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)", marginBottom: 10 }}>
            Add Habit to Risk Calculator
          </div>
          <form onSubmit={handleAddSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
            <input className="ht-inp" placeholder="Habit name (e.g. Fast Food)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="ht-inp" placeholder="Category (e.g. Diet)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input className="ht-inp" type="number" min="1" max="30" placeholder="Times / week" value={form.timesPerWeek} onChange={(e) => setForm({ ...form, timesPerWeek: e.target.value })} />
            <input className="ht-inp" type="number" min="0" max="480" placeholder="Mins each" value={form.minsEach} onChange={(e) => setForm({ ...form, minsEach: e.target.value })} />
            <input className="ht-inp" type="number" min="0" placeholder={`Cost each (${currency})`} value={form.costEach} onChange={(e) => setForm({ ...form, costEach: e.target.value })} />
            <input className="ht-inp" type="number" min="1" max="10" placeholder="Severity (1–10)" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })} />
            <input className="ht-inp" placeholder="Healthy replacement habit" value={form.replacement} onChange={(e) => setForm({ ...form, replacement: e.target.value })} style={{ gridColumn: "1 / -1" }} />
            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" onClick={() => setShowAdd(false)} className="ht-btn sm">Cancel</button>
              <button type="submit" className="ht-btn sm pr">Add to Calculator</button>
            </div>
          </form>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginBottom: 18 }}>
        {[
          { label: "Yearly Money Drain", value: `${currency}${summary.totalYearlyCost.toLocaleString()}`, sub: `${currency}${summary.totalMonthlyCost.toLocaleString()} / month`, color: "#ef4444" },
          { label: "50% Cut Saves", value: `${currency}${summary.potentialHalfCutYearlyCost.toLocaleString()}`, sub: `+${summary.potentialHalfCutDays} full days / yr`, color: "#10b981" },
          { label: "Time Lost / Year", value: `${summary.totalYearlyDaysLost} days`, sub: `${summary.totalWeeklyHoursLost} hrs / week`, color: "#f59e0b" },
          { label: "Highest Risk Habit", value: summary.topRiskHabit ? summary.topRiskHabit.name : "None", sub: summary.topRiskHabit ? `${summary.topRiskHabit.impact.riskScore}/100 · ${summary.topRiskHabit.impact.tier.label}` : "Add one", color: summary.topRiskHabit?.impact.tier.color || "#38bdf8" }
        ].map((card) => (
          <div key={card.label} className="ht-card fh-card-lift">
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.5 }}>{card.label}</div>
            <div style={{ fontSize: card.value.length > 16 ? 17 : 24, fontWeight: 800, color: card.color, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
              {card.value}
            </div>
            <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 4 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Album Cover-Flow Transition Deck + Animated Spectrum Bars */}
      <div style={{ marginBottom: 20 }}>
        <BadHabitAlbumBars
          summary={summary}
          currency={currency}
          selectedId={selectedId}
          onSelectHabit={setSelectedId}
          onAdjustReduction={(id, pct) => {
            onUpdateBadHabit(id, { reductionPct: pct });
            notify?.(`Updated cut target to -${pct}%.`);
          }}
          onCleanDay={(id) => {
            const target = badHabits.find((x) => x.id === id);
            if (!target) return;
            onUpdateBadHabit(id, { cleanDays: (target.cleanDays || 0) + 1 });
            notify?.(`Clean day added for ${target.name}!`);
          }}
          onRelapse={(id) => {
            const target = badHabits.find((x) => x.id === id);
            if (!target) return;
            onUpdateBadHabit(id, { cleanDays: 0 });
            notify?.(`Reset clean counter for ${target.name} — start fresh today.`);
          }}
        />
      </div>

      {/* Split Workspace: Interactive Sliders Calculator + Personal/Public AI Chat */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: 16, alignItems: "start" }}>
        {/* Calculator Controls */}
        <div className="ht-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "var(--tx)" }}>Interactive Risk Calculator</div>
              <div style={{ fontSize: 11.5, color: "var(--txm)" }}>Adjust frequency, severity &amp; cut targets live</div>
            </div>
            <span className="ht-badge" style={{ background: "var(--bgr)", color: "var(--txs)" }}>
              {summary.items.length} tracked
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {summary.items.map((item) => {
              const selected = item.id === selectedId;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: "var(--bgr)",
                    border: selected ? `1.5px solid ${item.impact.tier.color}` : "1px solid var(--bd)",
                    cursor: "pointer",
                    transition: "border-color 0.2s ease"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                      <span style={{ fontSize: 18 }}>{item.icon}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{item.name}</div>
                        <div style={{ fontSize: 10.5, color: "var(--txm)" }}>
                          {item.impact.effectivePerWeek}x/wk · {currency}{item.impact.yearlyCost.toLocaleString()}/yr · {item.impact.yearlyDaysLost}d/yr
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <span className="ht-badge" style={{ background: `${item.impact.tier.color}22`, color: item.impact.tier.color }}>
                        {item.impact.riskScore} · {item.impact.tier.label}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteBadHabit(item.id);
                        }}
                        aria-label={`Delete ${item.name}`}
                        style={{ background: "none", border: "none", color: "var(--txm)", cursor: "pointer", padding: 3 }}
                      >
                        <Icon name="x" size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Live Animated Div Bar */}
                  <div className="bh-bar-track" style={{ height: 9, marginBottom: 10 }}>
                    <div
                      className="bh-bar-fill"
                      style={{
                        width: `${Math.max(4, item.impact.riskScore)}%`,
                        background: item.impact.tier.gradient
                      }}
                    />
                  </div>

                  {/* Sliders */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, fontSize: 10.5, color: "var(--txs)" }}>
                    <label style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <span>Freq: <strong>{item.timesPerWeek}/wk</strong></span>
                      <input
                        type="range"
                        min="0"
                        max="21"
                        value={item.timesPerWeek}
                        onChange={(e) => onUpdateBadHabit(item.id, { timesPerWeek: Number(e.target.value) })}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <span>Severity: <strong>{item.severity}/10</strong></span>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={item.severity}
                        onChange={(e) => onUpdateBadHabit(item.id, { severity: Number(e.target.value) })}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <span>Cut Goal: <strong>-{item.reductionPct || 0}%</strong></span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={item.reductionPct || 0}
                        onChange={(e) => onUpdateBadHabit(item.id, { reductionPct: Number(e.target.value) })}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dual Personal & Public AI Assisted Chat Box */}
        <AdvancedHabitChat
          me={me}
          badHabits={badHabits}
          currency={currency}
          habits={habits}
          nutrition={nutrition}
          healthcare={healthcare}
          fitness={fitness}
          personalMsgs={personalMsgs}
          publicMsgs={publicMsgs}
          onSendPersonalMsg={onSendPersonalMsg}
          onSendPublicMsg={onSendPublicMsg}
          onClearPersonalChat={onClearPersonalChat}
          onExecuteChatAction={onExecuteChatAction}
          notify={notify}
        />
      </div>
    </div>
  );
}
