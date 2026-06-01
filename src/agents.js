/**
 * A2A Multi-Agent System — Health Mantra AI
 *
 * Agent 1 (Safety)  → scans conditions, returns safety flags      ~400 tokens
 * Agent 2 (Workout) → generates 7-day schedule JSON               ~1200 tokens
 * Agent 3 (Diet)    → generates nutrition plan JSON               ~900 tokens
 *
 * Each agent has a focused system prompt + KG context slice.
 * Total per plan ≈ 2500 tokens (vs 4000 with single call) → 37% less usage.
 *
 * Rate-limit protection:
 *   - Catches exceeded_limit (5h window) and falls back to localPlan()
 *   - localPlan() uses Mifflin-St Jeor formula + KG facts — zero hallucinations
 */

import { graphRetrieve, formatContext } from "./knowledgeGraph.js";

const MODEL    = "claude-sonnet-4-20250514";
const API_URL  = "https://api.anthropic.com/v1/messages";
const TODAY    = new Date().toLocaleDateString("en-US", {
  weekday: "long", year: "numeric", month: "long", day: "numeric",
});

/* ─── Low-level fetch wrapper ──────────────────────────── */
async function callClaude(system, userText, maxTokens = 900) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model:      MODEL,
      max_tokens: maxTokens,
      system,
      messages:   [{ role: "user", content: userText }],
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (
      body?.type === "exceeded_limit" ||
      res.status === 429 ||
      res.status === 529
    ) {
      const err = new Error("RATE_LIMIT");
      err.isRateLimit = true;
      throw err;
    }
    throw new Error(body?.error?.message || `HTTP ${res.status}`);
  }

  const d = await res.json();
  return (d.content || [])
    .filter(b => b.type === "text")
    .map(b => b.text)
    .join("")
    .trim();
}

/* ─── Agent 1: Safety Agent ───────────────────────────── */
export async function safetyAgent(profile) {
  const chunks = graphRetrieve(profile, 4).filter(c => c.type === "safety");
  if (!chunks.length) return null; // no conditions → skip API call

  const ctx = formatContext(chunks);
  const sys =
    `You are a fitness safety specialist. Today: ${TODAY}.${ctx}` +
    `\nList 2-4 SHORT safety notes for this person. Bullet points only. No preamble.`;

  const user = `Age:${profile.age}, BMI:${profile.bmi || "?"}, Goal:${profile.goal}, Conditions:${profile.conditions}`;
  return callClaude(sys, user, 400);
}

/* ─── Agent 2: Workout Agent ──────────────────────────── */
export async function workoutAgent(profile, safetyNotes) {
  const chunks = graphRetrieve(profile, 6).filter(
    c => ["exercise", "health"].includes(c.type)
  );
  const ctx = formatContext(chunks);

  const actList = (profile.activities || []).slice(0, 5).join(", ");

  const sys =
    `You are an expert workout programmer. Today: ${TODAY}.${ctx}` +
    `\nOutput ONLY valid JSON — no markdown fences, no extra text.` +
    `\nSchema (all 7 days required):` +
    `\n{"Monday":{"type":"Yoga","duration":"45 min","intensity":"Low","warmup":"5 min neck rolls","cooldown":"5 min child pose","exercises":[{"name":"Sun Salutation","sets":"3 rounds x 12 poses","tip":"Inhale expand, exhale fold","yt":"sun salutation yoga beginners full"}]},"Tuesday":{...},...,"Sunday":{"type":"Rest",...}}` +
    `\nRules:` +
    `\n- Use ONLY activities from [${actList}] plus Rest (Sunday or 1 day)` +
    `\n- Match ${profile.level || "Beginner"} fitness level` +
    `\n- Include real specific sets/reps/durations` +
    `\n- Each exercise must have a real YouTube search query in "yt"` +
    (safetyNotes ? `\n- Safety considerations: ${safetyNotes.slice(0, 200)}` : "");

  const user =
    `Name:${profile.name}, Age:${profile.age}, Height:${profile.height}cm, ` +
    `Weight:${profile.weight}kg, Goal:${profile.goal}, Level:${profile.level}, ` +
    `Activities:[${actList}]`;

  return callClaude(sys, user, 1200);
}

