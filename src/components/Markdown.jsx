export function Inline({ t = "" }) {
  return t.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[\d+\])/g).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**"))
      return <strong key={i} style={{ color: "#fff", fontWeight: 700 }}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("*") && p.endsWith("*"))
      return <em key={i} style={{ color: "#a78bfa" }}>{p.slice(1, -1)}</em>;
    if (/^\[\d+\]$/.test(p))
      return <sup key={i} style={{ color: "#8b5cf6", fontSize: 10, fontWeight: 700 }}>{p}</sup>;
    return <span key={i}>{p}</span>;
  });
}

export function Md({ text = "" }) {
  return (
    <div style={{ fontSize: 14, lineHeight: 1.8, color: "rgba(232,234,246,.9)" }}>
      {text.split("\n").map((ln, i) => {
        if (!ln.trim()) return <div key={i} style={{ height: 6 }} />;
        if (ln.startsWith("## "))
          return <div key={i} style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "10px 0 5px", fontFamily: "'Syne',sans-serif" }}>{ln.slice(3)}</div>;
        if (ln.startsWith("### "))
          return <div key={i} style={{ fontSize: 11, fontWeight: 700, color: "#8b5cf6", textTransform: "uppercase", letterSpacing: "1px", margin: "12px 0 4px" }}>{ln.slice(4)}</div>;
        if (/^[-•]\s/.test(ln))
          return (
            <div key={i} style={{ display: "flex", gap: 8, margin: "3px 0" }}>
              <span style={{ color: "#8b5cf6", fontSize: 9, marginTop: 6, flexShrink: 0 }}>▸</span>
              <span><Inline t={ln.slice(2)} /></span>
            </div>
          );
        return <p key={i} style={{ margin: "2px 0" }}><Inline t={ln} /></p>;
      })}
    </div>
  );
}
