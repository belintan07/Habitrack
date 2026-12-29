import React, { useState, useEffect, useRef } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import { planAgentAction } from "../../utils/agentEngine";
import Icon from "../common/Icon";

const TRAINER_QUESTIONS = [
  {
    id: "focus",
    text: "Hey athlete! I'm Coach Nova, your gym and discipline trainer. What's our main mission today — Strength Training, Stress Reset, Fat Loss, or Mobility?",
    replies: ["Start Leg Day workout", "Start breath checker", "Log 2000 steps", "Open quiz challenge"]
  },
  {
    id: "energy",
    text: "Check in with your body right now: how are your stress and energy levels — calm waters, bumpy roads, or stormy seas?",
    replies: ["Calm Waters — push hard!", "Bumpy Roads — steady pace", "Stormy Seas — need breath reset", "Open quiz challenge"]
  },
  {
    id: "action",
    text: "Let's lock in one real task right now. Should I log a set of squats, add a habit, complete your daily habits, or set a reminder alarm?",
    replies: ["Finish 1 set of 12 reps 80kg", "Add habit Cold Plunge 5 mins daily", "Complete all habits today", "Set reminder for meditate at 12:30 PM"]
  }
];

export default function VoiceTrainer({
  me,
  habits,
  fitness,
  mode,
  toggleMode,
  agentConfig,
  addHabit,
  logHabit,
  onCompleteAllToday,
  onAddSteps,
  onSelectWorkout,
  onFinishSet,
  setPage,
  onOpenCoachTab,
  onQuickSaveReminder,
  voiceEnabled,
  setVoiceEnabled,
  speak,
  notify
}) {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "trainer",
      text: TRAINER_QUESTIONS[0].text,
      ts: new Date().toISOString()
    }
  ]);
  const [qIdx, setQIdx] = useState(0);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [rate, setRate] = useState(1.03);
  const recognitionRef = useRef(null);
  const listEndRef = useRef(null);

  const hasSpeechRec =
    typeof window !== "undefined" &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    return () => {
      try { recognitionRef.current?.stop(); } catch {}
    };
  }, []);

  const replyTrainer = (text, meta = null) => {
    setMessages((prev) => [
      ...prev,
      { id: `t-${Date.now()}-${Math.random()}`, role: "trainer", text, meta, ts: new Date().toISOString() }
    ]);
    if (voiceEnabled && speak) {
      speak(text, rate);
    }
  };

  const handleUserCommand = (rawText) => {
    const text = rawText.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text, ts: new Date().toISOString() }
    ]);
    setInput("");

    const lower = text.toLowerCase();

    // 1. Direct Coach / Wellness task routing
    if (/(breath|breathe|speedo|stress score|analyzer)/i.test(lower)) {
      onOpenCoachTab("analyzer");
      replyTrainer("Got you! Opening the Speedometer Stress Analyzer and Guided Breath Checker now. Take a slow inhale through your nose.", "Opened Analyzer & Breath Checker");
      return;
    }

    if (/(quiz|life tip|challenge|stress check|questionnaire)/i.test(lower)) {
      onOpenCoachTab("quiz");
      replyTrainer("Let's do it! Starting your Life Tips Quiz Challenge. Tap Ask Aloud anytime if you want me to read each question.", "Opened Quiz Challenge");
      return;
    }

    if (/(remind|alarm|clock)/i.test(lower)) {
      const timeMatch = lower.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);
      let hhmm = "12:30";
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10);
        const m = timeMatch[2];
        const ap = (timeMatch[3] || "").toLowerCase();
        if (ap === "pm" && h < 12) h += 12;
        if (ap === "am" && h === 12) h = 0;
        hhmm = `${String(Math.min(23, h)).padStart(2, "0")}:${m}`;
      }
      const act = lower.includes("gym") || lower.includes("workout")
        ? { id: "workout", label: "Workout / Gym", icon: "💪" }
        : lower.includes("water") || lower.includes("hydrat")
        ? { id: "hydrate", label: "Drink Water", icon: "💧" }
        : lower.includes("sleep")
        ? { id: "sleep", label: "Sleep Wind-Down", icon: "🌙" }
        : lower.includes("read")
        ? { id: "read", label: "Read Book", icon: "📚" }
        : { id: "meditate", label: "Meditate", icon: "🧘" };

      onQuickSaveReminder({
        id: `rem-${Date.now()}`,
        activity: act.id,
        label: act.label,
        icon: act.icon,
        time: hhmm,
        days: ["MO", "TU", "WE", "TH", "FR", "SA", "SU"],
        enabled: true,
        sound: true,
        voice: true
      });
      onOpenCoachTab("reminders");
      replyTrainer(`Reminder locked in for ${act.label} at ${hhmm}! You can also tap Export to Phone Clock to sync it as a native calendar alarm.`, `Reminder saved: ${act.label} @ ${hhmm}`);
      return;
    }

    if (/(calm waters|bumpy roads|stormy seas)/i.test(lower)) {
      const response = lower.includes("stormy")
        ? "I hear you. Let's drop ego lifting today, focus on clean mobility, and run 4-7-8 calm breathing. Opening your Breath Checker."
        : lower.includes("bumpy")
        ? "Steady pace wins championships. Keep rest periods at 60 seconds and hit your hydration target today."
        : "Awesome energy! Let's channel those calm waters into progressive overload on your primary compound lift.";
      if (lower.includes("stormy")) onOpenCoachTab("analyzer");
      replyTrainer(response, "Coach Check-In Recorded");
      return;
    }

    if (/(ask|next question|coach me|check in)/i.test(lower)) {
      const next = (qIdx + 1) % TRAINER_QUESTIONS.length;
      setQIdx(next);
      replyTrainer(TRAINER_QUESTIONS[next].text, `Trainer Question ${next + 1}/${TRAINER_QUESTIONS.length}`);
      return;
    }

    // 2. Delegate real app mutations to our existing deterministic agent engine
    const plan = planAgentAction(text, { habits, fitness, agentConfig, mode });
    if (!plan.blocked) {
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
      replyTrainer(`${plan.summary} Great execution, ${me?.name?.split(" ")[0] || "athlete"}!`, `Tool: ${plan.tool}`);
    } else {
      replyTrainer(plan.summary, "Tool Guardrail");
    }
  };

  const toggleListen = () => {
    if (!hasSpeechRec) {
      notify("Voice mic isn't supported in this browser — type your command below.");
      return;
    }
    if (listening) {
      try { recognitionRef.current?.stop(); } catch {}
      setListening(false);
      return;
    }
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Rec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      notify("Mic input stopped — check microphone permission or type below.");
    };
    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      if (spoken) handleUserCommand(spoken);
    };
    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const currentQuestion = TRAINER_QUESTIONS[qIdx];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 18 }}>
      {/* Trainer Controls & Pulsing Voice Orb */}
      <div
        className="ht-card"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          justifyContent: "space-between",
          padding: "26px 22px",
          background:
            "radial-gradient(circle at 50% 28%, rgba(234,88,12,0.18), transparent 55%), radial-gradient(circle at 80% 85%, rgba(6,182,212,0.14), transparent 50%), var(--bgc)"
        }}
      >
        <div>
          <span className="ht-badge" style={{ background: "rgba(234,88,12,0.18)", color: "#fb923c" }}>
            Coach Nova · Voice Gym Trainer
          </span>
          <div style={{ fontSize: 22, fontWeight: 800, color: "var(--tx)", marginTop: 10, letterSpacing: "-0.4px" }}>
            {listening ? "Listening to you..." : "Speak or Tap a Command"}
          </div>
          <p style={{ fontSize: 12.5, color: "var(--txs)", marginTop: 6, maxWidth: 320 }}>
            I ask trainer check-in questions, coach your breath, log workouts, add habits, and set reminder alarms.
          </p>
        </div>

        {/* Big Animated Mic Button */}
        <div style={{ padding: "24px 0" }}>
          <button
            onClick={toggleListen}
            aria-label={listening ? "Stop voice input" : "Start voice input"}
            className={listening ? "fh-pulse-ring" : ""}
            style={{
              width: 106,
              height: 106,
              borderRadius: "50%",
              border: listening ? "3px solid #22d3ee" : "2px solid rgba(234,88,12,0.55)",
              background: listening
                ? "linear-gradient(135deg, #06b6d4, #0284c7)"
                : "linear-gradient(135deg, #ea580c, #f97316)",
              color: "#fff",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              cursor: "pointer",
              boxShadow: listening
                ? "0 0 42px rgba(6,182,212,0.55)"
                : "0 12px 34px rgba(234,88,12,0.4)",
              transition: "all 0.25s ease"
            }}
          >
            <Icon name={listening ? "mic" : "mic"} size={30} />
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.6 }}>
              {listening ? "LISTENING" : "TAP MIC"}
            </span>
          </button>

          {/* Animated Voice Wave Bars */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, height: 22, marginTop: 14 }}>
            {[10, 18, 12, 22, 14, 19, 10].map((h, i) => (
              <span
                key={i}
                style={{
                  width: 4,
                  height: listening ? h : 6,
                  borderRadius: 999,
                  background: listening ? "#22d3ee" : "rgba(234,88,12,0.45)",
                  transition: "height 0.25s ease",
                  animation: listening ? `htPulse ${0.65 + i * 0.08}s infinite` : "none"
                }}
              />
            ))}
          </div>
        </div>

        {/* Voice Controls */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => setVoiceEnabled((v) => !v)} className="ht-btn sm">
              <Icon name={voiceEnabled ? "volume" : "volumeOff"} size={14} />
              {voiceEnabled ? "Voice Reply On" : "Voice Reply Off"}
            </button>
            <button
              onClick={() => {
                const next = (qIdx + 1) % TRAINER_QUESTIONS.length;
                setQIdx(next);
                replyTrainer(TRAINER_QUESTIONS[next].text, `Question ${next + 1}/${TRAINER_QUESTIONS.length}`);
              }}
              className="ht-btn sm pr"
            >
              Ask Me Next Question
            </button>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", fontSize: 11, color: "var(--txm)" }}>
            <span>Voice Speed</span>
            <input
              type="range"
              min="0.85"
              max="1.25"
              step="0.05"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              style={{ width: 110 }}
            />
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{rate.toFixed(2)}×</span>
          </label>
          {!hasSpeechRec && (
            <div style={{ fontSize: 11, color: "var(--txm)" }}>
              Tip: Chrome &amp; Edge support live microphone input; typing works in every browser.
            </div>
          )}
        </div>
      </div>

      {/* Trainer Chat & Real Task Execution */}
      <div className="ht-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ fontSize: 15.5, fontWeight: 800, color: "var(--tx)", marginBottom: 4 }}>
            Interactive Trainer Session
          </div>
          <div style={{ fontSize: 11.5, color: "var(--txm)", marginBottom: 12 }}>
            Answers trigger real workouts, habits, quiz, breath check &amp; alarm reminders.
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 290, overflowY: "auto", paddingRight: 4 }}>
            {messages.map((m) => (
              <div
                key={m.id}
                className="ht-up"
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "88%",
                  padding: "10px 14px",
                  borderRadius: 14,
                  background:
                    m.role === "user"
                      ? "linear-gradient(135deg, #ea580c, #f97316)"
                      : "var(--bgr)",
                  border: m.role === "user" ? "none" : "1px solid var(--bd)",
                  color: m.role === "user" ? "#fff" : "var(--tx)",
                  fontSize: 13,
                  lineHeight: 1.5
                }}
              >
                <div>{m.text}</div>
                {m.meta && (
                  <div style={{ fontSize: 10, fontWeight: 700, color: m.role === "user" ? "rgba(255,255,255,0.8)" : "#10b981", marginTop: 5 }}>
                    ✓ {m.meta}
                  </div>
                )}
              </div>
            ))}
            <div ref={listEndRef} />
          </div>
        </div>

        {/* Quick Reply Pills */}
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {currentQuestion.replies.map((rep) => (
              <button
                key={rep}
                onClick={() => handleUserCommand(rep)}
                style={{
                  padding: "5px 11px",
                  borderRadius: 999,
                  border: "1px solid var(--bd)",
                  background: "var(--bgr)",
                  color: "var(--txs)",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {rep}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserCommand(input);
            }}
            style={{ display: "flex", gap: 8 }}
          >
            <input
              className="ht-inp"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Type or speak: "Set reminder for meditate at 12:30 PM"'
            />
            <button type="submit" className="ht-btn pr" style={{ flexShrink: 0 }}>
              <Icon name="send" size={14} /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
