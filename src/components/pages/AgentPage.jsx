import React, { useState, useEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { planAgentAction } from "../../utils/agentEngine";
import { timeAgo } from "../../utils/dateUtils";
import Icon from "../common/Icon";

export default function AgentPage({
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
  queuedPrompt,
  onConsumeQueuedPrompt,
  notify
}) {
  const [tab, setTab] = useState("runner"); // "runner" | "builder"
  const [prompt, setPrompt] = useState("");
  const [pendingPlan, setPendingPlan] = useState(null);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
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

    const plan = planAgentAction(text, { habits, fitness, agentConfig, mode });
    const needsConfirm = agentConfig.autonomy === "confirm" && !plan.blocked && !["analytics.diagnose_progress", "planner.generate_7day", "planner.generate_ai_course_plan"].includes(plan.tool);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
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
    }, 240);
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

  const quickCommands = [
    "Add habit Cold Plunge 5 mins daily",
    "Log 2000 steps",
    "Finish 1 set of 12 reps 80kg",
    "Analyze my streaks and progress",
    "Build me a 7-day fitness and habit plan",
    "Start Upper Body Push workout"
  ];

  return (
    <div style={{ padding: "20px 24px 36px", maxWidth: 1180, margin: "0 auto" }}>
      {/* Compact Header & Sub-navigation Switcher */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          marginBottom: 18
        }}
      >
        <div>
          <h1 style={{ fontSize: "clamp(22px, 3vw, 28px)", fontWeight: 800, letterSpacing: "-0.6px", color: "var(--tx)", lineHeight: 1.15 }}>
            AI Agent
          </h1>
          <p style={{ fontSize: 13, color: "var(--txs)", marginTop: 4 }}>
            Execute real actions on your habits, workouts, and theme locally in your browser.
          </p>
        </div>

        <div
          style={{
            display: "inline-flex",
            gap: 4,
            padding: 4,
            borderRadius: 999,
            background: "var(--bgr)",
            border: "1px solid var(--bd)",
            flexWrap: "wrap"
          }}
        >
          {[
            { id: "runner", label: "Live Action Agent", icon: "zap" },
            { id: "builder", label: "Agent Builder", icon: "settings" }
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
    </div>
  );
}