/* ─── Agent 3: Diet Agent ─────────────────────────────── */
export async function dietAgent(profile, safetyNotes) {
  const chunks = graphRetrieve(profile, 5).filter(
    c => ["nutrition", "goal"].includes(c.type)
  );
  const ctx = formatContext(chunks);

  // Mifflin-St Jeor BMR + activity factor
  const w = +profile.weight, h = +profile.height, a = +profile.age;
  const bmr  = 10 * w + 6.25 * h - 5 * a + 5;
  const tdee = Math.round(bmr * 1.55);
  const kcalTarget =
    profile.goal === "Weight Loss"  ? tdee - 500  :
    profile.goal === "Muscle Gain"  ? tdee + 300  : tdee;

  const sys =
    `You are an expert sports nutritionist. Today: ${TODAY}.${ctx}` +
    `\nOutput ONLY valid JSON — no markdown fences, no extra text.` +
    `\nSchema:` +
    `\n{"kcal":2100,"protein":155,"carbs":240,"fat":65,"water":"3.0L",` +
    `"meals":{"🌅 Breakfast":{"time":"7:00 AM","kcal":450,"items":["item1","item2"]},"🍎 Mid-Morning":{"time":"10:00 AM","kcal":180,"items":["item1"]},"🍱 Lunch":{"time":"1:00 PM","kcal":600,"items":["item1","item2","item3"]},"⚡ Pre-Workout":{"time":"4:30 PM","kcal":200,"items":["item1"]},"🌙 Dinner":{"time":"7:30 PM","kcal":570,"items":["item1","item2","item3"]}},` +
    `"avoid":["item1","item2"],"include":["item1","item2"],"supplements":["item1","item2"]}` +
    `\nTarget ≈ ${kcalTarget} kcal (Mifflin-St Jeor formula, activity factor 1.55).` +
    (safetyNotes ? `\nSafety notes: ${safetyNotes.slice(0, 100)}` : "");

  const user =
    `Name:${profile.name}, Age:${profile.age}, Height:${profile.height}cm, ` +
    `Weight:${profile.weight}kg, Goal:${profile.goal}, Level:${profile.level}`;

  return callClaude(sys, user, 900);
}

/* ─── LOCAL FALLBACK PLAN ─────────────────────────────── */
const EXERCISE_LIBRARY = {
  "Yoga": [
    { name: "Sun Salutation",    sets: "3 rounds × 12 poses",    tip: "Inhale expand, exhale fold",                yt: "sun salutation yoga beginners full tutorial" },
    { name: "Warrior I & II",    sets: "3 × 45s each side",      tip: "Back heel grounded, hips square",           yt: "warrior pose yoga sequence beginners" },
    { name: "Cat-Cow Stretch",   sets: "2 × 15 reps",            tip: "1 full breath per movement",                yt: "cat cow yoga stretch spine beginner" },
  ],
  "Gym / Strength Training": [
    { name: "Barbell Squat",     sets: "4 × 10 reps, 90s rest",  tip: "Chest tall, knees behind toes",             yt: "barbell squat proper form beginner" },
    { name: "Bench Press",       sets: "4 × 10 reps, 90s rest",  tip: "Retract scapulae, bar to lower chest",      yt: "bench press proper form beginner" },
    { name: "Barbell Row",       sets: "3 × 12 reps, 75s rest",  tip: "Hinge at hips, pull to lower chest",        yt: "barbell row form beginner tutorial" },
  ],
  "Running": [
    { name: "Zone 2 Steady Run", sets: "28 min at 60-70% max HR", tip: "Should be able to hold a full sentence",   yt: "zone 2 cardio running pace beginner" },
    { name: "Running Drills",    sets: "5 × 20m high knees + butt kicks", tip: "Cadence 170-180 steps/min",        yt: "running drills form improvement beginner" },
  ],
  "Aerobic Dance / Zumba": [
    { name: "Zumba Full Routine", sets: "4 × 8 min blocks",      tip: "Lateral shoes — not running shoes",         yt: "zumba workout beginners 40 minutes full" },
    { name: "Salsa Step",        sets: "3 × 3 min",              tip: "Weight shift side-to-side, engage hips",    yt: "salsa step aerobic dance fitness beginners" },
  ],
  "HIIT": [
    { name: "Tabata Burpees",    sets: "8 × 20s work / 10s rest", tip: "Land soft on balls of feet",               yt: "tabata burpees HIIT workout 20 seconds" },
    { name: "Jump Squats",       sets: "4 × 10 reps, 30s rest",  tip: "Soft landing, knees slightly bent",         yt: "jump squat HIIT proper form tutorial" },
    { name: "Mountain Climbers", sets: "4 × 30s, 20s rest",      tip: "Hips level — don't let them pike up",       yt: "mountain climbers HIIT core tutorial" },
  ],
  "Cycling": [
    { name: "Steady Ride",       sets: "30 min at Zone 2, 90 RPM", tip: "Knee 25-35° at pedal bottom",             yt: "cycling zone 2 endurance beginner" },
    { name: "Hill Intervals",    sets: "5 × 3 min high resistance + 2 min easy", tip: "60-70 RPM on hills",         yt: "cycling hill intervals beginner workout" },
  ],
  "Swimming": [
    { name: "Freestyle Laps",    sets: "4 × 100m with 30s rest", tip: "Bilateral breathing every 3 strokes",       yt: "freestyle swimming technique beginner" },
    { name: "Kick Board Drill",  sets: "3 × 50m",                tip: "Kick from hip, not from knee",              yt: "swimming kick drill board beginner" },
  ],
  "Active Games / Sports": [
    { name: "Badminton Rally",   sets: "3 × 15 min games",       tip: "Stay light on feet — 75 direction changes/min", yt: "badminton fitness footwork drills beginner" },
    { name: "Agility Ladder",    sets: "5 × 30s, 4 patterns",    tip: "Arms drive speed and balance",              yt: "agility ladder drills sports fitness" },
  ],
  "Pilates": [
    { name: "The Hundred",       sets: "1 × 100 pulses (10 breaths)", tip: "Inhale 5 counts, exhale 5 counts",      yt: "pilates hundred beginner tutorial" },
    { name: "Single Leg Circle", sets: "3 × 8 reps each leg",    tip: "Keep hips completely stable on mat",        yt: "pilates single leg circle tutorial" },
    { name: "Rolling Like a Ball", sets: "3 × 8 reps",           tip: "Maintain C-curve throughout movement",       yt: "pilates rolling like a ball tutorial" },
  ],
};

