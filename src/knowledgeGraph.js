/* ═══════════════════════════════════════════════════════════
   KNOWLEDGE GRAPH  —  Health Mantra AI
   Graph-RAG Architecture: nodes with typed edges
   BFS traversal retrieves contextually relevant chunks
═══════════════════════════════════════════════════════════ */

export const KG_NODES = {
  // ── EXERCISE NODES ─────────────────────────────────────
  yoga: {
    id: "yoga", type: "exercise", label: "Yoga",
    facts: [
      "Improves flexibility 15-35% in 8 weeks",
      "Reduces cortisol by 11% — excellent for stress management",
      "Sun Salutation (10 rounds) burns ~600 kcal/hr",
      "Hold poses at 70-80% max range — never force a stretch",
      "Sync breath: inhale on expansive moves, exhale on folds",
      "Hatha: slow-paced, ideal for beginners; Vinyasa: flow-based, moderate intensity",
    ],
    edges: [
      { to: "flexibility", rel: "boosts" },
      { to: "recovery",    rel: "pairs_with" },
      { to: "stress",      rel: "reduces" },
    ],
  },

  hiit: {
    id: "hiit", type: "exercise", label: "HIIT",
    facts: [
      "20-40s work at 85-95% max HR, 10-20s rest (Tabata = 20:10)",
      "Burns 25-30% more calories than steady-state cardio in same time",
      "EPOC (afterburn) keeps metabolism elevated 14-36 hours post-workout",
      "Maximum 3×/week — requires 48hr recovery between sessions",
      "Best exercises: burpees, jump squats, mountain climbers, kettlebell swings",
      "Increases VO2max by 15% in 8 weeks",
    ],
    edges: [
      { to: "fat_loss",  rel: "boosts" },
      { to: "vo2max",    rel: "boosts" },
      { to: "recovery",  rel: "requires" },
    ],
  },

  strength: {
    id: "strength", type: "exercise", label: "Strength Training",
    facts: [
      "Hypertrophy: 6-12 reps at 70-85% 1RM, 60-90s rest between sets",
      "Strength: 1-5 reps >85% 1RM, 3-5 min rest — prioritize form",
      "Progressive overload: add 2.5-5kg once all sets are clean",
      "10-20 working sets per muscle group per week for growth",
      "Beginners gain 20-30% strength in first 12 weeks via neural adaptation",
      "Compound lifts first (squat, bench, deadlift, row), then isolation",
    ],
    edges: [
      { to: "muscle_gain", rel: "boosts" },
      { to: "protein",     rel: "requires" },
      { to: "recovery",    rel: "requires" },
    ],
  },

  running: {
    id: "running", type: "exercise", label: "Running",
    facts: [
      "Zone 2: 60-70% max HR — conversational pace, best for fat oxidation",
      "Increases mitochondrial density by 40% over consistent training",
      "Start 20-30 min 3×/week; increase distance max 10%/week (injury prevention)",
      "Burns approximately 70 kcal/km regardless of pace",
      "Form: land midfoot under hips, slight forward lean, cadence 170-180 spm",
    ],
    edges: [
      { to: "endurance", rel: "boosts" },
      { to: "fat_loss",  rel: "boosts" },
      { to: "hydration", rel: "requires" },
    ],
  },

  cycling: {
    id: "cycling", type: "exercise", label: "Cycling",
    facts: [
      "50% less joint stress compared to running — ideal for overweight or joint issues",
      "Burns 400-700 kcal/hr depending on intensity",
      "Low cadence (60-70 RPM) + high resistance = leg strength development",
      "High cadence (90-110 RPM) + low resistance = cardiovascular endurance",
      "Saddle height: knee should be 25-35° bent at bottom of stroke",
    ],
    edges: [
      { to: "endurance",   rel: "boosts" },
      { to: "joint_safe",  rel: "boosts" },
      { to: "fat_loss",    rel: "boosts" },
    ],
  },

  dance: {
    id: "dance", type: "exercise", label: "Aerobic Dance / Zumba",
    facts: [
      "Burns 300-900 kcal/hr (average 500 kcal/hr in a standard class)",
      "Reduces anxiety 30% more than traditional exercise due to music + social factor",
      "3×/week reduces waist circumference 3-4cm in 8 weeks",
      "Use lateral-support shoes — not running shoes (different pivot needs)",
      "Group classes improve exercise adherence by 24% vs solo training",
    ],
    edges: [
      { to: "fat_loss",      rel: "boosts" },
      { to: "mood",          rel: "boosts" },
      { to: "coordination",  rel: "boosts" },
    ],
  },

  swimming: {
    id: "swimming", type: "exercise", label: "Swimming",
    facts: [
      "Water supports 90% of bodyweight — safest high-intensity exercise",
      "Burns 400-700 kcal/hr; works all major muscle groups simultaneously",
      "Freestyle: 6-beat kick cycle, bilateral breathing every 3 strokes",
      "Common mistake: lifting head to breathe — use hip rotation instead",
      "Interval training: 4×100m with 30s rest highly effective for fitness",
    ],
    edges: [
      { to: "endurance",  rel: "boosts" },
      { to: "joint_safe", rel: "boosts" },
      { to: "fat_loss",   rel: "boosts" },
    ],
  },

  sports: {
    id: "sports", type: "exercise", label: "Active Games / Sports",
    facts: [
      "Badminton: 400-500 kcal/hr with ~75 direction changes per minute",
      "Basketball: 500-700 kcal/hr; builds explosive power and agility",
      "Football/Soccer: 800-900 kcal/hr; builds aerobic and anaerobic capacity",
      "Sports increase exercise adherence 30% via intrinsic motivation",
      "Complement with strength training to prevent muscle imbalances",
    ],
    edges: [
      { to: "endurance", rel: "boosts" },
      { to: "agility",   rel: "boosts" },
      { to: "mood",      rel: "boosts" },
    ],
  },

  pilates: {
    id: "pilates", type: "exercise", label: "Pilates",
    facts: [
      "Targets deep core: transverse abdominis, multifidus, pelvic floor, diaphragm",
      "Reduces chronic lower back pain by 66% in just 4 weeks",
      "Core principle: quality over quantity — 10 precise reps > 30 sloppy ones",
      "Breathing: inhale to prepare, exhale to engage core and move",
      "Key exercises: The Hundred, Roll-Up, Single Leg Circle, Side-Lying Series",
    ],
    edges: [
      { to: "core",       rel: "boosts" },
      { to: "back_pain",  rel: "reduces" },
      { to: "flexibility",rel: "boosts" },
    ],
  },

  rest: {
    id: "rest", type: "exercise", label: "Rest / Active Recovery",
    facts: [
      "Active recovery (light walk + foam roll) increases blood flow 30% vs complete rest",
      "Foam rolling reduces DOMS (delayed onset muscle soreness) by ~30%",
      "Contrast showers: 3 min hot / 1 min cold × 3 cycles — speeds recovery",
      "DOMS peaks 24-72 hours post-workout — normal and temporary",
      "Static stretching post-workout improves flexibility 10-15% over 8 weeks",
    ],
    edges: [
      { to: "recovery",    rel: "boosts" },
      { to: "muscle_gain", rel: "requires" },
    ],
  },

  // ── NUTRITION NODES ────────────────────────────────────
  protein: {
    id: "protein", type: "nutrition", label: "Protein Intake",
    facts: [
      "Weight loss: 2.0-2.4 g/kg/day — prevents muscle loss during deficit",
      "Muscle gain: 1.6-2.2 g/kg/day — distribute across 4-5 meals",
      "Post-workout: 20-40g protein within 2-hour window maximizes synthesis",
      "Best sources: chicken breast (31g/100g), Greek yogurt (10g/100g), eggs (6g each)",
      "Leucine threshold: need ~3g leucine per meal to trigger muscle protein synthesis",
    ],
    edges: [
      { to: "muscle_gain", rel: "boosts" },
      { to: "fat_loss",    rel: "supports" },
      { to: "recovery",    rel: "supports" },
    ],
  },

  carbs: {
    id: "carbs", type: "nutrition", label: "Carbohydrates",
    facts: [
      "Primary fuel for high-intensity exercise — glycogen depletion causes fatigue",
      "Pre-workout (2hr before): 1-4 g/kg complex carbs (oats, rice, sweet potato)",
      "Post-workout: simple carbs + protein replenish glycogen 1.5× faster combined",
      "Endurance athletes: 5-7 g/kg/day; Strength athletes: 3-5 g/kg/day",
      "Low-carb diets impair high-intensity performance by 7-10%",
    ],
    edges: [
      { to: "endurance", rel: "fuels" },
      { to: "hiit",      rel: "fuels" },
      { to: "running",   rel: "fuels" },
    ],
  },

  fats: {
    id: "fats", type: "nutrition", label: "Dietary Fats",
    facts: [
      "Essential for testosterone and estrogen production — 0.5-1.5 g/kg/day",
      "Omega-3 (EPA+DHA) 2-3g/day reduces inflammation and speeds recovery",
      "Best sources: salmon (2.5g omega-3/100g), avocado, olive oil, nuts, seeds",
      "Fat-soluble vitamins A, D, E, K require dietary fat for absorption",
      "Avoid trans fats completely — impair recovery and cardiovascular health",
    ],
    edges: [
      { to: "recovery",  rel: "supports" },
      { to: "hormones",  rel: "boosts" },
    ],
  },

  hydration: {
    id: "hydration", type: "nutrition", label: "Hydration",
    facts: [
      "2% dehydration reduces strength 10-15% and endurance by 20-30%",
      "Pre: 500ml 2hr before; During: 200ml every 15min; Post: 1.5L per kg lost",
      "For sessions >60 min add electrolytes (sodium, potassium, magnesium)",
      "Pale yellow urine = adequate hydration; dark = drink more",
      "Sports drinks only needed for sessions >90 min; plain water sufficient otherwise",
    ],
    edges: [
      { to: "performance", rel: "boosts" },
      { to: "running",     rel: "requires" },
      { to: "hiit",        rel: "requires" },
    ],
  },

  supplements: {
    id: "supplements", type: "nutrition", label: "Evidence-Based Supplements",
    facts: [
      "Creatine monohydrate 3-5g/day: strength +5-15%, muscle +1-2kg in 8 weeks. Safe long-term.",
      "Whey protein 20-40g post-workout: convenient complete protein with high leucine",
      "Caffeine 3-6 mg/kg, 30-60 min pre-workout: performance +3-12%, delays fatigue",
      "Omega-3 EPA+DHA 2-3g/day: reduces inflammation, improves muscle protein synthesis",
      "Vitamin D3 2000-4000 IU/day: critical if mostly indoors; deficiency reduces recovery 50%",
      "Beta-alanine 3.2g/day: reduces fatigue in 60-240 second efforts",
    ],
    edges: [
      { to: "muscle_gain", rel: "supports" },
      { to: "performance", rel: "boosts" },
    ],
  },

  // ── GOAL NODES ─────────────────────────────────────────
  fat_loss: {
    id: "fat_loss", type: "goal", label: "Fat Loss",
    facts: [
      "500 kcal/day deficit = ~0.5kg fat loss/week — safest sustainable rate",
      "Diet contributes 70-80% of weight loss; exercise 20-30%",
      "Strength training during deficit preserves muscle and keeps metabolism high",
      "NEAT (Non-Exercise Activity Thermogenesis) adds 300-500 kcal/day: stairs, walking",
      "Minimum: 1200 kcal (women), 1500 kcal (men) — never go below",
    ],
  },

  muscle_gain: {
    id: "muscle_gain", type: "goal", label: "Muscle Gain",
    facts: [
      "200-500 kcal/day surplus above TDEE for lean muscle gain",
      "Gain target: 0.25-0.5 kg/week — faster rate = increased fat storage",
      "Beginners can gain 1-2 kg muscle/month in first year",
      "70-80% of growth hormone released during deep sleep Stage 3",
      "Track: 1RM strength weekly, body measurements monthly, weekly photos",
    ],
  },

  endurance: {
    id: "endurance", type: "goal", label: "Endurance",
    facts: [
      "Polarized training: 80% easy Zone 2 + 20% hard Zone 4-5 — used by elite athletes",
      "VO2max improves 15-20% in 3-6 months of consistent training",
      "Increase weekly volume maximum 10%/week to prevent overuse injury",
      "Cross-training (cycling, swimming) on easy days reduces impact injury risk",
      "Key metrics: VO2max, lactate threshold, running economy, resting heart rate",
    ],
  },

  flexibility: {
    id: "flexibility", type: "goal", label: "Flexibility & Mobility",
    facts: [
      "Static stretching: hold 20-30s, 3-5 reps, minimum 5×/week",
      "PNF (contract-relax) stretching: 15-20% greater gains than static",
      "Dynamic mobility (leg swings, arm circles) best before workouts",
      "Foam roll before stretching for 15-20% greater range of motion",
      "Yoga + Pilates combine flexibility and active mobility effectively",
    ],
  },

  wellness: {
    id: "wellness", type: "goal", label: "General Wellness",
    facts: [
      "WHO minimum: 150 min/week moderate cardio + 2× strength sessions",
      "Exercise as effective as antidepressants for mild-moderate depression (49 trials meta-analysis)",
      "30 min moderate exercise 3×/week reduces anxiety symptoms by 48%",
      "BDNF (brain-derived neurotrophic factor) increases with exercise — improves memory",
      "Balance training reduces fall risk by 23%; especially important after age 40",
    ],
  },

  // ── SAFETY NODES ───────────────────────────────────────
  diabetes: {
    id: "diabetes", type: "safety", label: "Diabetes / Blood Sugar Safety",
    facts: [
      "Safe exercise range: blood glucose 100-250 mg/dL",
      "Below 100 mg/dL: eat 15g fast carbs (glucose tablets, juice) before exercising",
      "Above 300 mg/dL: postpone exercise until controlled",
      "Always carry fast-acting carbohydrates during workouts",
      "Metformin users: increase exercise intensity gradually — watch for lactic acidosis signs",
      "Preferred activities: swimming (foot protection), cycling; monitor feet for blisters",
    ],
  },

  hypertension: {
    id: "hypertension", type: "safety", label: "High Blood Pressure Safety",
    facts: [
      "Exercise lowers resting BP by 5-8 mmHg — equivalent to mild medication",
      "NEVER hold breath during lifting (Valsalva maneuver) — causes dangerous BP spike",
      "Start at 40-60% max HR; build gradually over 4-6 weeks",
      "Do NOT exercise if BP >180/110 mmHg that day",
      "Beta-blocker users: use RPE scale (1-10) instead of heart rate zones",
      "Warm-up and cool-down are especially critical — avoid sudden intensity changes",
    ],
  },

  thyroid: {
    id: "thyroid", type: "safety", label: "Thyroid Safety",
    facts: [
      "Hypothyroidism: start with 20-30 min moderate cardio 3×/week, increase gradually",
      "Strength training counters the muscle loss caused by hypothyroidism",
      "Levothyroxine: take 30-60 min before food; exercise does not affect absorption",
      "Hyperthyroidism: AVOID HIIT until thyroid is controlled (elevated baseline HR risk)",
      "Watch for palpitations during exercise — may indicate dose needs adjustment",
      "Yoga and stress reduction help regulate cortisol which affects thyroid function",
    ],
  },

  obesity_safe: {
    id: "obesity_safe", type: "safety", label: "Overweight / Obesity Safety",
    facts: [
      "Start low-impact: swimming (90% weight supported), cycling, walking",
      "Avoid jumping exercises when BMI >35 — joint stress is 3-5× bodyweight with impact",
      "Walking 30 min/day reduces type 2 diabetes risk by 30%",
      "Every 10kg of weight lost removes 40kg of cumulative stress from the knees",
      "Progress: start 3×20 min/week → 5×30-45 min over 4-6 weeks",
      "Celebrate non-scale victories: improved energy, sleep quality, mood",
    ],
  },

  // ── HEALTH NODES ───────────────────────────────────────
  recovery: {
    id: "recovery", type: "health", label: "Recovery & Sleep",
    facts: [
      "70-80% of growth hormone released during deep sleep (Stage 3 NREM)",
      "Optimal sleep: 7-9 hours for adults; athletes need 8-10 hours",
      "Sleep temperature: 18-19°C is optimal for deep sleep quality",
      "Overtraining signs: resting HR elevated >7 BPM above normal, performance decline",
      "Deload every 4-8 weeks: reduce volume 40-60%, maintain intensity",
      "No screens 60 min before bed — blue light suppresses melatonin production",
    ],
  },
};

