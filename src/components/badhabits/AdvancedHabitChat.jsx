import React, { useState, useRef, useEffect } from "react";
import { generateHabitChatReply } from "../../utils/badHabitUtils";
import { timeAgo } from "../../utils/dateUtils";
import Icon from "../common/Icon";

export default function AdvancedHabitChat({
  me,
  badHabits,
  currency,
  habits,
  nutrition,
  healthcare,
  fitness,
  personalMsgs,
  publicMsgs,
  onSendPersonalMsg,
  onSendPublicMsg,
  onClearPersonalChat,
  onExecuteChatAction,
  notify
}) {
  const [chatMode, setChatMode] = useState("personal"); // "personal" | "public"
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [aiAssistPublic, setAiAssistPublic] = useState(true);
  const endRef = useRef(null);

  const msgs = chatMode === "personal" ? personalMsgs : publicMsgs;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length, chatMode]);

  const sendMessage = (raw) => {
    const text = (raw || input).trim();
    if (!text || thinking) return;
    setInput("");

    const userMsg = {
      id: `m-${Date.now()}`,
      role: "user",
      author: me?.name || "Belintan B.",
      avatar: me?.avatar || "🏆",
      text,
      ts: new Date().toISOString()
    };

    const shouldAiReply =
      chatMode === "personal" || aiAssistPublic || /@ai/i.test(text);

    if (chatMode === "personal") {
      onSendPersonalMsg(userMsg);
    } else {
      onSendPublicMsg(userMsg);
    }

    if (!shouldAiReply) return;

    setThinking(true);
    setTimeout(() => {
      const reply = generateHabitChatReply(text, chatMode, {
        badHabits,
        currency,
        habits,
        nutrition,
        healthcare,
        fitness
      });

      if (reply.action && chatMode === "personal") {
        onExecuteChatAction?.(reply.action);
      }

      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: "ai",
        author: chatMode === "personal" ? "Habitrackzz Personal AI" : "AI Room Coach",
        avatar: "🤖",
        text: reply.text,
        tier: reply.tier,
        suggestions: reply.suggestions || [],
        ts: new Date().toISOString()
      };

      if (chatMode === "personal") {
        onSendPersonalMsg(aiMsg);
      } else {
        onSendPublicMsg(aiMsg);
      }
      setThinking(false);
    }, 420);
  };

  const shareToPublic = (msg) => {
    onSendPublicMsg({
      id: `share-${Date.now()}`,
      role: "user",
      author: me?.name || "Belintan B.",
      avatar: me?.avatar || "🏆",
      text: msg.text,
      tier: msg.tier,
      ts: new Date().toISOString()
    });
    setChatMode("public");
    notify?.("Shared note to Public Preview Room!");
  };

  const quickPrompts =
    chatMode === "personal"
      ? [
          "Calculate my bad habit risk",
          "How much money am I losing?",
          "Build a quit & replace plan",
          "Check my BMI and macros"
        ]
      : [
          "Starting 7 clean days on sugar drinks!",
          "@AI tips for late-night scrolling",
          "@AI how to stay consistent at the gym"
        ];

  return (
    <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: 12, height: "100%", minHeight: 500 }}>
      {/* Dual-Mode Switcher: Personal Private AI vs Public AI-Assisted Room */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "inline-flex", background: "var(--bgr)", padding: 4, borderRadius: 999, border: "1px solid var(--bd)" }}>
          {[
            { id: "personal", label: "Personal AI (Private)" },
            { id: "public", label: "Public AI Room" }
          ].map((m) => {
            const active = chatMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setChatMode(m.id)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: "none",
                  background: active
                    ? m.id === "personal"
                      ? "linear-gradient(135deg, #7c3aed, #8b5cf6)"
                      : "linear-gradient(135deg, #0284c7, #10b981)"
                    : "transparent",
                  color: active ? "#fff" : "var(--txs)",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {chatMode === "public" ? (
            <button
              onClick={() => setAiAssistPublic((v) => !v)}
              className="ht-badge"
              style={{
                cursor: "pointer",
                border: "none",
                background: aiAssistPublic ? "rgba(16,185,129,0.2)" : "var(--bgr)",
                color: aiAssistPublic ? "#10b981" : "var(--txm)"
              }}
            >
              AI Assist {aiAssistPublic ? "ON" : "Mention Only"}
            </button>
          ) : (
            <button onClick={onClearPersonalChat} className="ht-btn sm" style={{ fontSize: 11, padding: "4px 10px" }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Honest Privacy / Storage Notice */}
      <div
        style={{
          fontSize: 11,
          color: "var(--txm)",
          padding: "7px 11px",
          borderRadius: 10,
          background: "var(--bgr)",
          border: "1px solid var(--bd)"
        }}
      >
        {chatMode === "personal"
          ? "🔒 Private local AI assistant — analyzes your live habits, bad habits, macros & vitals directly in your browser."
          : "🌍 Local Public Preview Room — share accountability posts & get AI Coach replies (stored in browser localStorage)."}
      </div>

      {/* Messages Feed */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, maxHeight: 340, paddingRight: 4 }}>
        {msgs.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className="ht-up"
              style={{
                alignSelf: isUser ? "flex-end" : "flex-start",
                maxWidth: "90%",
                padding: "11px 13px",
                borderRadius: 15,
                background: isUser
                  ? chatMode === "personal"
                    ? "linear-gradient(135deg, #7c3aed, #8b5cf6)"
                    : "linear-gradient(135deg, #0284c7, #0ea5e9)"
                  : "var(--bgr)",
                border: isUser ? "none" : `1px solid ${msg.tier?.color ? `${msg.tier.color}44` : "var(--bd)"}`,
                color: isUser ? "#fff" : "var(--tx)",
                fontSize: 12.8,
                lineHeight: 1.52
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 10.5, fontWeight: 800, opacity: isUser ? 0.9 : 0.85 }}>
                  {msg.avatar ? `${msg.avatar} ` : ""}{msg.author}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {msg.tier && !isUser && (
                    <span
                      className="ht-badge"
                      style={{
                        background: `${msg.tier.color}24`,
                        color: msg.tier.color,
                        fontSize: 9,
                        padding: "1.5px 6px"
                      }}
                    >
                      {msg.tier.label}
                    </span>
                  )}
                  <span style={{ fontSize: 9.5, opacity: 0.7 }}>{timeAgo(msg.ts)}</span>
                </div>
              </div>

              <div>{msg.text}</div>

              {!isUser && chatMode === "personal" && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                  <button
                    onClick={() => shareToPublic(msg)}
                    style={{
                      padding: "3px 8px",
                      borderRadius: 999,
                      border: "1px solid var(--bd)",
                      background: "var(--bgc)",
                      color: "var(--txs)",
                      fontSize: 10,
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Share to Public Room
                  </button>
                  {(msg.suggestions || []).slice(0, 2).map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      style={{
                        padding: "3px 8px",
                        borderRadius: 999,
                        border: "1px solid rgba(139,92,246,0.35)",
                        background: "rgba(139,92,246,0.12)",
                        color: "#c4b5fd",
                        fontSize: 10,
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {thinking && (
          <div style={{ alignSelf: "flex-start", padding: "8px 14px", borderRadius: 12, background: "var(--bgr)", fontSize: 12, color: "var(--txm)", animation: "htPulse 1.1s infinite" }}>
            AI Coach analyzing your metrics...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {quickPrompts.map((p) => (
          <button
            key={p}
            onClick={() => sendMessage(p)}
            style={{
              padding: "5px 10px",
              borderRadius: 999,
              border: "1px solid var(--bd)",
              background: "var(--bgr)",
              color: "var(--txs)",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        style={{ display: "flex", gap: 8 }}
      >
        <input
          className="ht-inp"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            chatMode === "personal"
              ? 'Ask AI: "Cut Scrolling by 50%" or "How much money am I losing?"'
              : "Post an accountability update or tag @AI for advice..."
          }
        />
        <button type="submit" disabled={thinking || !input.trim()} className="ht-btn pr" style={{ flexShrink: 0 }}>
          <Icon name="send" size={14} /> Send
        </button>
      </form>
    </div>
  );
}
