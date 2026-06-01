export function DietView({ diet }) {
  if (!diet) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 32, textAlign: "center" }}>
        <div style={{ fontSize: 52 }}>🥗</div>
        <div style={{ color: "rgba(232,234,246,.4)", fontSize: 15, lineHeight: 1.8 }}>
          Your nutrition plan will appear<br />after completing onboarding
        </div>
      </div>
    );
  }

  const { kcal = 0, protein: p = 0, carbs: c = 0, fat: f = 0, water, meals = {}, avoid = [], include = [], supplements = [] } = diet;
  const total  = p * 4 + c * 4 + f * 9 || 1;
  const macros = [
    { lb: "Protein", v: p, col: "#fb923c", pct: Math.round(p * 4 / total * 100) },
    { lb: "Carbs",   v: c, col: "#38bdf8", pct: Math.round(c * 4 / total * 100) },
    { lb: "Fat",     v: f, col: "#a78bfa", pct: Math.round(f * 9 / total * 100) },
  ];

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "16px 14px 24px" }}>
      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#fff", marginBottom: 16 }}>
        Nutrition Plan
      </div>

      {/* Calorie hero card */}
      <div style={{ padding: 18, borderRadius: 18, background: "linear-gradient(135deg,rgba(139,92,246,.12),rgba(109,40,217,.06))", border: "1px solid rgba(139,92,246,.25)", marginBottom: 14 }}>
        <div style={{ fontSize: 10, fontWeight: 800, color: "#8b5cf6", letterSpacing: "1.5px", marginBottom: 4 }}>DAILY TARGET</div>
        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 48, fontWeight: 800, color: "#a78bfa", lineHeight: 1 }}>
          {(+kcal).toLocaleString()}
        </div>
        <div style={{ fontSize: 13, color: "rgba(232,234,246,.45)", marginTop: 2 }}>
          calories/day · {water || "3L"} water
        </div>

        {/* Macro bars */}
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 9 }}>
          {macros.map(m => (
            <div key={m.lb}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: m.col }}>{m.lb}</span>
                <span style={{ fontSize: 12, color: "rgba(232,234,246,.55)" }}>{m.v}g · {m.pct}%</span>
              </div>
              <div style={{ height: 6, background: "rgba(255,255,255,.07)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${m.pct}%`, background: m.col, borderRadius: 3, transition: "width .8s ease" }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Meals */}
      <div style={{ fontSize: 10, fontWeight: 800, color: "rgba(232,234,246,.3)", letterSpacing: "1.3px", marginBottom: 10 }}>
        MEAL SCHEDULE
      </div>
      {Object.entries(meals).map(([name, meal]) => (
        <div key={name} style={{ marginBottom: 8, padding: "14px 16px", borderRadius: 14, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: "#fff" }}>{name}</div>
            <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "rgba(232,234,246,.35)" }}>{meal.time}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#8b5cf6", background: "rgba(139,92,246,.12)", padding: "2px 9px", borderRadius: 10 }}>
                {meal.kcal} kcal
              </span>
            </div>
          </div>
          {(meal.items || []).map((it, i) => (
            <div key={i} style={{ display: "flex", gap: 7, alignItems: "flex-start", margin: "3px 0" }}>
              <span style={{ color: "#8b5cf6", fontSize: 9, marginTop: 6, flexShrink: 0 }}>◆</span>
              <span style={{ fontSize: 13, color: "rgba(232,234,246,.72)" }}>{it}</span>
            </div>
          ))}
        </div>
      ))}

      {/* Include / Avoid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 6, marginBottom: 12 }}>
        {[
          { t: "✅ Include", items: include, col: "#4ade80", bg: "rgba(74,222,128,.07)",   bd: "rgba(74,222,128,.2)" },
          { t: "❌ Avoid",   items: avoid,   col: "#f87171", bg: "rgba(248,113,113,.07)", bd: "rgba(248,113,113,.2)" },
        ].map(s => (
          <div key={s.t} style={{ padding: "12px 14px", borderRadius: 14, background: s.bg, border: `1px solid ${s.bd}` }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: s.col, letterSpacing: ".8px", marginBottom: 8 }}>{s.t}</div>
            {(s.items || []).map((it, i) => (
              <div key={i} style={{ fontSize: 12, color: "rgba(232,234,246,.7)", marginBottom: 4, lineHeight: 1.5 }}>• {it}</div>
            ))}
          </div>
        ))}
      </div>

      {/* Supplements */}
      {supplements.length > 0 && (
        <div style={{ padding: "12px 14px", borderRadius: 14, background: "rgba(167,139,250,.07)", border: "1px solid rgba(167,139,250,.22)" }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: "#a78bfa", letterSpacing: "1.3px", marginBottom: 9 }}>
            💊 SUPPLEMENTS (Evidence-Based)
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {supplements.map((s, i) => (
              <div key={i} style={{ padding: "5px 13px", borderRadius: 22, background: "rgba(167,139,250,.12)", border: "1px solid rgba(167,139,250,.22)", color: "#c4b5fd", fontSize: 12, fontWeight: 600 }}>{s}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
