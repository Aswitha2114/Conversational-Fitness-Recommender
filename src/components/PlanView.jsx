import { useState } from "react";
import { DAYS, getStyle, ytURL } from "../utils.js";

export function PlanView({ plan, checks, setChecks, weekNum }) {
  const [openDay, setOpenDay] = useState(null);

  if (!plan) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 32, textAlign: "center" }}>
        <div style={{ fontSize: 52 }}>📅</div>
        <div style={{ color: "rgba(232,234,246,.4)", fontSize: 15, lineHeight: 1.8 }}>
          Complete your onboarding in Chat<br />to get your 7-day workout plan
        </div>
      </div>
    );
  }

  const days = DAYS.filter(d => plan[d]);
  const done = days.filter(d => checks[d]).length;
  const pct  = days.length ? Math.round((done / days.length) * 100) : 0;

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "16px 14px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#fff" }}>
          Week {weekNum} Plan
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: pct >= 80 ? "#4ade80" : pct >= 50 ? "#fbbf24" : "rgba(232,234,246,.4)" }}>
          {done}/{days.length} · {pct}%
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 5, background: "rgba(255,255,255,.06)", borderRadius: 4, marginBottom: 18, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`,
          background: `linear-gradient(90deg,${pct >= 80 ? "#4ade80" : "#8b5cf6"},#6d28d9)`,
          borderRadius: 4, transition: "width .7s ease",
        }} />
      </div>

      {/* Day cards */}
      {days.map(day => {
        const d      = plan[day] || {};
        const st     = getStyle(d.type);
        const isDone = !!checks[day];
        const isOpen = openDay === day;

        return (
          <div key={day} style={{
            marginBottom: 10, borderRadius: 16,
            border: `1px solid ${isOpen ? st.c : "rgba(255,255,255,.07)"}`,
            background: isDone ? st.bg : "rgba(255,255,255,.025)",
            overflow: "hidden", transition: "all .22s",
          }}>
            {/* Row */}
            <div onClick={() => setOpenDay(isOpen ? null : day)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px", cursor: "pointer", userSelect: "none" }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                background: st.bg, border: `1px solid ${st.c}30`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
              }}>{st.e}</div>

              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: "#fff" }}>{day}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 2, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: st.c, letterSpacing: ".6px" }}>{(d.type || "").toUpperCase()}</span>
                  {d.duration   && <span style={{ fontSize: 11, color: "rgba(232,234,246,.35)" }}>· {d.duration}</span>}
                  {d.intensity && d.intensity !== "None" &&
                    <span style={{ fontSize: 11, color: "rgba(232,234,246,.35)" }}>· {d.intensity}</span>}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={e => { e.stopPropagation(); setChecks(p => ({ ...p, [day]: !p[day] })); }} style={{
                  padding: "5px 12px", borderRadius: 20, border: "none",
                  fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all .18s",
                  background: isDone ? "rgba(74,222,128,.2)" : "rgba(255,255,255,.07)",
                  color:      isDone ? "#4ade80"             : "rgba(232,234,246,.4)",
                  boxShadow:  isDone ? "0 2px 10px rgba(74,222,128,.25)" : "none",
                }}>
                  {isDone ? "✓ Done" : "Mark"}
                </button>
                <span style={{
                  color: "rgba(232,234,246,.3)", fontSize: 13, display: "inline-block",
                  transform: isOpen ? "rotate(180deg)" : "", transition: "transform .2s",
                }}>▼</span>
              </div>
            </div>

            {/* Expanded detail */}
            {isOpen && (
              <div style={{ padding: "0 14px 14px", borderTop: "1px solid rgba(255,255,255,.05)" }}>
                {d.warmup && (
                  <div style={{ margin: "12px 0 8px", padding: "10px 14px", borderRadius: 10, background: "rgba(251,191,36,.07)", border: "1px solid rgba(251,191,36,.2)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#fbbf24", letterSpacing: "1.2px", marginBottom: 3 }}>🔥 WARM-UP</div>
                    <div style={{ fontSize: 13, color: "rgba(232,234,246,.75)" }}>{d.warmup}</div>
                  </div>
                )}

                <div style={{ fontSize: 10, fontWeight: 800, color: "rgba(232,234,246,.3)", letterSpacing: "1.2px", margin: "12px 0 8px" }}>
                  EXERCISES
                </div>

                {(d.exercises || []).map((ex, i) => (
                  <div key={i} style={{ marginBottom: 8, padding: "12px 14px", borderRadius: 12, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.05)" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, fontFamily: "'Syne',sans-serif" }}>{ex.name}</div>
                        <div style={{ fontSize: 12, color: "rgba(232,234,246,.5)", marginTop: 2 }}>{ex.sets}</div>
                        {ex.tip && <div style={{ fontSize: 12, color: st.c, marginTop: 4 }}>💡 {ex.tip}</div>}
                      </div>
                      <a
                        href={ytURL(ex.yt)}
                        target="_blank" rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{
                          display: "inline-flex", alignItems: "center", gap: 4,
                          padding: "6px 12px", borderRadius: 8, flexShrink: 0,
                          background: "rgba(239,68,68,.12)", border: "1px solid rgba(239,68,68,.3)",
                          color: "#f87171", fontSize: 11, fontWeight: 700,
                          cursor: "pointer", transition: "all .18s", whiteSpace: "nowrap",
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,.25)"}
                        onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,.12)"}>
                        ▶ Watch
                      </a>
                    </div>
                  </div>
                ))}

                {d.cooldown && (
                  <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(56,189,248,.06)", border: "1px solid rgba(56,189,248,.18)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#38bdf8", letterSpacing: "1.2px", marginBottom: 3 }}>❄️ COOL-DOWN</div>
                    <div style={{ fontSize: 13, color: "rgba(232,234,246,.75)" }}>{d.cooldown}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
