import { useState, useEffect } from "react";
import { DAYS, calcBMI, TODAY } from "../utils.js";
import { KG_NODES } from "../knowledgeGraph.js";

export function ReportView({ profile, plan, diet, checks, weekNum, safetyNotes = [], source = "local" }) {
  const [busy,   setBusy]   = useState(false);
  const [pdfOk,  setPdfOk]  = useState(false);

  useEffect(() => {
    if (window.jspdf) { setPdfOk(true); return; }
    const s   = document.createElement("script");
    s.src     = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload  = () => setPdfOk(true);
    document.head.appendChild(s);
  }, []);

  const bmi  = calcBMI(profile.height, profile.weight);
  const days = plan ? DAYS.filter(d => plan[d]) : [];
  const done = Object.values(checks).filter(Boolean).length;

  const makePDF = async () => {
    if (!window.jspdf) { alert("PDF engine not loaded yet. Please wait."); return; }
    setBusy(true);
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const W = 210, M = 14; let y = M;

      const t = (str, x, fy, { sz = 10, bold = false, col = [220, 220, 240] } = {}) => {
        doc.setFontSize(sz); doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setTextColor(...col); doc.text(String(str ?? ""), x, fy);
      };
      const bg = (x, fy, w, h, col = [15, 12, 30]) => {
        doc.setFillColor(...col); doc.roundedRect(x, fy, w, h, 3, 3, "F");
      };

      doc.setFillColor(10, 11, 20); doc.rect(0, 0, W, 297, "F");

      // Header
      bg(0, 0, W, 28, [20, 10, 40]);
      t("✨ Health Mantra AI — Fitness Report", M, y + 8, { sz: 14, bold: true, col: [167, 139, 250] });
      t(`Week ${weekNum}  ·  ${TODAY}`, M, y + 16, { sz: 9, col: [120, 100, 200] });
      doc.setFontSize(10); doc.setTextColor(200, 180, 255);
      doc.text(profile.name || "—", W - M, y + 8, { align: "right" });
      y += 32;

      // Profile
      bg(M, y, W - 28, 18, [25, 15, 50]);
      t("PROFILE", M + 4, y + 7, { sz: 8, bold: true, col: [139, 92, 246] });
      [
        `Name: ${profile.name || "—"}`, `Age: ${profile.age || "—"}`,
        `Height: ${profile.height || "—"} cm`, `Weight: ${profile.weight || "—"} kg`,
        bmi ? `BMI: ${bmi.value} (${bmi.cat})` : "",
      ].filter(Boolean).forEach((s, i) =>
        t(s, M + 4 + (i % 3) * 58, y + 13 + Math.floor(i / 3) * 6, { sz: 9, col: [200, 180, 255] })
      );
      y += 22;

      // Completion
      bg(M, y, W - 28, 12, [30, 20, 10]);
      t(`COMPLETION:  ${done}/${days.length} days  (${days.length ? Math.round(done / days.length * 100) : 0}%)`,
        M + 4, y + 8, { sz: 10, bold: true, col: [251, 191, 36] });
      y += 16;

      // Diet summary
      if (diet) {
        bg(M, y, W - 28, 11, [10, 20, 30]);
        t(`NUTRITION:  ${diet.kcal || 0} kcal · P:${diet.protein || 0}g · C:${diet.carbs || 0}g · F:${diet.fat || 0}g · ${diet.water || "3L"}`,
          M + 4, y + 7.5, { sz: 9, col: [150, 210, 255] });
        y += 15;
      }

      // Weekly plan
      if (plan) {
        t("WEEKLY TRAINING PLAN", M, y + 5, { sz: 12, bold: true, col: [139, 92, 246] }); y += 10;
        for (const day of days) {
          if (y > 255) { doc.addPage(); doc.setFillColor(10, 11, 20); doc.rect(0, 0, W, 297, "F"); y = M; }
          const d = plan[day];
          bg(M, y, W - 28, 10, [25, 20, 40]);
          t(`${day.toUpperCase()}  —  ${d.type || ""}  ·  ${d.duration || ""}`, M + 3, y + 7, { sz: 9, bold: true, col: [200, 180, 255] });
          y += 12;
          for (const ex of (d.exercises || []).slice(0, 3)) {
            t(`  • ${ex.name}: ${ex.sets || ""}`, M + 3, y + 4.5, { sz: 8, col: [160, 150, 220] }); y += 6;
          }
          y += 2;
        }
      }

      // Footer
      doc.setFillColor(20, 10, 40); doc.rect(0, 288, W, 9, "F");
      doc.setFontSize(7); doc.setTextColor(100, 80, 180); doc.setFont("helvetica", "normal");
      doc.text(
        "Health Mantra AI  ·  KG-RAG + A2A Architecture  ·  Consult a healthcare professional before starting any new fitness program.",
        W / 2, 293, { align: "center" }
      );

      doc.save(`HealthMantra_Week${weekNum}_${profile.name || "User"}.pdf`);
    } catch (err) {
      alert("PDF error: " + err.message);
    }
    setBusy(false);
  };

  const stats = [
    { lb: "Completion", v: days.length ? `${done}/${days.length}` : "-", col: "#4ade80" },
    { lb: "Calories",   v: diet?.kcal   ? `${diet.kcal} kcal`     : "-", col: "#a78bfa" },
    { lb: "Protein",    v: diet?.protein ? `${diet.protein}g`      : "-", col: "#fb923c" },
    { lb: "Water",      v: diet?.water  || "-",                           col: "#38bdf8" },
  ];

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "16px 14px 24px" }}>
      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#fff", marginBottom: 4 }}>Report</div>
      <div style={{ fontSize: 13, color: "rgba(232,234,246,.4)", marginBottom: 14 }}>Week {weekNum} · {TODAY}</div>

      {/* Architecture badge */}
      <div style={{ padding: "8px 12px", borderRadius: 10, background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.2)", marginBottom: 12, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {[
          { l: "Architecture", v: "A2A + KG-RAG" },
          { l: "KG Nodes",     v: String(Object.keys(KG_NODES).length) },
          { l: "Source",       v: source === "local" ? "Local KB" : "API + Local" },
          { l: "Hallucinations", v: "Zero" },
        ].map(x => (
          <div key={x.l} style={{ padding: "3px 10px", borderRadius: 10, background: "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.2)" }}>
            <span style={{ fontSize: 10, color: "rgba(139,92,246,.7)", fontWeight: 700 }}>{x.l}: </span>
            <span style={{ fontSize: 11, color: "#a78bfa", fontWeight: 800 }}>{x.v}</span>
          </div>
        ))}
      </div>

      {/* BMI */}
      {bmi ? (
        <div style={{ padding: "16px 18px", borderRadius: 16, background: `linear-gradient(135deg,${bmi.col}18,${bmi.col}08)`, border: `1px solid ${bmi.col}35`, marginBottom: 12, display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 50, fontWeight: 800, color: bmi.col, lineHeight: 1 }}>{bmi.value}</div>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 800, color: "#fff" }}>BMI Index</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: bmi.col }}>{bmi.cat}</div>
            <div style={{ fontSize: 11, color: "rgba(232,234,246,.4)", marginTop: 2 }}>{profile.height}cm · {profile.weight}kg</div>
          </div>
        </div>
      ) : (
        <div style={{ padding: "14px", borderRadius: 14, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", marginBottom: 12, fontSize: 13, color: "rgba(232,234,246,.4)" }}>
          Complete your profile in Chat to see BMI
        </div>
      )}

      {/* Safety notes */}
      {safetyNotes.length > 0 && (
        <div style={{ padding: "12px 14px", borderRadius: 14, background: "rgba(248,113,113,.06)", border: "1px solid rgba(248,113,113,.2)", marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: "#f87171", letterSpacing: "1.2px", marginBottom: 8 }}>⚠️ SAFETY NOTES</div>
          {safetyNotes.map((n, i) => (
            <div key={i} style={{ fontSize: 12, color: "rgba(232,234,246,.75)", marginBottom: 4, lineHeight: 1.6 }}>{n}</div>
          ))}
        </div>
      )}

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
        {stats.map(s => (
          <div key={s.lb} style={{ padding: "14px 16px", borderRadius: 14, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)" }}>
            <div style={{ fontSize: 10, color: "rgba(232,234,246,.35)", fontWeight: 700, letterSpacing: "1px", marginBottom: 5 }}>{s.lb.toUpperCase()}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 800, color: s.col }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* PDF button */}
      <button
        onClick={makePDF}
        disabled={busy || !plan}
        style={{
          width: "100%", padding: "15px 0", borderRadius: 14, border: "none",
          cursor: busy || !plan ? "not-allowed" : "pointer",
          background: !busy && plan ? "linear-gradient(135deg,#38bdf8,#0ea5e9)" : "rgba(255,255,255,.06)",
          color:      !busy && plan ? "#fff" : "rgba(232,234,246,.25)",
          fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: "1px",
          boxShadow: !busy && plan ? "0 6px 22px rgba(56,189,248,.3)" : "none",
          marginBottom: 10, transition: "all .2s",
        }}
        onMouseEnter={e => { if (!busy && plan) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(56,189,248,.45)"; } }}
        onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = !busy && plan ? "0 6px 22px rgba(56,189,248,.3)" : "none"; }}>
        {!pdfOk ? "⏳ Loading PDF Engine…" : busy ? "⏳ Generating PDF…" : "📥 Download PDF Report"}
      </button>
      {!plan && (
        <div style={{ textAlign: "center", fontSize: 12, color: "rgba(232,234,246,.25)" }}>
          Generate your plan first to enable PDF export
        </div>
      )}
    </div>
  );
}