const WARMUP = {
  "Yoga":                    "5 min neck rolls, shoulder shrugs, gentle arm circles",
  "Gym / Strength Training": "5 min jumping jacks, arm circles, 2 warm-up sets at 40% working weight",
  "Running":                 "3 min brisk walk + dynamic leg swings and hip circles",
  "Aerobic Dance / Zumba":  "5 min light stepping, hip circles, shoulder rolls",
  "HIIT":                    "5 min dynamic warm-up: high knees, arm swings, leg swings",
  "Cycling":                 "5 min easy spinning at very low resistance",
  "Swimming":                "200m easy warm-up lap + shoulder rotations poolside",
  "Active Games / Sports":  "5 min light jog + dynamic sport-specific stretches",
  "Pilates":                 "5 min deep breathing exercises and pelvic floor activation",
};

const COOLDOWN = {
  "Yoga":                    "5 min child's pose, pigeon pose, savasana (2 min)",
  "Gym / Strength Training": "5 min static stretches — 20-30s each major muscle group",
  "Running":                 "5 min easy walk + standing calf and hamstring stretch",
  "Aerobic Dance / Zumba":  "5 min slow dance cool-down + full body static stretch",
  "HIIT":                    "5 min full-body static stretch focusing on worked muscles",
  "Cycling":                 "5 min easy spin + standing quad and calf stretch",
  "Swimming":                "100m easy cool-down lap + chest and shoulder stretch",
  "Active Games / Sports":  "5 min light jog + sport-specific static stretches",
  "Pilates":                 "5 min spine stretch forward, saw stretch, mermaid stretch",
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function localPlan(profile) {
  const { goal, activities = [], level, weight, height, age, bmi } = profile;
  const w = +weight, h = +height, a = +age;

  // Mifflin-St Jeor BMR
  const bmr  = 10 * w + 6.25 * h - 5 * a + 5;
  const tdee = Math.round(bmr * 1.55);
  const kcal = goal === "Weight Loss"  ? tdee - 500  :
               goal === "Muscle Gain"  ? tdee + 300  : tdee;

  const protein = Math.round(w * (goal === "Muscle Gain" ? 2.0 : goal === "Weight Loss" ? 2.2 : 1.8));
  const fat     = Math.round(w * 0.9);
  const carbs   = Math.max(100, Math.round((kcal - protein * 4 - fat * 9) / 4));

  // 7-day schedule
  const weeklyPlan = {};
  const actCycle = activities.length > 0 ? activities : ["Running"];
  const numEx = level === "Advanced" ? 3 : 2;

  DAYS.forEach((day, i) => {
    if (i === 6) {
      weeklyPlan[day] = {
        type: "Rest", duration: "Recovery", intensity: "None",
        warmup: "", cooldown: "",
        exercises: [{
          name: "Foam Roll + Leisure Walk",
          sets: "20 min easy walk + 10 min foam rolling",
          tip:  "Active recovery increases blood flow 30% vs complete rest",
          yt:   "active recovery day stretching foam rolling",
        }],
      };
      return;
    }

    const act  = actCycle[i % actCycle.length];
    const exLib = EXERCISE_LIBRARY[act] || EXERCISE_LIBRARY["Running"];
    const intensity = i === 0 || i === 5 ? "Low" :
                      i === 4 ? (level === "Advanced" ? "High" : "Medium-High") : "Medium";

    weeklyPlan[day] = {
      type:      act.split("/")[0].trim(),
      duration:  act.includes("HIIT")   ? "30 min" :
                 act.includes("Yoga")   ? "45 min" :
                 act.includes("Active") ? "60 min" : "45 min",
      intensity,
      warmup:    WARMUP[act]    || "5 min light cardio and dynamic stretching",
      cooldown:  COOLDOWN[act]  || "5 min static stretching",
      exercises: exLib.slice(0, numEx),
    };
  });

  // Diet plan
  const diet = {
    kcal, protein, carbs, fat,
    water: `${Math.max(2.0, (w * 0.035)).toFixed(1)}L`,
    meals: {
      "🌅 Breakfast":   { time: "7:00 AM",  kcal: Math.round(kcal * 0.23), items: ["Oatmeal 80g with banana and chia seeds", "2 boiled eggs", "Green tea or black coffee"] },
      "🍎 Mid-Morning": { time: "10:00 AM", kcal: Math.round(kcal * 0.09), items: ["1 apple or seasonal fruit", "20g mixed nuts or almonds"] },
      "🍱 Lunch":       { time: "1:00 PM",  kcal: Math.round(kcal * 0.30), items: ["Brown rice 1 cup (cooked)", "Grilled chicken 150g or paneer 200g", "Mixed vegetable stir-fry 200g"] },
      "⚡ Pre-Workout": { time: "4:30 PM",  kcal: Math.round(kcal * 0.10), items: ["Banana or 4-5 dates", "Peanut butter 1 tbsp on rice cake"] },
      "🌙 Dinner":      { time: "7:30 PM",  kcal: Math.round(kcal * 0.28), items: ["Quinoa or millets 3/4 cup", "Baked salmon or tofu 150g", "Steamed broccoli + spinach salad"] },
    },
    avoid:   ["Processed snacks and packaged foods", "Sugary beverages and fruit juices", "Deep-fried foods", "Refined white bread and maida", "Late-night heavy meals"],
    include: ["Lean proteins (chicken, fish, eggs, lentils, paneer)", "Complex carbs (oats, quinoa, millets, sweet potato)", "Leafy greens (spinach, kale, methi)", "Healthy fats (avocado, nuts, olive oil, fatty fish)", "Fiber-rich foods (vegetables, legumes, fruits)"],
    supplements:
      goal === "Muscle Gain"
        ? ["Creatine monohydrate 5g/day with water", "Whey protein 25-40g post-workout", "Omega-3 2g/day EPA+DHA", "Vitamin D3 2000 IU/day"]
        : ["Omega-3 2g/day EPA+DHA (anti-inflammatory)", "Vitamin D3 2000 IU/day", "Magnesium glycinate 300mg at night", "Whey protein if daily protein target not met from food"],
  };

  // Safety notes from conditions
  const safety = [];
  const cond = (profile.conditions || "").toLowerCase();
  if (cond.includes("diabet") || cond.includes("metformin"))
    safety.push("⚠️ Check blood glucose before each session (safe: 100-250 mg/dL). Carry fast-acting carbs. Prefer swimming and cycling.");
  if (cond.includes("blood pressure") || cond.includes("hypert"))
    safety.push("⚠️ Never hold breath during lifts. Start at 40-60% max HR. Skip if BP >180/110 that day.");
  if (cond.includes("thyroid") || cond.includes("levothyrox"))
    safety.push("⚠️ Start conservatively. Avoid HIIT if hyperthyroid. Yoga and stress management especially beneficial.");
  if (parseFloat(bmi || "0") >= 30)
    safety.push("⚠️ Prioritise swimming, cycling, walking. Avoid jumping if BMI >35. Every 10kg lost = 40kg less knee stress.");

  return {
    weeklyPlan,
    diet,
    safety,
    weekGoal:
      goal === "Weight Loss"  ? "Complete all 7 sessions and stay within your calorie target every day" :
      goal === "Muscle Gain"  ? "Hit your protein target every day and complete all strength sessions" :
      "Build the exercise habit — consistency always beats perfection",
    source: "local",
  };
}

/* ─── Orchestrator (A2A with local fallback) ──────────── */
export async function orchestrate(profile, onStatus) {
  // Always pre-compute local plan (instant, no API)
  const local = localPlan(profile);

  try {
    // Agent 1 — Safety
    onStatus("safety");
    const safety = await safetyAgent(profile).catch(() => null);

    // Agent 2 — Workout
    onStatus("workout");
    const workoutRaw = await workoutAgent(profile, safety).catch(() => null);

    // Agent 3 — Diet
    onStatus("diet");
    const dietRaw = await dietAgent(profile, safety).catch(() => null);

    // Parse workout JSON (fall back to local if invalid)
    let weeklyPlan = local.weeklyPlan;
    if (workoutRaw) {
      try {
        const j = JSON.parse(workoutRaw.replace(/```json\n?|```/g, "").trim());
        if (j?.Monday) weeklyPlan = j;
      } catch { /* use local */ }
    }

    // Parse diet JSON (fall back to local if invalid)
    let diet = local.diet;
    if (dietRaw) {
      try {
        const j = JSON.parse(dietRaw.replace(/```json\n?|```/g, "").trim());
        if (j?.kcal) diet = j;
      } catch { /* use local */ }
    }

    onStatus("done");
    return {
      weeklyPlan,
      diet,
      safety:   safety ? [safety] : local.safety,
      weekGoal: local.weekGoal,
      source:   "api+local",
    };

  } catch (err) {
    if (err.isRateLimit) {
      onStatus("fallback");
      return { ...local, source: "local" };
    }
    throw err;
  }
}

/* ─── Follow-up Chat Agent ────────────────────────────── */
export async function chatAgent(profile, question, histRef) {
  const chunks   = graphRetrieve({ ...profile, activities: [question] }, 4);
  const ctx      = formatContext(chunks);
  const today    = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  const sys =
    `You are Health Mantra AI — warm, expert fitness coach for ${profile.name}. Today: ${today}.` +
    `\nProfile: Age ${profile.age}, ${profile.height}cm, ${profile.weight}kg, Goal: ${profile.goal}, Level: ${profile.level}, Activities: ${(profile.activities || []).join(", ")}, Conditions: ${profile.conditions || "none"}.` +
    ctx +
    `\nAnswer in 3-5 sentences. Cite facts [1],[2] when using knowledge base. Be warm and encouraging.`;

  const next = [...histRef.current, { role: "user", content: question }];
  const reply = await callClaude(sys, question, 600);
  histRef.current = [...next, { role: "assistant", content: reply }];
  return reply;
}

/* ─── PDF Upload Agent ────────────────────────────────── */
export async function analyzeHealthReport(profile, base64Data, mimeType, histRef) {
  const chunks = graphRetrieve(
    { ...profile, activities: ["health blood pressure glucose cholesterol medication"] }, 5
  );
  const ctx = formatContext(chunks);

  const sys =
    `You are Health Mantra AI health report analyst.${ctx}` +
    `\nAnalyze this health report. Extract key metrics (BP, glucose, cholesterol, BMI, hormones, any flags).` +
    `\nExplain what they mean for a fitness plan in 3 clear paragraphs. Be specific and actionable.`;

  const contentBlock =
    mimeType === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64Data } }
      : { type: "image",    source: { type: "base64", media_type: mimeType, data: base64Data } };

  const next = [
    ...histRef.current,
    { role: "user", content: [contentBlock, { type: "text", text: "Analyze this health report for fitness planning." }] },
  ];
  histRef.current = next;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 700, system: sys, messages: next }),
  });

  if (!res.ok) {
    const b = await res.json().catch(() => ({}));
    throw new Error(b?.error?.message || `HTTP ${res.status}`);
  }

  const d     = await res.json();
  const reply = (d.content || []).filter(b => b.type === "text").map(b => b.text).join("");
  histRef.current = [...next, { role: "assistant", content: reply }];
  return reply;
}
