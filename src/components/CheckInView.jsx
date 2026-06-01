import { DAYS, getStyle } from "../utils.js";

export function CheckInView({ plan, checks, setChecks, notes, setNotes, onNext, busy, weekNum }) {
  const days  = plan ? DAYS.filter(d => plan[d]) : [];
  const done  = Object.values(checks).filter(Boolean).length;
  const total = days.length || 1;
  const pct   = Math.round((done / total) * 100);
  const sc    = pct >= 80 ? "#4ade80" : pct >= 50 ? "#fbbf24" : "#f87171";
  const r     = 34;
  const circ  = 2 * Math.PI * r;

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "16px 14px 24px" }}>
      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#fff", marginBottom: 4 }}>
        Week {weekNum} Check-in
      </div>
      <div style={{ fontSize: 13, color: "rgba(232,234,246,.4)", marginBottom: 18 }}>
        Mark each workout you completed
      </div>

      {/* Progress ring */}
      <div style={{
        display: "flex", alignItems: "center", gap: 20, padding: 20,
        borderRadius: 18, background: "rgba(255,255,255,.03)",
        border: "1px solid rgba(255,255,255,.07)", marginBottom: 16,
      }}>
        <svg width="90" height="90" viewBox="0 0 90 90" style={{ flexShrink: 0 }}>
          <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="8" />
          <circle cx="45" cy="45" r={r} fill="none" stroke={sc} strokeWidth="8"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct / 100)}
            strokeLinecap="round"
            transform="rotate(-90 45 45)"
            style={{ transition: "stroke-dashoffset .9s ease, stroke .5s" }} />
          <text x="45" y="51" textAnchor="middle" fill={sc} fontSize="17" fontWeight="800" fontFamily="Syne,sans-serif">
            {pct}%
          </text>
        </svg>
        <div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 30, fontWeight: 800, color: "#fff", lineHeight: 1 }}>
            {done}/{days.length}
          </div>
          <div style={{ fontSize: 13, color: "rgba(232,234,246,.45)", marginTop: 2 }}>Days completed</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: sc, marginTop: 6 }}>
            {pct >= 80 ? "🔥 Crushing it!" : pct >= 50 ? "💪 Keep going!" : "⚡ You've got this!"}
          </div>
        </div>
      </div>

      {/* Day toggles */}
      {!plan ? (
        <div style={{ textAlign: "center", color: "rgba(232,234,246,.35)", fontSize: 14, padding: 24 }}>
          Complete onboarding first.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}>
          {days.map(day => {
            const d      = plan[day];
            const st     = getStyle(d.type);
            const isDone = !!checks[day];
            return (
              <div key={day} style={{
                padding: "12px 14px", borderRadius: 14,
                background: isDone ? "rgba(74,222,128,.05)" : "rgba(255,255,255,.025)",
                border: `1px solid ${isDone ? "rgba(74,222,128,.25)" : "rgba(255,255,255,.07)"}`,
                transition: "all .2s",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{st.e}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, fontFamily: "'Syne',sans-serif" }}>{day}</div>
                    <div style={{ fontSize: 12, color: "rgba(232,234,246,.4)" }}>{d.type} · {d.duration}</div>
                  </div>
                  <button
                    onClick={() => setChecks(p => ({ ...p, [day]: !p[day] }))}
                    style={{
                      width: 38, height: 38, borderRadius: 10, cursor: "pointer",
                      fontSize: 18, flexShrink: 0, border: "none", transition: "all .2s",
                      background: isDone ? "rgba(74,222,128,.2)"  : "rgba(255,255,255,.05)",
                      color:      isDone ? "#4ade80"              : "rgba(232,234,246,.3)",
                      boxShadow:  isDone ? "0 2px 12px rgba(74,222,128,.3)" : "none",
                    }}>
                    {isDone ? "✓" : "○"}
                  </button>
                </div>
                {isDone && (
                  <input
                    placeholder="How did it feel? (optional)"
                    value={notes[day] || ""}
                    onChange={e => setNotes(p => ({ ...p, [day]: e.target.value }))}
                    style={{
                      marginTop: 8, width: "100%",
                      background: "rgba(255,255,255,.04)",
                      border: "1px solid rgba(255,255,255,.08)",
                      borderRadius: 8, padding: "8px 12px",
                      color: "#e8eaf6", fontSize: 12,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Next week button */}
      <button
        onClick={onNext}
        disabled={busy || !plan}
        style={{
          width: "100%", padding: "15px 0", borderRadius: 14, border: "none",
          cursor: busy || !plan ? "not-allowed" : "pointer",
          transition: "all .2s",
          background: !busy && plan ? "linear-gradient(135deg,#8b5cf6,#6d28d9)" : "rgba(255,255,255,.06)",
          color:      !busy && plan ? "#fff" : "rgba(232,234,246,.25)",
          fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: "1px",
          boxShadow: !busy && plan ? "0 6px 22px rgba(139,92,246,.35)" : "none",
        }}
        onMouseEnter={e => { if (!busy && plan) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(139,92,246,.5)"; } }}
        onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = !busy && plan ? "0 6px 22px rgba(139,92,246,.35)" : "none"; }}>
        {busy ? "⏳ Generating next week…" : "⚡ Generate Next Week Plan"}
      </button>
    </div>
  );
}
