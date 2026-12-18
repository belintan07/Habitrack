import React, { useState, useEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { planAgentAction } from "../../utils/agentEngine";
import { timeAgo } from "../../utils/dateUtils";
import Icon from "../common/Icon";

export default function AgentPage({
  me,
  habits,
  fitness,
  bestStreak,
  totalDays,
  doneToday,
  mode,
  toggleMode,
  addHabit,
  logHabit,
  onCompleteAllToday,
  onAddSteps,
  onSelectWorkout,
  onFinishSet,
  setPage,
  agentConfig,
  onUpdateAgentConfig,
  agentTraces,
  onAddAgentTrace,
  onClearAgentTraces,
  workshopProgress,
  onToggleWorkshopModule,
  queuedPrompt,
  onConsumeQueuedPrompt,
  notify
}) {
  const [tab, setTab] = useState("runner"); // "runner" | "builder" | "workshop"
  const [prompt, setPrompt] = useState("");
  const [activeStage, setActiveStage] = useState(-1); // 0..4 animation stages
  const [pendingPlan, setPendingPlan] = useState(null);
  const [running, setRunning] = useState(false);
  const [certName, setCertName] = useState(me?.name || "Belintan Ben");
  const timerRefs = useRef([]);

  useEffect(() => {
    return () => timerRefs.current.forEach((id) => clearTimeout(id));
  }, []);

  // Auto-run prompt queued from Command Palette or Dashboard quick chips
  useEffect(() => {
    if (queuedPrompt) {
      setTab("runner");
      setPrompt(queuedPrompt);
      runCommand(queuedPrompt);
      onConsumeQueuedPrompt();
    }
  }, [queuedPrompt]);

  const executeToolPlan = (plan) => {
    if (plan.blocked) {
      notify(plan.summary);
      return;
    }

    switch (plan.tool) {
      case "habits.create":
        addHabit(plan.args.name, plan.args.icon, plan.args.color, plan.args.duration, plan.args.freq);
        break;
      case "habits.complete_all":
        onCompleteAllToday();
        break;
      case "habits.toggle_today": {
        const target = habits.find((h) => h.id === plan.args.habitId);
        if (target) logHabit(target.id);
        break;
      }
      case "fitness.add_steps":
        onAddSteps(plan.args.delta);
        break;
      case "fitness.select_workout":
        onSelectWorkout(plan.args.workoutId);
        setPage("fitness");
        break;
      case "fitness.finish_set": {
        const w = APP_CONFIG.workouts.find((x) => x.id === plan.args.workoutId) || APP_CONFIG.workouts[0];
        const ex = w.exercises.find((x) => x.id === plan.args.exerciseId) || w.exercises[0];
        onFinishSet(w, ex, plan.args.reps, plan.args.weightKg);
        break;
      }
      case "ui.set_theme":
        if (plan.args.target !== mode) toggleMode();
        break;
      case "ui.navigate":
        setPage(plan.args.page);
        break;
      default:
        break;
    }
  };

  const runCommand = (raw) => {
    const text = (raw || prompt).trim();
    if (!text || running) return;
    setRunning(true);
    setPendingPlan(null);
    setActiveStage(0);

    const plan = planAgentAction(text, { habits, fitness, agentConfig, mode });
    const needsConfirm = agentConfig.autonomy === "confirm" && !plan.blocked && !["analytics.diagnose_progress", "planner.generate_7day"].includes(plan.tool);

    timerRefs.current.forEach((id) => clearTimeout(id));
    const t1 = setTimeout(() => setActiveStage(1), 180);
    const t2 = setTimeout(() => setActiveStage(2), 400);
    const t3 = setTimeout(() => setActiveStage(3), 640);
    const t4 = setTimeout(() => {
      setActiveStage(4);
      if (needsConfirm) {
        setPendingPlan({ input: text, plan });
      } else {
        executeToolPlan(plan);
        onAddAgentTrace({
          id: Date.now(),
          prompt: text,
          agentName: agentConfig.name,
          status: plan.blocked ? "blocked" : "executed",
          tool: plan.tool,
          title: plan.title,
          args: plan.args,
          summary: plan.summary,
          planItems: plan.planItems || null,
          suggestedHabits: plan.args?.suggestedHabits || null,
          ts: new Date().toISOString()
        });
      }
      setPrompt("");
      setRunning(false);
    }, 880);
    timerRefs.current = [t1, t2, t3, t4];
  };

  const confirmPending = () => {
    if (!pendingPlan) return;
    const { input, plan } = pendingPlan;
    executeToolPlan(plan);
    onAddAgentTrace({
      id: Date.now(),
      prompt: input,
      agentName: agentConfig.name,
      status: "approved",
      tool: plan.tool,
      title: plan.title,
      args: plan.args,
      summary: plan.summary,
      ts: new Date().toISOString()
    });
    setPendingPlan(null);
  };

  const applyPlanHabits = (suggestedHabits) => {
    if (!suggestedHabits?.length) return;
    suggestedHabits.forEach((sh) => {
      const exists = habits.some((h) => h.name.toLowerCase() === sh.name.toLowerCase());
      if (!exists) addHabit(sh.name, sh.icon, sh.color, sh.duration, sh.freq);
    });
    notify("Applied 7-day plan habits to your tracker!");
  };

  const downloadCertificate = () => {
    const safeName = (certName.trim() || "Learner").replace(/[<>&"]/g, "");
    const completedCount = Object.values(workshopProgress || {}).filter(Boolean).length;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="760" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0b0e18"/><stop offset="100%" stop-color="#131727"/>
        </linearGradient>
        <linearGradient id="bd" x1="0" y1="0" x2="1200" y2="0">
          <stop offset="0%" stop-color="#ea580c"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#10b981"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="760" fill="url(#bg)"/>
      <rect x="34" y="34" width="1132" height="692" rx="28" fill="none" stroke="url(#bd)" stroke-width="4"/>
      <rect x="52" y="52" width="1096" height="656" rx="20" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>
      <text x="600" y="138" text-anchor="middle" fill="#f97316" font-family="Segoe UI, Arial" font-size="20" font-weight="700" letter-spacing="4">CERTIFICATION WORKSHOP · NDMIT</text>
      <text x="600" y="218" text-anchor="middle" fill="#f8fafc" font-family="Georgia, serif" font-size="56" font-weight="700">Certificate of Completion</text>
      <text x="600" y="286" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="22">This certifies that</text>
      <text x="600" y="366" text-anchor="middle" fill="#10b981" font-family="Georgia, serif" font-size="54" font-weight="700">${safeName}</text>
      <line x1="340" y1="392" x2="860" y2="392" stroke="url(#bd)" stroke-width="2"/>
      <text x="600" y="452" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial" font-size="24">completed the hands-on workshop</text>
      <text x="600" y="498" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Arial" font-size="30" font-weight="700">Build Your Own AI Agent — Go Beyond ChatGPT!</text>
      <text x="600" y="544" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="18">Project Track: ${APP_CONFIG.brand.name} · Modules Completed: ${completedCount}/${APP_CONFIG.workshop.modules.length}</text>
      <text x="320" y="640" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Arial" font-size="22" font-weight="700">${APP_CONFIG.workshop.instructor.name}</text>
      <text x="320" y="668" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="15">${APP_CONFIG.workshop.instructor.role}, ${APP_CONFIG.workshop.instructor.org}</text>
      <text x="880" y="640" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Arial" font-size="22" font-weight="700">${APP_CONFIG.brand.creator}</text>
      <text x="880" y="668" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="15">${APP_CONFIG.brand.name} · ${APP_CONFIG.brand.org}</text>
    </svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI-Agent-Certificate-${safeName.replace(/\s+/g, "-")}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Certificate preview downloaded!");
  };

  const quickCommands = [
    "Add habit Cold Plunge 5 mins daily",
    "Log 2000 steps",
    "Finish 1 set of 12 reps 80kg",
    "Analyze my streaks and progress",
    "Build me a 7-day fitness and habit plan",
    "Start Upper Body Push workout"
  ];

  const pipelineNodes = [
    { label: "Input", desc: "User Goal" },
    { label: "Planner", desc: "Parse Intent" },
    { label: "Router", desc: "Pick Tool" },
    { label: "Action", desc: "Mutate App" },
    { label: "Memory", desc: "Save Trace" }
  ];

  const completedModules = APP_CONFIG.workshop.modules.filter((m) => workshopProgress?.[m.id]).length;
  const workshopPct = Math.round((completedModules / APP_CONFIG.workshop.modules.length) * 100);

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Hero Banner */}
      <div
        className="ht-card fh-shimmer"
        style={{
          padding: "26px 28px",
          marginBottom: 20,
          borderRadius: 22,
          borderColor: "rgba(139, 92, 246, 0.35)",
          background:
            "radial-gradient(circle at 85% 20%, rgba(139, 92, 246, 0.24), transparent 45%), radial-gradient(circle at 12% 90%, rgba(234, 88, 12, 0.2), transparent 48%), var(--bgc)",
          overflow: "hidden"
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
          <div style={{ flex: "1 1 360px" }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              <span className="ht-badge" style={{ background: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.45)" }}>
                {APP_CONFIG.workshop.badge}
              </span>
              <span className="ht-badge" style={{ background: "rgba(16, 185, 129, 0.16)", color: "#34d399" }}>
                In-Browser Tool Runner
              </span>
            </div>
            <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 800, letterSpacing: "-0.9px", color: "var(--tx)", lineHeight: 1.08 }}>
              {APP_CONFIG.workshop.title}
            </h1>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fb923c", marginTop: 8 }}>
              {APP_CONFIG.workshop.tagline}
            </div>
            <p style={{ fontSize: 13.5, color: "var(--txs)", lineHeight: 1.65, marginTop: 10, maxWidth: 640 }}>
              {APP_CONFIG.workshop.summary}
            </p>
          </div>

          {/* Instructor Spotlight Chip */}
          <div
            className="ht-glass"
            style={{
              padding: "16px 18px",
              borderRadius: 18,
              minWidth: 240,
              maxWidth: 300,
              borderColor: "rgba(234, 88, 12, 0.3)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #8b5cf6, #ea580c)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 16,
                  flexShrink: 0
                }}
              >
                {APP_CONFIG.workshop.instructor.initials}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "var(--tx)" }}>
                  {APP_CONFIG.workshop.instructor.name}
                </div>
                <div style={{ fontSize: 11.5, color: "var(--txs)" }}>
                  {APP_CONFIG.workshop.instructor.role}
                </div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#a78bfa", marginTop: 2 }}>
                  {APP_CONFIG.workshop.instructor.org}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--bd)", display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--txm)" }}>
              <span>Workshop progress</span>
              <strong style={{ color: "#10b981" }}>{workshopPct}% ({completedModules}/4)</strong>
            </div>
          </div>
        </div>

        {/* Live Animated Agent Architecture Pipeline */}
        <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--bd)", overflowX: "auto" }}>
          <svg viewBox="0 0 820 82" style={{ width: "100%", minWidth: 560, height: "auto", display: "block" }}>
            {[0, 1, 2, 3].map((i) => {
              const x1 = 105 + i * 165;
              const x2 = x1 + 65;
              const lit = activeStage > i;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1="38"
                  x2={x2}
                  y2="38"
                  stroke={lit ? "#10b981" : "rgba(148,163,184,0.35)"}
                  strokeWidth="3"
                  className={lit ? "fh-flow-line" : ""}
                />
              );
            })}
            {pipelineNodes.map((node, i) => {
              const x = 15 + i * 165;
              const lit = activeStage >= i;
              const current = activeStage === i && running;
              return (
                <g key={node.label} transform={`translate(${x}, 10)`}>
                  <rect
                    width="90"
                    height="56"
                    rx="14"
                    fill={lit ? "rgba(139, 92, 246, 0.2)" : "rgba(255,255,255,0.03)"}
                    stroke={current ? "#ea580c" : lit ? "#10b981" : "rgba(148,163,184,0.28)"}
                    strokeWidth={current ? "2.5" : "1.5"}
                  />
                  <text x="45" y="26" textAnchor="middle" fill={lit ? "#f8fafc" : "#94a3b8"} fontSize="12" fontWeight="700">
                    {node.label}
                  </text>
                  <text x="45" y="43" textAnchor="middle" fill={lit ? "#34d399" : "#64748b"} fontSize="9.5" fontWeight="600">
                    {node.desc}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Sub-navigation Switcher */}
      <div
        style={{
          display: "inline-flex",
          gap: 4,
          padding: 4,
          borderRadius: 999,
          background: "var(--bgr)",
          border: "1px solid var(--bd)",
          marginBottom: 18,
          flexWrap: "wrap"
        }}
      >
        {[
          { id: "runner", label: "Live Action Agent", icon: "zap" },
          { id: "builder", label: "Agent Builder", icon: "settings" },
          { id: "workshop", label: "NDMIT Workshop & Cert", icon: "award" }
        ].map((t) => {
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                borderRadius: 999,
                border: "none",
                background: isActive ? "linear-gradient(135deg, #8b5cf6, #ea580c)" : "transparent",
                color: isActive ? "#fff" : "var(--txs)",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              <Icon name={t.icon} size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE ACTION AGENT */}
      {tab === "runner" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {/* Command Runner */}
          <div className="ht-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)" }}>{agentConfig.name}</div>
                <div style={{ fontSize: 11.5, color: "var(--txm)" }}>
                  {agentConfig.persona} · Mode: {agentConfig.autonomy === "confirm" ? "Confirm First" : "Auto-Execute"}
                </div>
              </div>
              <span className="ht-badge" style={{ background: "rgba(16,185,129,0.14)", color: "#10b981" }}>
                ● Ready
              </span>
            </div>

            <div style={{ fontSize: 11.5, color: "var(--txs)", background: "var(--bgr)", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--bd)", marginBottom: 14, lineHeight: 1.5 }}>
              <strong>Live Context:</strong> {doneToday}/{habits.length} habits done today · {bestStreak}d best streak · {totalDays} total logs · {fitness.steps.toLocaleString()} steps · {fitness.calories} kcal.
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(prompt);
              }}
              style={{ display: "flex", gap: 8, marginBottom: 14 }}
            >
              <input
                className="ht-inp"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder='Try: "Add habit Read 20 mins daily" or "Log 1500 steps"'
              />
              <button type="submit" disabled={running || !prompt.trim()} className="ht-btn vi" style={{ flexShrink: 0 }}>
                <Icon name="send" size={14} /> {running ? "Running..." : "Run"}
              </button>
            </form>

            {/* Quick Action Chips */}
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
              One-Click Real Actions
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {quickCommands.map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => runCommand(cmd)}
                  disabled={running}
                  style={{
                    padding: "6px 11px",
                    borderRadius: 999,
                    border: "1px solid var(--bd)",
                    background: "var(--bgr)",
                    color: "var(--txs)",
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.16s ease"
                  }}
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Human-in-the-loop Confirmation Gate */}
            {pendingPlan && (
              <div
                className="ht-in"
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 14,
                  background: "rgba(245, 158, 11, 0.12)",
                  border: "1.5px solid rgba(245, 158, 11, 0.45)"
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 800, color: "#fbbf24", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
                  Guardrail Approval Required
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{pendingPlan.plan.title}</div>
                <p style={{ fontSize: 12, color: "var(--txs)", margin: "4px 0 10px" }}>{pendingPlan.plan.summary}</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={confirmPending} className="ht-btn sm em">
                    <Icon name="check" size={13} /> Approve &amp; Execute
                  </button>
                  <button onClick={() => setPendingPlan(null)} className="ht-btn sm">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <p style={{ fontSize: 11, color: "var(--txm)", marginTop: 14, lineHeight: 1.5 }}>
              Runs 100% locally in your browser using structured tool-calling logic — no external API key required, and every approved action mutates your real app state immediately.
            </p>
          </div>

          {/* Transparent Tool Trace Log */}
          <div className="ht-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)" }}>Agent Execution Traces</div>
                <div style={{ fontSize: 11.5, color: "var(--txm)" }}>Inspect real JSON tool calls &amp; outcomes</div>
              </div>
              {agentTraces.length > 0 && (
                <button onClick={onClearAgentTraces} className="ht-btn sm" style={{ fontSize: 11 }}>
                  Clear
                </button>
              )}
            </div>

            {agentTraces.length === 0 ? (
              <div style={{ padding: "36px 16px", textAlign: "center", color: "var(--txm)", fontSize: 13 }}>
                <Icon name="bot" size={32} style={{ opacity: 0.45, marginBottom: 8 }} />
                <div>Run any command on the left to watch your agent pick a tool, emit JSON arguments, and take a real action.</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 420, overflowY: "auto" }}>
                {agentTraces.map((tr) => (
                  <div
                    key={tr.id}
                    className="ht-up"
                    style={{
                      padding: "12px 14px",
                      borderRadius: 12,
                      background: "var(--bgr)",
                      border: `1px solid ${tr.status === "blocked" ? "rgba(239,68,68,0.4)" : "var(--bd)"}`
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: tr.status === "blocked" ? "#f87171" : "#a78bfa", fontFamily: "monospace" }}>
                        {tr.tool}
                      </span>
                      <span style={{ fontSize: 10, color: "var(--txm)" }}>{timeAgo(tr.ts)}</span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--tx)" }}>"{tr.prompt}"</div>
                    <div style={{ fontSize: 12, color: "var(--txs)", margin: "4px 0 8px", lineHeight: 1.5 }}>{tr.summary}</div>

                    {tr.planItems && (
                      <ul style={{ fontSize: 11.5, color: "var(--txs)", paddingLeft: 18, marginBottom: 8, lineHeight: 1.6 }}>
                        {tr.planItems.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}

                    {tr.suggestedHabits && (
                      <button
                        onClick={() => applyPlanHabits(tr.suggestedHabits)}
                        className="ht-btn sm em"
                        style={{ marginBottom: 8 }}
                      >
                        <Icon name="plus" size={12} /> Apply Plan Habits to Tracker
                      </button>
                    )}

                    <pre
                      style={{
                        fontSize: 10.5,
                        color: "#34d399",
                        background: "rgba(0, 0, 0, 0.28)",
                        padding: "8px 10px",
                        borderRadius: 8,
                        overflowX: "auto",
                        lineHeight: 1.45
                      }}
                    >
                      {JSON.stringify(tr.args, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: VISUAL AGENT BUILDER */}
      {tab === "builder" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 16 }}>
          <div className="ht-card">
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--tx)", marginBottom: 14 }}>
              Configure Your Custom Agent
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
                  Agent Name
                </label>
                <input
                  className="ht-inp"
                  value={agentConfig.name}
                  onChange={(e) => onUpdateAgentConfig({ ...agentConfig, name: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
                  Persona Role
                </label>
                <input
                  className="ht-inp"
                  value={agentConfig.persona}
                  onChange={(e) => onUpdateAgentConfig({ ...agentConfig, persona: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
                  System Goal / Instructions
                </label>
                <textarea
                  className="ht-inp"
                  rows={3}
                  value={agentConfig.goal}
                  onChange={(e) => onUpdateAgentConfig({ ...agentConfig, goal: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 8 }}>
                  Autonomy Guardrail
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[
                    { id: "auto", title: "Auto-Execute", desc: "Mutate app state instantly" },
                    { id: "confirm", title: "Confirm First", desc: "Ask approval before acting" }
                  ].map((opt) => {
                    const active = agentConfig.autonomy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => onUpdateAgentConfig({ ...agentConfig, autonomy: opt.id })}
                        style={{
                          padding: "12px",
                          borderRadius: 12,
                          border: active ? "1.5px solid #8b5cf6" : "1px solid var(--bd)",
                          background: active ? "rgba(139,92,246,0.16)" : "var(--bgr)",
                          color: "var(--tx)",
                          textAlign: "left",
                          cursor: "pointer"
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{opt.title}</div>
                        <div style={{ fontSize: 11, color: "var(--txm)", marginTop: 2 }}>{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button onClick={() => setTab("runner")} className="ht-btn vi" style={{ justifyContent: "center" }}>
                <Icon name="play" size={14} /> Test "{agentConfig.name}" Live
              </button>
            </div>
          </div>

          <div className="ht-card">
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--tx)", marginBottom: 4 }}>
              Agent Tool Permissions
            </div>
            <p style={{ fontSize: 12, color: "var(--txm)", marginBottom: 14 }}>
              Toggle which real tools your agent is allowed to invoke. Try disabling a tool and testing it in Live Runner.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {APP_CONFIG.agentToolsMeta.map((tool) => {
                const enabled = !!agentConfig.enabledTools?.[tool.id];
                return (
                  <button
                    key={tool.id}
                    onClick={() =>
                      onUpdateAgentConfig({
                        ...agentConfig,
                        enabledTools: { ...agentConfig.enabledTools, [tool.id]: !enabled }
                      })
                    }
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "12px 14px",
                      borderRadius: 12,
                      border: enabled ? `1px solid ${tool.color}66` : "1px solid var(--bd)",
                      background: enabled ? `${tool.color}14` : "var(--bgr)",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.2s ease"
                    }}
                  >
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: `${tool.color}24`,
                        color: tool.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0
                      }}
                    >
                      <Icon name={tool.icon} size={16} />
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{tool.label}</div>
                      <div style={{ fontSize: 11, color: "var(--txm)" }}>{tool.desc}</div>
                    </div>
                    <span
                      className="ht-badge"
                      style={{
                        background: enabled ? "rgba(16,185,129,0.18)" : "var(--bgc)",
                        color: enabled ? "#10b981" : "var(--txm)"
                      }}
                    >
                      {enabled ? "ON" : "OFF"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NDMIT CERTIFICATION WORKSHOP & CERTIFICATE */}
      {tab === "workshop" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          <div className="ht-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "var(--tx)" }}>
                  Curriculum Roadmap
                </div>
                <div style={{ fontSize: 11.5, color: "var(--txm)" }}>
                  With {APP_CONFIG.workshop.instructor.name} · {APP_CONFIG.workshop.instructor.org}
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 800, color: "#10b981" }}>{workshopPct}%</span>
            </div>

            <div style={{ height: 6, borderRadius: 999, background: "var(--bgr)", overflow: "hidden", marginBottom: 16 }}>
              <div style={{ height: "100%", width: `${workshopPct}%`, background: "linear-gradient(90deg, #8b5cf6, #ea580c, #10b981)", transition: "width 0.4s ease" }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {APP_CONFIG.workshop.modules.map((mod) => {
                const done = !!workshopProgress?.[mod.id];
                return (
                  <button
                    key={mod.id}
                    onClick={() => onToggleWorkshopModule(mod.id)}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      padding: "14px",
                      borderRadius: 14,
                      border: done ? "1px solid rgba(16,185,129,0.45)" : "1px solid var(--bd)",
                      background: done ? "rgba(16,185,129,0.08)" : "var(--bgr)",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.2s ease"
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: done ? "#10b981" : "var(--bgc)",
                        color: done ? "#fff" : "var(--txm)",
                        border: done ? "none" : "1px solid var(--bd)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        fontWeight: 800,
                        flexShrink: 0,
                        marginTop: 2
                      }}
                    >
                      {done ? <Icon name="check" size={14} strokeWidth={3} /> : mod.step}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{mod.title}</span>
                        <span style={{ fontSize: 10.5, color: "var(--txm)", flexShrink: 0 }}>{mod.duration}</span>
                      </div>
                      <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 4, lineHeight: 1.5 }}>{mod.summary}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Certificate Preview */}
          <div
            className="ht-card"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              background: "linear-gradient(155deg, rgba(139,92,246,0.12), var(--bgc) 50%, rgba(234,88,12,0.1))"
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "var(--tx)", marginBottom: 4 }}>
                Certificate Preview
              </div>
              <p style={{ fontSize: 12, color: "var(--txm)", marginBottom: 14 }}>
                Local workshop preview card reflecting your current completion progress ({completedModules}/4 modules).
              </p>

              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--txs)", display: "block", marginBottom: 6 }}>
                Your Name on Certificate
              </label>
              <input
                className="ht-inp"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                style={{ marginBottom: 16 }}
              />

              <div
                style={{
                  borderRadius: 16,
                  padding: "22px 20px",
                  border: "1.5px solid rgba(234, 88, 12, 0.45)",
                  background: "var(--bgi)",
                  textAlign: "center",
                  boxShadow: "inset 0 0 36px rgba(139, 92, 246, 0.08)"
                }}
              >
                <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: 2, color: "#fb923c", textTransform: "uppercase" }}>
                  NDMIT Workshop Preview · {APP_CONFIG.brand.shortName}
                </div>
                <div className="ht-fd" style={{ fontSize: 22, fontWeight: 800, color: "var(--tx)", marginTop: 8 }}>
                  {certName.trim() || "Your Name"}
                </div>
                <div style={{ fontSize: 12, color: "var(--txs)", marginTop: 6, lineHeight: 1.5 }}>
                  Build Your Own AI Agent — Go Beyond ChatGPT!
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, paddingTop: 12, borderTop: "1px solid var(--bd)", fontSize: 10.5, color: "var(--txm)" }}>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 700, color: "var(--tx)" }}>{APP_CONFIG.workshop.instructor.name}</div>
                    <div>{APP_CONFIG.workshop.instructor.org}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700, color: "#10b981" }}>{completedModules}/4 Modules</div>
                    <div>{APP_CONFIG.brand.year}</div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={downloadCertificate}
              className="ht-btn pr"
              style={{ width: "100%", justifyContent: "center", marginTop: 16 }}
            >
              <Icon name="download" size={14} /> Download SVG Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
