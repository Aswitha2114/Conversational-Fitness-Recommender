import { TODAY } from "../utils.js";
import { KG_NODES } from "../knowledgeGraph.js";

const FEATURES = [
  "🔬 KG-RAG Graph Engine",
  "🤖 A2A Multi-Agent",
  "📚 Local KB Fallback",
  "⚡ Rate-Limit Proof",
  "📅 7-Day Schedules",
  "💃 10+ Activity Types",
  "▶ YouTube Workouts",
  "📊 PDF Export",
  "🚫 Zero Hallucinations",
];

export function Splash({ onStart }) {
  return (
    <div style={{
      minHeight: "100vh", background: "#0a0b14",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "32px 20px", position: "relative", overflow: "hidden",
    }}>
      {/* Ambient background */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(139,92,246,.07) 0%,transparent 65%)", top: -200, left: -200 }} />
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(16,185,129,.05) 0%,transparent 65%)", bottom: -150, right: -100 }} />
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: .025 }} viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 20 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="600" stroke="#8b5cf6" strokeWidth=".5" />)}
          {Array.from({ length: 16 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 40} x2="800" y2={i * 40} stroke="#8b5cf6" strokeWidth=".5" />)}
        </svg>
      </div>

      <div style={{ textAlign: "center", zIndex: 1, maxWidth: 520, animation: "fadeUp .8s ease" }}>
        {/* Logo */}
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 80, height: 80, borderRadius: 24,
          background: "linear-gradient(135deg,#8b5cf6,#6d28d9)",
          boxShadow: "0 12px 40px rgba(139,92,246,.5)",
          marginBottom: 20, animation: "floatY 4s ease-in-out infinite", fontSize: 36,
        }}>✨</div>

        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "clamp(40px,10vw,64px)", fontWeight: 800, color: "#fff", lineHeight: 1, marginBottom: 6 }}>
          Health Mantra
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "5px", color: "#8b5cf6", marginBottom: 6 }}>
          AI FITNESS COACH
        </div>
        <div style={{ fontSize: 11, color: "rgba(139,92,246,.5)", fontWeight: 600, letterSpacing: "2px", marginBottom: 10 }}>
          KG-RAG · A2A AGENTS · LOCAL FALLBACK
        </div>
        <div style={{ fontSize: 11, color: "rgba(232,234,246,.25)", marginBottom: 28 }}>
          {Object.keys(KG_NODES).length} Knowledge Graph nodes · Zero hallucinations
        </div>

        <p style={{ fontSize: 15, color: "rgba(232,234,246,.5)", lineHeight: 1.85, marginBottom: 36 }}>
          Step-by-step AI coach with Knowledge Graph retrieval + A2A multi-agent pipeline.
          Works even when rate-limited — local fallback ensures you always get a complete, accurate plan.
        </p>

        {/* Feature chips */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginBottom: 44 }}>
          {FEATURES.map(f => (
            <div key={f} style={{ padding: "6px 13px", borderRadius: 22, background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.2)", color: "rgba(232,234,246,.6)", fontSize: 12, fontWeight: 600 }}>
              {f}
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={onStart}
          style={{
            padding: "16px 56px", borderRadius: 50,
            border: "2px solid rgba(139,92,246,.6)",
            background: "linear-gradient(135deg,#8b5cf6,#6d28d9)",
            color: "#fff", fontSize: 16, fontWeight: 800, cursor: "pointer",
            fontFamily: "'Syne',sans-serif", letterSpacing: "2px",
            boxShadow: "0 8px 36px rgba(139,92,246,.5)", transition: "all .2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px) scale(1.03)"; e.currentTarget.style.boxShadow = "0 14px 50px rgba(139,92,246,.65)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 8px 36px rgba(139,92,246,.5)"; }}>
          Start My Journey →
        </button>

        <div style={{ marginTop: 18, fontSize: 12, color: "rgba(232,234,246,.2)" }}>{TODAY}</div>
      </div>
    </div>
  );
}
