import { useRef, useEffect } from "react";
import { Md } from "./Markdown.jsx";
import { GOALS, LEVELS, ACTIVITIES } from "../utils.js";
import { useState } from "react";

/* ── Avatar ─────────────────────────────────────────── */
export function Avatar({ bot }) {
  return (
    <div style={{
      width: 36, height: 36, borderRadius: 12, flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
      background: bot
        ? "linear-gradient(135deg,#8b5cf6,#6d28d9)"
        : "linear-gradient(135deg,#10b981,#059669)",
      boxShadow: bot
        ? "0 4px 14px rgba(139,92,246,.4)"
        : "0 4px 14px rgba(16,185,129,.3)",
    }}>
      {bot ? "✨" : "🧑"}
    </div>
  );
}

/* ── Chat bubble ────────────────────────────────────── */
export function Bubble({ msg, isNew }) {
  const u = msg.role === "user";
  return (
    <div style={{
      display: "flex", flexDirection: u ? "row-reverse" : "row",
      gap: 10, marginBottom: 16, alignItems: "flex-end",
      animation: isNew ? "popIn .4s cubic-bezier(.34,1.56,.64,1) both" : "none",
    }}>
      <Avatar bot={!u} />
      <div style={{
        maxWidth: "78%", padding: "13px 16px",
        borderRadius: u ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
        background: u ? "linear-gradient(135deg,#8b5cf6,#6d28d9)" : "rgba(255,255,255,.04)",
        border: u ? "none" : "1px solid rgba(139,92,246,.15)",
        color: u ? "#fff" : "#e8eaf6",
        boxShadow: u ? "0 4px 20px rgba(139,92,246,.3)" : "0 2px 12px rgba(0,0,0,.3)",
      }}>
        {u
          ? <span style={{ fontWeight: 600, fontSize: 14 }}>{msg.text}</span>
          : <Md text={msg.text} />}
      </div>
    </div>
  );
}

