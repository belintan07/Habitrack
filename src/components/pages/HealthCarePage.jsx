import React, { useState, useMemo } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { todayStr, timeAgo } from "../../utils/dateUtils";
import { calcDailyMacros, calcBMI, evaluateVital, getDietCoachTip } from "../../utils/healthUtils";
import Icon from "../common/Icon";

export default function HealthCarePage({
  nutrition,
  healthcare,
  hydration,
  onSetDietGoal,
  onAddMeal,
  onDeleteMeal,
  onUpdateBodyMetrics,
  onLogVitals,
  onToggleSupplement,
  onAddSupplement,
  onDeleteSupplement,
  onOpenCoach,
  notify
}) {
  const today = todayStr();
  const [tab, setTab] = useState("diet"); // "diet" | "vitals" | "care"
  const [slotFilter, setSlotFilter] = useState("all");
  const [vegOnly, setVegOnly] = useState(false);

  // Custom meal state
  const [mealForm, setMealForm] = useState({
    name: "",
    slot: "lunch",
    calories: "",
    protein: "",
    carbs: "",
    fats: "",
    fiber: ""
  });

  // Vitals form state
  const [vitalsForm, setVitalsForm] = useState({
    bpSys: String(healthcare.latestVitals?.bpSys || 118),
    bpDia: String(healthcare.latestVitals?.bpDia || 76),
    rhr: String(healthcare.latestVitals?.rhr || 62),
    glucose: String(healthcare.latestVitals?.glucose || 88),
    spo2: String(healthcare.latestVitals?.spo2 || 99),
    sleep: String(healthcare.latestVitals?.sleep || 7.5),
    weightKg: String(healthcare.weightKg || 72)
  });

  // Custom supplement state
  const [supForm, setSupForm] = useState({ name: "", dose: "", timing: "Daily" });

  const goal =
    APP_CONFIG.dietGoals.find((g) => g.id === nutrition.goalId) || APP_CONFIG.dietGoals[1];
  const todayMeals = nutrition.mealsByDate?.[today] || [];
  const totals = useMemo(() => calcDailyMacros(todayMeals), [todayMeals]);

  const waterMl = hydration?.intakeByDate?.[today] || 0;
  const waterGoal = Math.max(500, hydration?.dailyGoalMl || 2500);
  const waterPct = Math.min(100, Math.round((waterMl / waterGoal) * 100));

  const calPct = Math.min(100, Math.round((totals.calories / goal.calories) * 100));
  const calRemaining = goal.calories - totals.calories;
  const coachTip = useMemo(() => getDietCoachTip(totals, goal, waterPct), [totals, goal, waterPct]);

  const bmi = useMemo(
    () => calcBMI(healthcare.heightCm, healthcare.weightKg),
    [healthcare.heightCm, healthcare.weightKg]
  );

  const todaySupLogs = healthcare.supplementLogsByDate?.[today] || {};
  const supDone = (healthcare.supplements || []).filter((s) => todaySupLogs[s.id]).length;

  const filteredPresets = APP_CONFIG.foodPresets.filter((item) => {
    if (slotFilter !== "all" && item.slot !== slotFilter) return false;
    if (vegOnly && !item.veg) return false;
    return true;
  });

  const handleAddCustomMeal = (e) => {
    e.preventDefault();
    if (!mealForm.name.trim()) return;
    onAddMeal({
      slot: mealForm.slot,
      name: mealForm.name.trim(),
      serving: "Custom entry",
      calories: Number(mealForm.calories) || 0,
      protein: Number(mealForm.protein) || 0,
      carbs: Number(mealForm.carbs) || 0,
      fats: Number(mealForm.fats) || 0,
      fiber: Number(mealForm.fiber) || 0,
      veg: true
    });
    setMealForm({ name: "", slot: mealForm.slot, calories: "", protein: "", carbs: "", fats: "", fiber: "" });
  };

  const handleSaveVitals = (e) => {
    e.preventDefault();
    const entry = {
      bpSys: Number(vitalsForm.bpSys) || 0,
      bpDia: Number(vitalsForm.bpDia) || 0,
      rhr: Number(vitalsForm.rhr) || 0,
      glucose: Number(vitalsForm.glucose) || 0,
      spo2: Number(vitalsForm.spo2) || 0,
      sleep: Number(vitalsForm.sleep) || 0,
      weightKg: Number(vitalsForm.weightKg) || healthcare.weightKg
    };
    onLogVitals(entry);
  };

  const handleAddSupplementSubmit = (e) => {
    e.preventDefault();
    if (!supForm.name.trim()) return;
    onAddSupplement({
      name: supForm.name.trim(),
      dose: supForm.dose.trim() || "1 serving",
      timing: supForm.timing.trim() || "Daily"
    });
    setSupForm({ name: "", dose: "", timing: "Daily" });
  };

  const macroRows = [
    { label: "Protein", val: totals.protein, target: goal.protein, unit: "g", color: "#10b981" },
    { label: "Carbohydrates", val: totals.carbs, target: goal.carbs, unit: "g", color: "#38bdf8" },
    { label: "Healthy Fats", val: totals.fats, target: goal.fats, unit: "g", color: "#f59e0b" },
    { label: "Dietary Fiber", val: totals.fiber, target: goal.fiber, unit: "g", color: "#a78bfa" }
  ];

  const bpStatus = evaluateVital("bp", { sys: healthcare.latestVitals?.bpSys, dia: healthcare.latestVitals?.bpDia });
  const rhrStatus = evaluateVital("rhr", healthcare.latestVitals?.rhr);
  const glucoseStatus = evaluateVital("glucose", healthcare.latestVitals?.glucose);
  const spo2Status = evaluateVital("spo2", healthcare.latestVitals?.spo2);
  const sleepStatus = evaluateVital("sleep", healthcare.latestVitals?.sleep);

  return (
    <div style={{ padding: "20px 24px 40px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Clean Clinical Header (no h2) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 18
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 4 }}>
            Diet Nutrition · Clinical Vitals · Daily Care
          </div>
          <h1 style={{ fontSize: "clamp(24px, 3.6vw, 32px)", fontWeight: 800, color: "var(--tx)", letterSpacing: "-0.7px", lineHeight: 1.1 }}>
            Diet &amp; Health Care Center
          </h1>
          <p style={{ fontSize: 12.5, color: "var(--txs)", marginTop: 5 }}>
            {totals.calories} / {goal.calories} kcal · {totals.protein}g protein · BMI {bmi.bmi} ({bmi.category}) · {supDone}/{healthcare.supplements.length} supplements
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => onOpenCoach?.("water")} className="ht-btn sm" style={{ borderColor: "rgba(6,182,212,0.45)", color: "#22d3ee" }}>
            <Icon name="droplet" size={14} /> Water ({waterPct}%)
          </button>
          <button onClick={() => onOpenCoach?.("analyzer")} className="ht-btn sm">
            <Icon name="wind" size={14} /> Breath Check
          </button>
        </div>
      </div>

      {/* Sub-navigation Pills */}
      <div
        style={{
          display: "inline-flex",
          gap: 4,
          padding: 4,
          borderRadius: 999,
          background: "var(--bgr)",
          border: "1px solid var(--bd)",
          marginBottom: 20,
          flexWrap: "wrap"
        }}
      >
        {[
          { id: "diet", label: "Diet & Macros", icon: "utensils" },
          { id: "vitals", label: "Vitals & BMI", icon: "stethoscope" },
          { id: "care", label: "Supplements & Care", icon: "pill" }
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                borderRadius: 999,
                border: "none",
                background: active ? "linear-gradient(135deg, #059669, #10b981)" : "transparent",
                color: active ? "#ffffff" : "var(--txs)",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              <Icon name={item.icon} size={14} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ───────── TAB 1: DIET & MACROS ───────── */}
      {tab === "diet" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Goal Preset Bar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
            {APP_CONFIG.dietGoals.map((g) => {
              const active = g.id === goal.id;
              return (
                <button
                  key={g.id}
                  onClick={() => {
                    onSetDietGoal(g.id);
                    notify?.(`Nutrition goal set to ${g.label} (${g.calories} kcal).`);
                  }}
                  className="ht-card"
                  style={{
                    padding: "12px 15px",
                    textAlign: "left",
                    cursor: "pointer",
                    borderColor: active ? g.color : "var(--bd)",
                    background: active ? `${g.color}16` : "var(--bgc)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: active ? g.color : "var(--tx)" }}>{g.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--txm)", fontVariantNumeric: "tabular-nums" }}>
                      {g.calories} kcal
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 3 }}>{g.desc}</div>
                </button>
              );
            })}
          </div>

          {/* Calorie Ring + Macro Progress */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            <div className="ht-card" style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
              <div style={{ position: "relative", width: 122, height: 122, flexShrink: 0 }}>
                <svg viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--bgr)" strokeWidth="3.2" />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={calRemaining < 0 ? "#f59e0b" : goal.color}
                    strokeWidth="3.2"
                    strokeDasharray={`${calPct}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 21, fontWeight: 800, color: "var(--tx)", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                    {totals.calories}
                  </span>
                  <span style={{ fontSize: 10, color: "var(--txm)", fontWeight: 700, marginTop: 3 }}>
                    / {goal.calories} kcal
                  </span>
                </div>
              </div>

              <div style={{ flex: "1 1 170px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: goal.color, textTransform: "uppercase", letterSpacing: 0.6 }}>
                  {goal.label} Plan
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--tx)", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
                  {calRemaining >= 0 ? `${calRemaining} kcal left` : `${Math.abs(calRemaining)} kcal over`}
                </div>
                <p style={{ fontSize: 12, color: "var(--txs)", lineHeight: 1.5, marginTop: 6 }}>{coachTip}</p>
              </div>
            </div>

            <div className="ht-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.6 }}>
                Macronutrient Targets
              </div>
              {macroRows.map((m) => {
                const pct = Math.min(100, Math.round((m.val / Math.max(1, m.target)) * 100));
                return (
                  <div key={m.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: "var(--tx)", fontWeight: 600 }}>{m.label}</span>
                      <span style={{ color: "var(--txs)", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                        {m.val}{m.unit} / {m.target}{m.unit} ({pct}%)
                      </span>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: "var(--bgr)", overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: m.color,
                          borderRadius: 999,
                          transition: "width 0.35s ease"
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Curated Food Presets + Today's Meal Log */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
            <div className="ht-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>Quick-Add Healthy Meals</div>
                <button
                  onClick={() => setVegOnly((v) => !v)}
                  className="ht-badge"
                  style={{
                    cursor: "pointer",
                    border: vegOnly ? "1px solid #10b981" : "1px solid var(--bd)",
                    background: vegOnly ? "rgba(16,185,129,0.2)" : "var(--bgr)",
                    color: vegOnly ? "#10b981" : "var(--txs)"
                  }}
                >
                  {vegOnly ? "Veg Only ✓" : "All Meals"}
                </button>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                {[{ id: "all", label: "All" }, ...APP_CONFIG.mealSlots].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSlotFilter(s.id)}
                    style={{
                      padding: "5px 11px",
                      borderRadius: 999,
                      border: slotFilter === s.id ? "1px solid #10b981" : "1px solid var(--bd)",
                      background: slotFilter === s.id ? "rgba(16,185,129,0.16)" : "var(--bgr)",
                      color: slotFilter === s.id ? "#10b981" : "var(--txs)",
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 330, overflowY: "auto" }}>
                {filteredPresets.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: 12,
                      background: "var(--bgr)",
                      border: "1px solid var(--bd)"
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: item.veg ? "#10b981" : "#ea580c",
                            flexShrink: 0
                          }}
                          title={item.veg ? "Vegetarian" : "Non-Vegetarian"}
                        />
                        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)" }}>{item.name}</span>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 2 }}>
                        {item.calories} kcal · P {item.protein}g · C {item.carbs}g · F {item.fats}g · {item.serving}
                      </div>
                    </div>
                    <button
                      onClick={() => onAddMeal(item)}
                      className="ht-btn sm em"
                      style={{ padding: "5px 11px", fontSize: 11.5, flexShrink: 0 }}
                    >
                      <Icon name="plus" size={12} /> Log
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Today's Logged Meals */}
              <div className="ht-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>
                    Today's Meal Log ({todayMeals.length})
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: "#10b981" }}>
                    {totals.protein}g protein
                  </span>
                </div>

                {todayMeals.length === 0 ? (
                  <div style={{ padding: "24px 12px", textAlign: "center", fontSize: 12.5, color: "var(--txm)" }}>
                    No meals logged today yet. Tap any healthy preset or add a custom meal below.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" }}>
                    {todayMeals.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                          padding: "9px 12px",
                          borderRadius: 11,
                          background: "var(--bgr)",
                          border: "1px solid var(--bd)"
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)" }}>{m.name}</div>
                          <div style={{ fontSize: 10.5, color: "var(--txm)", textTransform: "capitalize" }}>
                            {m.slot} · {m.calories} kcal · P {m.protein}g · C {m.carbs}g · F {m.fats}g
                          </div>
                        </div>
                        <button
                          onClick={() => onDeleteMeal(m.id)}
                          aria-label={`Remove ${m.name}`}
                          style={{ background: "none", border: "none", color: "var(--txm)", cursor: "pointer", padding: 4 }}
                        >
                          <Icon name="x" size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Meal Form */}
              <div className="ht-card">
                <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)", marginBottom: 10 }}>Log Custom Meal</div>
                <form onSubmit={handleAddCustomMeal} style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                  <input
                    className="ht-inp"
                    placeholder="Meal name"
                    value={mealForm.name}
                    onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
                    style={{ gridColumn: "1 / -1", padding: "8px 12px", fontSize: 12.5 }}
                  />
                  <select
                    className="ht-inp"
                    value={mealForm.slot}
                    onChange={(e) => setMealForm({ ...mealForm, slot: e.target.value })}
                    style={{ padding: "8px 12px", fontSize: 12.5 }}
                  >
                    {APP_CONFIG.mealSlots.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                  <input className="ht-inp" type="number" min="0" placeholder="Calories (kcal)" value={mealForm.calories} onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })} style={{ padding: "8px 12px", fontSize: 12.5 }} />
                  <input className="ht-inp" type="number" min="0" placeholder="Protein (g)" value={mealForm.protein} onChange={(e) => setMealForm({ ...mealForm, protein: e.target.value })} style={{ padding: "8px 12px", fontSize: 12.5 }} />
                  <input className="ht-inp" type="number" min="0" placeholder="Carbs (g)" value={mealForm.carbs} onChange={(e) => setMealForm({ ...mealForm, carbs: e.target.value })} style={{ padding: "8px 12px", fontSize: 12.5 }} />
                  <input className="ht-inp" type="number" min="0" placeholder="Fats (g)" value={mealForm.fats} onChange={(e) => setMealForm({ ...mealForm, fats: e.target.value })} style={{ padding: "8px 12px", fontSize: 12.5 }} />
                  <input className="ht-inp" type="number" min="0" placeholder="Fiber (g)" value={mealForm.fiber} onChange={(e) => setMealForm({ ...mealForm, fiber: e.target.value })} style={{ padding: "8px 12px", fontSize: 12.5 }} />
                  <button type="submit" className="ht-btn pr sm" style={{ gridColumn: "1 / -1", justifyContent: "center" }}>
                    <Icon name="plus" size={13} /> Save Meal Entry
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────── TAB 2: VITALS & BMI ───────── */}
      {tab === "vitals" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Honest Self-Tracking Notice */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "11px 14px",
              borderRadius: 12,
              background: "rgba(56, 189, 248, 0.1)",
              border: "1px solid rgba(56, 189, 248, 0.3)",
              fontSize: 12,
              color: "var(--txs)"
            }}
          >
            <Icon name="shield" size={16} style={{ color: "#38bdf8", flexShrink: 0 }} />
            <span>
              Wellness self-tracking only (stored locally in your browser). Reference bands are general adult guidelines, not medical diagnosis.
            </span>
          </div>

          {/* Live Vitals KPI Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))", gap: 12 }}>
            {[
              { label: "Blood Pressure", val: `${healthcare.latestVitals.bpSys}/${healthcare.latestVitals.bpDia}`, unit: "mmHg", status: bpStatus },
              { label: "Resting HR", val: `${healthcare.latestVitals.rhr}`, unit: "BPM", status: rhrStatus },
              { label: "Fasting Glucose", val: `${healthcare.latestVitals.glucose}`, unit: "mg/dL", status: glucoseStatus },
              { label: "Blood Oxygen", val: `${healthcare.latestVitals.spo2}`, unit: "% SpO2", status: spo2Status },
              { label: "Sleep Duration", val: `${healthcare.latestVitals.sleep}`, unit: "hrs", status: sleepStatus }
            ].map((v) => (
              <div key={v.label} className="ht-card fh-card-lift">
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {v.label}
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, color: "var(--tx)", marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
                  {v.val} <span style={{ fontSize: 11.5, fontWeight: 600, color: "var(--txm)" }}>{v.unit}</span>
                </div>
                <span className="ht-badge" style={{ marginTop: 8, background: `${v.status.color}1e`, color: v.status.color }}>
                  {v.status.label}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 16 }}>
            {/* BMI Calculator */}
            <div className="ht-card">
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", marginBottom: 4 }}>Body Mass Index (BMI)</div>
              <div style={{ fontSize: 11.5, color: "var(--txm)", marginBottom: 14 }}>
                Healthy adult target range for your height: <strong>{bmi.minHealthyKg} – {bmi.maxHealthyKg} kg</strong>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--txs)" }}>Height (cm)</span>
                  <input
                    className="ht-inp"
                    type="number"
                    min="100"
                    max="240"
                    value={healthcare.heightCm}
                    onChange={(e) => onUpdateBodyMetrics(Number(e.target.value) || 0, healthcare.weightKg)}
                  />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--txs)" }}>Weight (kg)</span>
                  <input
                    className="ht-inp"
                    type="number"
                    step="0.5"
                    min="30"
                    max="250"
                    value={healthcare.weightKg}
                    onChange={(e) => onUpdateBodyMetrics(healthcare.heightCm, Number(e.target.value) || 0)}
                  />
                </label>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 34, fontWeight: 800, color: bmi.color, fontVariantNumeric: "tabular-nums" }}>
                  {bmi.bmi || "—"}
                </span>
                <span className="ht-badge" style={{ background: `${bmi.color}20`, color: bmi.color, fontSize: 11 }}>
                  {bmi.category}
                </span>
              </div>

              <div style={{ position: "relative", height: 10, borderRadius: 999, background: "linear-gradient(90deg, #38bdf8 0%, #10b981 30%, #10b981 55%, #f59e0b 75%, #ef4444 100%)", marginBottom: 6 }}>
                <div
                  style={{
                    position: "absolute",
                    top: -4,
                    left: `calc(${bmi.pct}% - 6px)`,
                    width: 12,
                    height: 18,
                    borderRadius: 4,
                    background: "#ffffff",
                    border: "2px solid #0f172a",
                    transition: "left 0.3s ease"
                  }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--txm)", fontWeight: 600 }}>
                <span>15</span>
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
                <span>35+</span>
              </div>
            </div>

            {/* Record Vitals Form */}
            <div className="ht-card">
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", marginBottom: 12 }}>Log New Vitals Check-In</div>
              <form onSubmit={handleSaveVitals} style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                {[
                  { key: "bpSys", label: "Systolic BP (mmHg)" },
                  { key: "bpDia", label: "Diastolic BP (mmHg)" },
                  { key: "rhr", label: "Resting HR (BPM)" },
                  { key: "glucose", label: "Fasting Glucose" },
                  { key: "spo2", label: "SpO2 (%)" },
                  { key: "sleep", label: "Sleep (hrs)" }
                ].map((field) => (
                  <label key={field.key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--txs)" }}>{field.label}</span>
                    <input
                      className="ht-inp"
                      type="number"
                      step={field.key === "sleep" ? "0.5" : "1"}
                      value={vitalsForm[field.key]}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, [field.key]: e.target.value })}
                      style={{ padding: "8px 11px", fontSize: 13 }}
                    />
                  </label>
                ))}
                <button type="submit" className="ht-btn em" style={{ gridColumn: "1 / -1", justifyContent: "center" }}>
                  <Icon name="check" size={14} /> Record Vitals Reading
                </button>
              </form>
            </div>
          </div>

          {/* Vitals History */}
          <div className="ht-card">
            <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", marginBottom: 10 }}>
              Recent Check-In History ({healthcare.vitalsHistory.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" }}>
              {healthcare.vitalsHistory.map((h) => (
                <div
                  key={h.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                    padding: "10px 12px",
                    borderRadius: 11,
                    background: "var(--bgr)",
                    border: "1px solid var(--bd)",
                    fontSize: 12
                  }}
                >
                  <div style={{ color: "var(--tx)", fontWeight: 600 }}>
                    BP {h.bpSys}/{h.bpDia} · HR {h.rhr} bpm · Glucose {h.glucose} · SpO2 {h.spo2}% · Sleep {h.sleep}h
                  </div>
                  <span style={{ fontSize: 10.5, color: "var(--txm)", fontWeight: 600 }}>{timeAgo(h.ts)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ───────── TAB 3: SUPPLEMENTS & DAILY CARE ───────── */}
      {tab === "care" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 16 }}>
          <div className="ht-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)" }}>Daily Supplement &amp; Care Checklist</div>
                <div style={{ fontSize: 11.5, color: "var(--txm)" }}>{supDone} of {healthcare.supplements.length} completed today</div>
              </div>
              <span className="ht-badge" style={{ background: "rgba(16,185,129,0.16)", color: "#10b981" }}>
                {healthcare.supplements.length ? Math.round((supDone / healthcare.supplements.length) * 100) : 0}%
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {healthcare.supplements.map((sup) => {
                const done = !!todaySupLogs[sup.id];
                return (
                  <div
                    key={sup.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "11px 12px",
                      borderRadius: 12,
                      background: done ? "rgba(16, 185, 129, 0.1)" : "var(--bgr)",
                      border: done ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid var(--bd)"
                    }}
                  >
                    <button
                      onClick={() => onToggleSupplement(sup.id)}
                      aria-label={`Mark ${sup.name} ${done ? "incomplete" : "complete"}`}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 7,
                        border: done ? "none" : "1.5px solid var(--txm)",
                        background: done ? "#10b981" : "transparent",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        flexShrink: 0
                      }}
                    >
                      {done && <Icon name="check" size={14} strokeWidth={3} />}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)", textDecoration: done ? "line-through" : "none", opacity: done ? 0.8 : 1 }}>
                        {sup.name}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--txm)" }}>{sup.dose} · {sup.timing}</div>
                    </div>
                    <button
                      onClick={() => onDeleteSupplement(sup.id)}
                      aria-label={`Remove ${sup.name}`}
                      style={{ background: "none", border: "none", color: "var(--txm)", cursor: "pointer", padding: 4 }}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ht-card">
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", marginBottom: 10 }}>Add Custom Supplement / Medication</div>
              <form onSubmit={handleAddSupplementSubmit} style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <input
                  className="ht-inp"
                  placeholder="Name (e.g. Magnesium Glycinate)"
                  value={supForm.name}
                  onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
                />
                <input
                  className="ht-inp"
                  placeholder="Dosage / note (e.g. 400 mg before bed)"
                  value={supForm.dose}
                  onChange={(e) => setSupForm({ ...supForm, dose: e.target.value })}
                />
                <select
                  className="ht-inp"
                  value={supForm.timing}
                  onChange={(e) => setSupForm({ ...supForm, timing: e.target.value })}
                >
                  <option value="Morning">Morning</option>
                  <option value="Breakfast">After Breakfast</option>
                  <option value="Pre-Workout">Pre-Workout</option>
                  <option value="Post-Workout">Post-Workout</option>
                  <option value="Dinner">With Dinner</option>
                  <option value="Bedtime">Before Bed</option>
                </select>
                <button type="submit" className="ht-btn pr" style={{ justifyContent: "center" }}>
                  <Icon name="plus" size={14} /> Add to Daily Care
                </button>
              </form>
            </div>

            <div className="ht-card" style={{ background: "linear-gradient(145deg, rgba(6,182,212,0.12), var(--bgc))" }}>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--tx)", marginBottom: 6 }}>Recovery &amp; Preventive Reminders</div>
              <p style={{ fontSize: 12.5, color: "var(--txs)", lineHeight: 1.55, marginBottom: 12 }}>
                Pair supplements and meals with smart hydration intervals, guided breath resets, and phone clock alarms.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => onOpenCoach?.("water")} className="ht-btn sm em">
                  <Icon name="droplet" size={13} /> Water Alerts
                </button>
                <button onClick={() => onOpenCoach?.("reminders")} className="ht-btn sm">
                  <Icon name="bell" size={13} /> Alarm Scheduler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
