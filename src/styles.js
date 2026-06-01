export const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; }
  body { background: #0a0b14; color: #e8eaf6; font-family: 'Plus Jakarta Sans', sans-serif; -webkit-font-smoothing: antialiased; }
  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-thumb { background: rgba(139,92,246,.3); border-radius: 4px; }
  input, textarea, button { font-family: 'Plus Jakarta Sans', sans-serif; }
  input:focus, textarea:focus { outline: none; }
  a { text-decoration: none; color: inherit; }
  @keyframes fadeUp   { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes popIn    { from { opacity:0; transform:scale(.85) translateY(12px); } to { opacity:1; transform:scale(1) translateY(0); } }
  @keyframes dot3     { 0%,100%{opacity:.2;transform:scale(.6)} 50%{opacity:1;transform:scale(1)} }
  @keyframes floatY   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  @keyframes glow     { 0%,100%{opacity:.5} 50%{opacity:1} }
  @keyframes flow     { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes agentPop { from{opacity:0;transform:scale(.9)} to{opacity:1;transform:scale(1)} }
`;