/* ─── BFS Graph Traversal Retrieval ─────────────────────── */
export function graphRetrieve(profile = {}, maxNodes = 8) {
  const { goal = "", activities = [], conditions = "", bmi = "" } = profile;

  const startNodes = new Set();

  // Seed from goal
  const goalMap = {
    "Weight Loss":      "fat_loss",
    "Muscle Gain":      "muscle_gain",
    "Endurance":        "endurance",
    "Flexibility":      "flexibility",
    "General Wellness": "wellness",
  };
  if (goalMap[goal]) startNodes.add(goalMap[goal]);

  // Seed from activities
  const actMap = {
    "Yoga":                    "yoga",
    "Gym":                     "strength",
    "Strength":                "strength",
    "Running":                 "running",
    "Aerobic Dance":           "dance",
    "Zumba":                   "dance",
    "HIIT":                    "hiit",
    "Cycling":                 "cycling",
    "Swimming":                "swimming",
    "Pilates":                 "pilates",
    "Active Games":            "sports",
    "Sports":                  "sports",
  };
  activities.forEach(a => {
    const key = Object.keys(actMap).find(k => a.includes(k));
    if (key) startNodes.add(actMap[key]);
  });

  // Seed safety nodes from conditions
  const c = (conditions || "").toLowerCase();
  if (c.includes("diabet") || c.includes("metformin") || c.includes("glucose"))
    startNodes.add("diabetes");
  if (c.includes("blood pressure") || c.includes("hypert") || c.includes("bp "))
    startNodes.add("hypertension");
  if (c.includes("thyroid") || c.includes("levothyrox") || c.includes("hypothyr"))
    startNodes.add("thyroid");
  if (parseFloat(bmi) >= 30)
    startNodes.add("obesity_safe");

  // Always include core nutrition
  startNodes.add("protein");
  startNodes.add("hydration");
  startNodes.add("recovery");

  // BFS to depth 1
  const visited = new Set(startNodes);
  for (const nid of [...startNodes]) {
    const node = KG_NODES[nid];
    if (!node?.edges) continue;
    for (const edge of node.edges) {
      if (visited.size < maxNodes * 2) visited.add(edge.to);
    }
  }

  // Collect, safety-first ordering
  const sorted = [...visited].sort((a, b) => {
    const ta = KG_NODES[a]?.type, tb = KG_NODES[b]?.type;
    if (ta === "safety" && tb !== "safety") return -1;
    if (tb === "safety" && ta !== "safety") return 1;
    return 0;
  });

  return sorted
    .slice(0, maxNodes)
    .map(nid => KG_NODES[nid])
    .filter(Boolean);
}

/* ─── Format context for LLM ──────────────────────────── */
export function formatContext(chunks = []) {
  if (!chunks.length) return "";
  return (
    "\n[KNOWLEDGE GRAPH CONTEXT]\n" +
    chunks
      .map((c, i) =>
        `[${i + 1}] ${c.label} (${c.type}):\n${c.facts.map(f => `  • ${f}`).join("\n")}`
      )
      .join("\n\n") +
    "\n[/KNOWLEDGE GRAPH CONTEXT]\n" +
    "Ground ALL specific numbers and claims in the above context. Cite sources as [1],[2] etc.\n"
  );
}
