/* ─── Shared constants & helpers ─────────────────────── */

export const DAYS = [
  "Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday",
];

export const ACT_STYLE = {
  Yoga:      { c: "#a78bfa", bg: "rgba(167,139,250,.15)", e: "🧘" },
  Strength:  { c: "#fb923c", bg: "rgba(251,146,60,.15)",  e: "🏋️" },
  Gym:       { c: "#fb923c", bg: "rgba(251,146,60,.15)",  e: "🏋️" },
  Running:   { c: "#34d399", bg: "rgba(52,211,153,.15)",  e: "🏃" },
  Aerobic:   { c: "#f472b6", bg: "rgba(244,114,182,.15)", e: "💃" },
  Zumba:     { c: "#f472b6", bg: "rgba(244,114,182,.15)", e: "💃" },
  HIIT:      { c: "#f87171", bg: "rgba(248,113,113,.15)", e: "🔥" },
  Cycling:   { c: "#fbbf24", bg: "rgba(251,191,36,.15)",  e: "🚴" },
  Swimming:  { c: "#38bdf8", bg: "rgba(56,189,248,.15)",  e: "🏊" },
  Active:    { c: "#4ade80", bg: "rgba(74,222,128,.15)",  e: "⚽" },
  Sports:    { c: "#4ade80", bg: "rgba(74,222,128,.15)",  e: "⚽" },
  Pilates:   { c: "#c084fc", bg: "rgba(192,132,252,.15)", e: "🤸" },
  Rest:      { c: "#64748b", bg: "rgba(100,116,139,.15)", e: "😴" },
};

export function getStyle(t = "") {
  const key = Object.keys(ACT_STYLE).find(k =>
    (t || "").toLowerCase().includes(k.toLowerCase())
  );
  return key ? ACT_STYLE[key] : { c: "#8b5cf6", bg: "rgba(139,92,246,.15)", e: "⚡" };
}

export function calcBMI(h, w) {
  const hh = parseFloat(h), ww = parseFloat(w);
  if (!hh || !ww || hh < 100 || ww < 20) return null;
  const v   = (ww / ((hh / 100) ** 2)).toFixed(1);
  const cat = +v < 18.5 ? "Underweight" : +v < 25 ? "Normal" : +v < 30 ? "Overweight" : "Obese";
  const col = +v < 18.5 ? "#38bdf8"    : +v < 25  ? "#4ade80" : +v < 30 ? "#fbbf24"    : "#f87171";
  return { value: v, cat, col };
}

export const ytURL = q =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q + " tutorial")}`;

export const TODAY = (() => {
  try {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
    });
  } catch {
    return new Date().toString();
  }
})();

export const STEPS = {
  NAME:       "name",
  AGE:        "age",
  BODY:       "body",
  CONDITIONS: "conditions",
  GOAL:       "goal",
  LEVEL:      "level",
  ACTIVITIES: "activities",
  CHAT:       "chat",
};

export const GOALS = [
  { v: "Weight Loss",      e: "🔥", d: "Burn fat, get leaner" },
  { v: "Muscle Gain",      e: "💪", d: "Build strength & size" },
  { v: "Endurance",        e: "🏃", d: "Stamina & cardio" },
  { v: "Flexibility",      e: "🧘", d: "Mobility & stretch" },
  { v: "General Wellness", e: "🌿", d: "Balanced healthy life" },
];

export const LEVELS = [
  { v: "Beginner",     e: "🌱", d: "Just starting out" },
  { v: "Intermediate", e: "⚡", d: "Some experience" },
  { v: "Advanced",     e: "🏆", d: "Highly experienced" },
];

export const ACTIVITIES = [
  { v: "Yoga",                   e: "🧘" },
  { v: "Gym / Strength Training", e: "🏋️" },
  { v: "Running",                e: "🏃" },
  { v: "Aerobic Dance / Zumba",  e: "💃" },
  { v: "HIIT",                   e: "🔥" },
  { v: "Cycling",                e: "🚴" },
  { v: "Swimming",               e: "🏊" },
  { v: "Active Games / Sports",  e: "⚽" },
  { v: "Pilates",                e: "🤸" },
];

export const NAV = [
  { id: "chat",    icon: "💬", label: "Coach"  },
  { id: "plan",    icon: "📅", label: "Plan"   },
  { id: "diet",    icon: "🥗", label: "Diet"   },
  { id: "checkin", icon: "✅", label: "Check"  },
  { id: "report",  icon: "📊", label: "Report" },
];
