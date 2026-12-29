import React, { useState } from "react";
import { APP_CONFIG } from "../../config/appConfig";
import Icon from "../common/Icon";

export default function WellnessQuiz({ onComplete, onSkip, speak, voiceEnabled }) {
  const intakeSteps = APP_CONFIG.wellness.quizSteps;
  const triviaSteps = APP_CONFIG.wellness.lifeTipsQuiz;
  const totalSteps = intakeSteps.length + triviaSteps.length;

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [triviaPicks, setTriviaPicks] = useState({});
  const [revealed, setRevealed] = useState({});

  const isIntake = stepIdx < intakeSteps.length;
  const progressPct = Math.round(((stepIdx + 1) / totalSteps) * 100);
  const currentIntake = isIntake ? intakeSteps[stepIdx] : null;
  const currentTrivia = !isIntake ? triviaSteps[stepIdx - intakeSteps.length] : null;

  const triviaScore = triviaSteps.reduce((sum, q) => sum + (triviaPicks[q.id] === q.correct ? 1 : 0), 0);

  const askCurrentAloud = () => {
    if (!speak) return;
    const text = isIntake
      ? `${currentIntake.prompt} Options: ${currentIntake.options.map((o) => o.label).join(", ")}.`
      : `${currentTrivia.question}`;
    speak(text);
  };

  const canContinue = isIntake
    ? !!answers[currentIntake.id]
    : !!triviaPicks[currentTrivia.id];

  const handleContinue = () => {
    if (stepIdx < totalSteps - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      if (voiceEnabled && speak) {
        const nextPrompt =
          nextIdx < intakeSteps.length
            ? intakeSteps[nextIdx].prompt
            : triviaSteps[nextIdx - intakeSteps.length].question;
        speak(nextPrompt);
      }
    } else {
      onComplete({ answers, triviaScore, triviaTotal: triviaSteps.length, completedAt: new Date().toISOString() });
    }
  };

  const handlePickTrivia = (qId, optId) => {
    setTriviaPicks((prev) => ({ ...prev, [qId]: optId }));
    setRevealed((prev) => ({ ...prev, [qId]: true }));
  };

  return (
    <div
      className="fh-ocean-card"
      style={{
        borderRadius: 26,
        padding: "22px 24px 28px",
        color: "#fff",
        maxWidth: 640,
        margin: "0 auto",
        minHeight: 540,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: "0 20px 60px rgba(2, 132, 199, 0.34)"
      }}
    >
      {/* Top Bar: Back + Progress Line + Skip (matches Images 4 & 5) */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
          <button
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            disabled={stepIdx === 0}
            aria-label="Previous question"
            style={{
              background: "transparent",
              border: "none",
              color: stepIdx === 0 ? "rgba(255,255,255,0.35)" : "#fff",
              cursor: stepIdx === 0 ? "default" : "pointer",
              padding: 4,
              display: "flex"
            }}
          >
            <Icon name="chevronLeft" size={22} strokeWidth={2.5} />
          </button>

          <div style={{ flex: 1, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.28)", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                background: "#ffffff",
                borderRadius: 999,
                transition: "width 0.38s cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            />
          </div>

          <button
            onClick={onSkip}
            style={{
              background: "transparent",
              border: "none",
              color: "rgba(255,255,255,0.88)",
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: 0.6,
              cursor: "pointer"
            }}
          >
            SKIP
          </button>
        </div>

        {/* Badge + Voice Ask Button */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 10, flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.86)",
              background: "rgba(255,255,255,0.16)",
              padding: "4px 10px",
              borderRadius: 999
            }}
          >
            {isIntake
              ? `Check-In ${stepIdx + 1}/${intakeSteps.length}`
              : `Life Tips Quiz ${stepIdx - intakeSteps.length + 1}/${triviaSteps.length} · Score ${triviaScore}`}
          </span>

          <button
            onClick={askCurrentAloud}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 11px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.35)",
              background: "rgba(255,255,255,0.14)",
              color: "#fff",
              fontSize: 11.5,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            <Icon name="volume" size={13} /> Ask Aloud
          </button>
        </div>

        {/* Question Title */}
        <div
          key={`q-${stepIdx}`}
          className="ht-up"
          style={{
            fontSize: "clamp(22px, 3.6vw, 29px)",
            fontWeight: 800,
            textAlign: "center",
            lineHeight: 1.24,
            margin: "12px 0 26px",
            letterSpacing: "-0.4px"
          }}
        >
          {isIntake ? currentIntake.prompt : currentTrivia.question}
        </div>

        {/* Option Pills (faithful to Images 4 & 5) */}
        <div key={`opts-${stepIdx}`} className="ht-up" style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          {isIntake
            ? currentIntake.options.map((opt) => {
                const selected = answers[currentIntake.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentIntake.id]: opt.value }))}
                    style={{
                      width: "100%",
                      padding: "16px 20px",
                      borderRadius: 16,
                      border: selected ? "2px solid #ffffff" : "1.5px solid rgba(255,255,255,0.42)",
                      background: selected ? "#ffffff" : "rgba(255,255,255,0.08)",
                      color: selected ? "#0284c7" : "#ffffff",
                      fontSize: 15.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                      transform: selected ? "scale(1.015)" : "scale(1)"
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })
            : currentTrivia.options.map((opt) => {
                const picked = triviaPicks[currentTrivia.id] === opt.id;
                const isRevealed = !!revealed[currentTrivia.id];
                const isRight = opt.id === currentTrivia.correct;
                const bg = isRevealed
                  ? isRight
                    ? "#10b981"
                    : picked
                    ? "rgba(244,63,94,0.85)"
                    : "rgba(255,255,255,0.08)"
                  : picked
                  ? "#ffffff"
                  : "rgba(255,255,255,0.08)";
                return (
                  <button
                    key={opt.id}
                    onClick={() => handlePickTrivia(currentTrivia.id, opt.id)}
                    style={{
                      width: "100%",
                      padding: "15px 18px",
                      borderRadius: 16,
                      border: isRevealed && isRight ? "2px solid #d1fae5" : "1.5px solid rgba(255,255,255,0.42)",
                      background: bg,
                      color: "#ffffff",
                      fontSize: 14.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      textAlign: "left",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      transition: "all 0.2s ease"
                    }}
                  >
                    <span>{opt.text}</span>
                    {isRevealed && isRight && <Icon name="check" size={16} strokeWidth={3} />}
                  </button>
                );
              })}
        </div>

        {/* Life Tip explanation after answering trivia */}
        {!isIntake && revealed[currentTrivia.id] && (
          <div
            className="ht-in"
            style={{
              marginTop: 14,
              padding: "12px 14px",
              borderRadius: 14,
              background: "rgba(0,0,0,0.22)",
              border: "1px solid rgba(255,255,255,0.25)",
              fontSize: 13,
              lineHeight: 1.5
            }}
          >
            <strong>
              {triviaPicks[currentTrivia.id] === currentTrivia.correct ? "Correct! " : "Life Tip: "}
            </strong>
            {currentTrivia.tip}
          </div>
        )}
      </div>

      {/* Bottom Continue CTA (matches Images 4 & 5) */}
      <button
        onClick={handleContinue}
        disabled={!canContinue}
        style={{
          marginTop: 26,
          width: "100%",
          padding: "15px 24px",
          borderRadius: 999,
          border: "none",
          background: canContinue ? "#ffffff" : "rgba(0,0,0,0.22)",
          color: canContinue ? "#0284c7" : "rgba(255,255,255,0.48)",
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: 0.7,
          cursor: canContinue ? "pointer" : "not-allowed",
          transition: "all 0.22s ease"
        }}
      >
        {stepIdx === totalSteps - 1 ? "ANALYZE MY SCORE" : "CONTINUE"}
      </button>
    </div>
  );
}