/* ── Typing dots ─────────────────────────────────────── */
export function Typing() {
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-end" }}>
      <Avatar bot />
      <div style={{
        padding: "14px 18px", borderRadius: "4px 18px 18px 18px",
        background: "rgba(255,255,255,.04)", border: "1px solid rgba(139,92,246,.15)",
        display: "flex", gap: 6,
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6",
            animation: `dot3 1.1s ease-in-out ${i * .18}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}

/* ── A2A pipeline status ─────────────────────────────── */
export function AgentStatus({ stage }) {
  if (!stage) return null;
  const steps = [
    { k: "safety",   icon: "🛡️", label: "Safety Agent"   },
    { k: "workout",  icon: "🏋️", label: "Workout Agent"  },
    { k: "diet",     icon: "🥗",  label: "Diet Agent"     },
    { k: "done",     icon: "✅",  label: "Complete"       },
    { k: "fallback", icon: "📚",  label: "Local KB (rate limit)" },
  ];
  const idx = steps.findIndex(s => s.k === stage);
  return (
    <div style={{
      marginLeft: 46, marginBottom: 12, padding: "12px 14px",
      borderRadius: 14, background: "rgba(139,92,246,.06)",
      border: "1px solid rgba(139,92,246,.2)", animation: "fadeUp .3s ease",
    }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#8b5cf6", letterSpacing: "1.2px", marginBottom: 8 }}>
        A2A PIPELINE RUNNING
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {steps.slice(0, stage === "fallback" ? 5 : 4).map((s, i) => {
          const done = i < idx, active = s.k === stage;
          return (
            <div key={s.k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 24, height: 24, borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
                background: done ? "rgba(74,222,128,.15)" : active ? "rgba(139,92,246,.2)" : "rgba(255,255,255,.04)",
                border: `1px solid ${done ? "rgba(74,222,128,.4)" : active ? "rgba(139,92,246,.5)" : "rgba(255,255,255,.07)"}`,
                transition: "all .3s",
              }}>
                {done ? "✓" : s.icon}
              </div>
              <span style={{
                fontSize: 12, fontWeight: done ? 600 : active ? 700 : 400,
                color: done ? "#4ade80" : active ? "#a78bfa" : "rgba(232,234,246,.3)",
                transition: "color .3s",
              }}>
                {s.label}
              </span>
              {active && (
                <div style={{
                  width: 16, height: 4, borderRadius: 2,
                  background: "linear-gradient(90deg,#8b5cf6,#6d28d9)",
                  backgroundSize: "200% auto",
                  animation: "flow 1.2s linear infinite",
                  marginLeft: 4,
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Goal cards ─────────────────────────────────────── */
export function GoalCards({ onPick }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginLeft: 46, marginBottom: 8, animation: "fadeUp .3s ease" }}>
      {GOALS.map(g => (
        <button key={g.v} onClick={() => onPick(g.v)} style={{
          padding: "12px 10px", borderRadius: 14,
          border: "1px solid rgba(139,92,246,.2)",
          background: "rgba(139,92,246,.06)", cursor: "pointer",
          textAlign: "left", transition: "all .2s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,92,246,.18)"; e.currentTarget.style.borderColor = "rgba(139,92,246,.6)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(139,92,246,.06)"; e.currentTarget.style.borderColor = "rgba(139,92,246,.2)"; e.currentTarget.style.transform = ""; }}>
          <div style={{ fontSize: 24, marginBottom: 4 }}>{g.e}</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#c4b5fd" }}>{g.v}</div>
          <div style={{ fontSize: 11, color: "rgba(232,234,246,.4)", marginTop: 1 }}>{g.d}</div>
        </button>
      ))}
    </div>
  );
}

/* ── Level cards ─────────────────────────────────────── */
export function LevelCards({ onPick }) {
  return (
    <div style={{ display: "flex", gap: 8, marginLeft: 46, marginBottom: 8, animation: "fadeUp .3s ease" }}>
      {LEVELS.map(l => (
        <button key={l.v} onClick={() => onPick(l.v)} style={{
          flex: 1, padding: "12px 8px", borderRadius: 14,
          border: "1px solid rgba(139,92,246,.2)",
          background: "rgba(139,92,246,.06)", cursor: "pointer",
          textAlign: "center", transition: "all .2s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,92,246,.18)"; e.currentTarget.style.borderColor = "rgba(139,92,246,.6)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(139,92,246,.06)"; e.currentTarget.style.borderColor = "rgba(139,92,246,.2)"; e.currentTarget.style.transform = ""; }}>
          <div style={{ fontSize: 24, marginBottom: 4 }}>{l.e}</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#c4b5fd" }}>{l.v}</div>
          <div style={{ fontSize: 11, color: "rgba(232,234,246,.4)", marginTop: 1 }}>{l.d}</div>
        </button>
      ))}
    </div>
  );
}

/* ── Activity picker (multi-select) ─────────────────── */
export function ActivityPicker({ onConfirm }) {
  const [sel, setSel] = useState([]);
  const toggle = v => setSel(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);
  return (
    <div style={{ marginLeft: 46, marginBottom: 8, animation: "fadeUp .3s ease" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 7, marginBottom: 10 }}>
        {ACTIVITIES.map(a => {
          const on = sel.includes(a.v);
          return (
            <button key={a.v} onClick={() => toggle(a.v)} style={{
              padding: "10px 6px", borderRadius: 12,
              border: `1px solid ${on ? "rgba(139,92,246,.6)" : "rgba(139,92,246,.2)"}`,
              background: on ? "rgba(139,92,246,.22)" : "rgba(139,92,246,.05)",
              cursor: "pointer", textAlign: "center", transition: "all .18s",
            }}>
              <div style={{ fontSize: 20, marginBottom: 3 }}>{a.e}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: on ? "#c4b5fd" : "rgba(232,234,246,.45)", lineHeight: 1.3 }}>
                {a.v.split("/")[0].trim()}
              </div>
            </button>
          );
        })}
      </div>
      {sel.length > 0 && (
        <button onClick={() => onConfirm(sel)} style={{
          width: "100%", padding: "11px", borderRadius: 12, border: "none",
          background: "linear-gradient(135deg,#8b5cf6,#6d28d9)", color: "#fff",
          fontSize: 13, fontWeight: 700, cursor: "pointer",
          boxShadow: "0 4px 16px rgba(139,92,246,.45)", transition: "all .2s",
        }}
          onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
          onMouseLeave={e => e.currentTarget.style.transform = ""}>
          Confirm {sel.length} {sel.length === 1 ? "activity" : "activities"} →
        </button>
      )}
    </div>
  );
}

/* ── Input bar ──────────────────────────────────────── */
export function InputBar({ value, onChange, onSend, disabled, placeholder }) {
  return (
    <div style={{ padding: "10px 14px 16px", flexShrink: 0 }}>
      <div style={{
        display: "flex", gap: 8, alignItems: "center",
        background: "rgba(255,255,255,.04)", borderRadius: 50,
        border: "1px solid rgba(139,92,246,.18)", padding: "5px 5px 5px 18px",
        transition: "border-color .2s",
      }}
        onFocusCapture={e => e.currentTarget.style.borderColor = "rgba(139,92,246,.6)"}
        onBlurCapture={e => e.currentTarget.style.borderColor = "rgba(139,92,246,.18)"}>
        <input
          value={value}
          onChange={onChange}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !disabled) { e.preventDefault(); onSend(); } }}
          placeholder={disabled ? "Working on your plan…" : placeholder || "Type here…"}
          disabled={disabled}
          style={{ flex: 1, background: "transparent", border: "none", color: "#e8eaf6", fontSize: 14, lineHeight: "24px" }}
        />
        <button
          onClick={onSend}
          disabled={!value.trim() || disabled}
          style={{
            width: 40, height: 40, borderRadius: "50%", border: "none",
            flexShrink: 0, fontSize: 16, transition: "all .18s",
            background: value.trim() && !disabled ? "linear-gradient(135deg,#8b5cf6,#6d28d9)" : "rgba(255,255,255,.06)",
            color: value.trim() && !disabled ? "#fff" : "rgba(232,234,246,.3)",
            boxShadow: value.trim() && !disabled ? "0 4px 14px rgba(139,92,246,.5)" : "none",
            cursor: !value.trim() || disabled ? "not-allowed" : "pointer",
          }}>
          ➤
        </button>
      </div>
    </div>
  );
}

/* ── Full Chat Tab ───────────────────────────────────── */
export function ChatTab({
  msgs, typing, agentStage, showUI,
  input, setInput, onSend, onPdf,
  step, onChip, STEPS,
}) {
  const bottomRef = useRef(null);
  const fileRef   = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length, typing, agentStage, showUI]);

  const placeholder =
    step === STEPS.NAME        ? "Enter your name…" :
    step === STEPS.AGE         ? "Enter your age…" :
    step === STEPS.BODY        ? "e.g.  170  68   (height cm, weight kg)" :
    step === STEPS.CONDITIONS  ? "Any conditions / medications? (or type 'none')" :
    step === STEPS.CHAT        ? "Ask Health Mantra anything…" : "";

  const showInput = ![STEPS.GOAL, STEPS.LEVEL, STEPS.ACTIVITIES].includes(step) || step === STEPS.CHAT;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px 8px" }}>
        {msgs.map((m, i) => <Bubble key={i} msg={m} isNew={i === msgs.length - 1} />)}
        {typing && <><Typing /><AgentStatus stage={agentStage} /></>}
        {showUI === "goals"      && !typing && <GoalCards      onPick={v => onChip(v)} />}
        {showUI === "levels"     && !typing && <LevelCards     onPick={v => onChip(v)} />}
        {showUI === "activities" && !typing && <ActivityPicker onConfirm={v => onChip(v)} />}
        <div ref={bottomRef} />
      </div>

      {/* PDF upload (only in chat mode) */}
      {step === STEPS.CHAT && (
        <div style={{ flexShrink: 0, padding: "6px 14px 0", borderTop: "1px solid rgba(139,92,246,.08)" }}>
          <button onClick={() => fileRef.current?.click()} style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: 22,
            background: "rgba(56,189,248,.07)", border: "1px solid rgba(56,189,248,.25)",
            color: "#38bdf8", fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all .18s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(56,189,248,.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(56,189,248,.07)"}>
            📄 Upload Health Report (PDF / Image)
          </button>
          <input ref={fileRef} type="file" accept=".pdf,image/*" style={{ display: "none" }} onChange={onPdf} />
        </div>
      )}

      {/* Input bar */}
      {showInput && (
        <InputBar
          value={input}
          onChange={e => setInput(e.target.value)}
          onSend={onSend}
          disabled={typing}
          placeholder={placeholder}
        />
      )}

      {!showInput && !typing && step !== STEPS.CHAT && (
        <div style={{ padding: "6px 14px 12px", textAlign: "center", fontSize: 12, color: "rgba(232,234,246,.3)" }}>
          Select an option above to continue 👆
        </div>
      )}
    </div>
  );
}
