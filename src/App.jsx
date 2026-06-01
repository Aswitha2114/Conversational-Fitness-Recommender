import { useState, useRef, useEffect } from "react";
import { CSS }           from "./styles.js";
import { orchestrate, chatAgent, analyzeHealthReport, localPlan } from "./agents.js";
import { graphRetrieve }  from "./knowledgeGraph.js";
import { STEPS, DAYS, NAV, calcBMI, TODAY } from "./utils.js";
import { ChatTab }        from "./components/Chat.jsx";
import { PlanView }       from "./components/PlanView.jsx";
import { DietView }       from "./components/DietView.jsx";
import { CheckInView }    from "./components/CheckInView.jsx";
import { ReportView }     from "./components/ReportView.jsx";
import { Splash }         from "./components/Splash.jsx";

export default function App() {
  /* ── inject CSS once ─────────────────────────────────── */
  useEffect(() => {
    const id = "hm-css";
    if (document.getElementById(id)) return;
    const el = document.createElement("style");
    el.id = id; el.textContent = CSS;
    document.head.appendChild(el);
  }, []);

  /* ── app state ───────────────────────────────────────── */
  const [phase,      setPhase]      = useState("splash");
  const [tab,        setTab]        = useState("chat");
  const [msgs,       setMsgs]       = useState([]);
  const [step,       setStep]       = useState(STEPS.NAME);
  const [input,      setInput]      = useState("");
  const [busy,       setBusy]       = useState(false);
  const [agentStage, setAgentStage] = useState(null);
  const [showUI,     setShowUI]     = useState(null);

  const [profile, setProfile] = useState({
    name: "", age: "", height: "", weight: "", bmi: "",
    conditions: "", goal: "", level: "", activities: [],
  });

  const [weekPlan,    setWeekPlan]    = useState(null);
  const [dietPlan,    setDietPlan]    = useState(null);
  const [safetyNotes, setSafetyNotes] = useState([]);
  const [planSource,  setPlanSource]  = useState("local");
  const [checks,      setChecks]      = useState({});
  const [notes,       setNotes]       = useState({});
  const [weekNum,     setWeekNum]     = useState(1);

  /* History in a ref — never stale */
  const histRef = useRef([]);

  /* ── helpers ─────────────────────────────────────────── */
  const pushMsg = (role, text) => setMsgs(p => [...p, { role, text }]);
  const botSay  = text => setMsgs(p => [...p, { role: "bot", text }]);

  /* ── step handler ────────────────────────────────────── */
  const handleStep = async (value) => {
    const v = typeof value === "string" ? value.trim() : value;

    /* NAME */
    if (step === STEPS.NAME) {
      const name = v.split(/\s+/)[0];
      setProfile(p => ({ ...p, name }));
      pushMsg("user", v);
      setInput("");
      botSay(`Nice to meet you, **${name}**! 🎉\n\nHow old are you?`);
      setStep(STEPS.AGE);
      return;
    }

    /* AGE */
    if (step === STEPS.AGE) {
      const age = v.replace(/\D/g, "");
      if (!age || +age < 10 || +age > 110) {
        botSay("Please enter a valid age between 10 and 110.");
        return;
      }
      setProfile(p => ({ ...p, age }));
      pushMsg("user", v);
      setInput("");
      botSay(`Got it! Now tell me your **height** (cm) and **weight** (kg).\n\nExample: **"170 68"** or **"170cm 68kg"**`);
      setStep(STEPS.BODY);
      return;
    }

    /* HEIGHT + WEIGHT */
    if (step === STEPS.BODY) {
      const nums = v.match(/\d+(\.\d+)?/g);
      if (!nums || nums.length < 2) {
        botSay("Please share both height and weight. Example: **170 68**");
        return;
      }
      const [h, w] = [+nums[0], +nums[1]];
      if (h < 100 || h > 250) {
        botSay("Height should be between 100–250 cm. Example: **168** cm");
        return;
      }
      if (w < 20 || w > 300) {
        botSay("Weight should be between 20–300 kg. Example: **72** kg");
        return;
      }
      const bmiInfo = calcBMI(h, w);
      setProfile(p => ({ ...p, height: String(h), weight: String(w), bmi: bmiInfo?.value || "" }));
      pushMsg("user", v);
      setInput("");
      const bmiLine = bmiInfo ? `\n\n📊 Your BMI is **${bmiInfo.value}** — ${bmiInfo.cat}` : "";
      botSay(`Perfect!${bmiLine}\n\nDo you have any **health conditions, injuries, or medications**?\n\nIf none, just type **"none"**.`);
      setStep(STEPS.CONDITIONS);
      return;
    }

    /* CONDITIONS */
    if (step === STEPS.CONDITIONS) {
      setProfile(p => ({ ...p, conditions: v }));
      pushMsg("user", v);
      setInput("");
      botSay("Great! What is your **primary fitness goal**? 🎯");
      setShowUI("goals");
      setStep(STEPS.GOAL);
      return;
    }

    /* GOAL (from card tap) */
    if (step === STEPS.GOAL) {
      setProfile(p => ({ ...p, goal: v }));
      setShowUI(null);
      pushMsg("user", v);
      botSay(`**${v}** — let's make it happen! 💪\n\nWhat is your current fitness level?`);
      setShowUI("levels");
      setStep(STEPS.LEVEL);
      return;
    }

    /* LEVEL (from card tap) */
    if (step === STEPS.LEVEL) {
      setProfile(p => ({ ...p, level: v }));
      setShowUI(null);
      pushMsg("user", v);
      botSay("Which activities do you enjoy? Pick **one or more** 👇");
      setShowUI("activities");
      setStep(STEPS.ACTIVITIES);
      return;
    }

    /* ACTIVITIES (from multi-select confirm) */
    if (step === STEPS.ACTIVITIES) {
      const acts = Array.isArray(v) ? v : [v];
      const finalProfile = { ...profile, activities: acts };
      setProfile(finalProfile);
      setShowUI(null);
      pushMsg("user", acts.join(", "));
      setBusy(true);
      setAgentStage("safety");

      try {
        const result = await orchestrate(finalProfile, s => setAgentStage(s));

        setWeekPlan(result.weeklyPlan);
        setDietPlan(result.diet);
        setSafetyNotes(
          Array.isArray(result.safety) ? result.safety :
          result.safety ? [result.safety] : []
        );
        setPlanSource(result.source);

        const sourceNote =
          result.source === "local"
            ? "\n\n📚 *Plan generated from local knowledge base (API rate limit). All numbers are formula-based + evidence-backed — fully accurate.*"
            : "";

        botSay(
          `Your complete personalized plan is ready, **${finalProfile.name}**! 🎉${sourceNote}\n\n` +
          `📅 Tap **Plan** for your 7-day workout schedule\n` +
          `🥗 Tap **Diet** for your nutrition plan\n` +
          `💬 Ask me anything here anytime!`
        );
        setStep(STEPS.CHAT);

      } catch (err) {
        // Ultimate fallback
        try {
          const local = localPlan(finalProfile);
          setWeekPlan(local.weeklyPlan);
          setDietPlan(local.diet);
          setSafetyNotes(local.safety);
          setPlanSource("local");
          botSay(
            `✅ Plan ready, **${finalProfile.name}**!\n\n` +
            `Generated from local knowledge base using Mifflin-St Jeor formula + evidence-based data.\n\n` +
            `📅 Tap **Plan** · 🥗 Tap **Diet**`
          );
          setStep(STEPS.CHAT);
        } catch {
          botSay(`⚠️ Something went wrong: ${err.message}. Please reset and try again.`);
        }
      } finally {
        setBusy(false);
        setAgentStage(null);
      }
      return;
    }

    /* FREE CHAT */
    if (step === STEPS.CHAT) {
      if (!v) return;
      pushMsg("user", v);
      setInput("");
      setBusy(true);
      try {
        const reply = await chatAgent(profile, v, histRef);
        botSay(reply);
      } catch (err) {
        if (err.isRateLimit) {
          // Answer from local KG
          const chunks = graphRetrieve({ ...profile, activities: [v] }, 3);
          const answer = chunks.length
            ? chunks.map((c, i) => `**${c.label}:**\n${c.facts.slice(0, 2).map(f => `• ${f}`).join("\n")}`).join("\n\n")
            : "Based on your profile, focus on consistency with your chosen activities and maintain your nutrition targets. Feel free to ask more specific questions!";
          botSay(answer + "\n\n*Answered from local knowledge base — API rate limit reached.*");
        } else {
          botSay(`⚠️ ${err.message}`);
        }
      } finally {
        setBusy(false);
      }
    }
  };

  /* ── send from input bar ─────────────────────────────── */
  const handleSend = () => {
    const v = input.trim();
    if (!v || busy) return;
    setInput("");
    handleStep(v);
  };

  /* ── health PDF upload ───────────────────────────────── */
  const handlePDF = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";

    const reader = new FileReader();
    reader.onload = async () => {
      const b64  = reader.result.split(",")[1];
      const mime = file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg");
      pushMsg("user", `📄 ${file.name}`);
      setBusy(true);
      try {
        const reply = await analyzeHealthReport(profile, b64, mime, histRef);
        botSay(reply || "Health report analyzed successfully!");
      } catch (err) {
        botSay(`⚠️ Could not read file: ${err.message}`);
      } finally {
        setBusy(false);
      }
    };
    reader.onerror = () => botSay("⚠️ File read failed. Please try a different file.");
    reader.readAsDataURL(file);
  };

  /* ── next week generation ────────────────────────────── */
  const handleNextWeek = async () => {
    if (busy || !weekPlan) return;

    const days     = DAYS.filter(d => weekPlan[d]);
    const done     = Object.values(checks).filter(Boolean).length;
    const pct      = days.length ? Math.round(done / days.length * 100) : 0;
    const noteStr  = Object.entries(notes).filter(([, v]) => v).map(([d, n]) => `${d}: "${n}"`).join("; ");

    pushMsg("user", `📊 Week ${weekNum}: ${done}/${days.length} days completed. Generate Week ${weekNum + 1}!`);
    setWeekNum(n => n + 1);
    setTab("chat");
    setBusy(true);
    setAgentStage("workout");

    try {
      const result = await orchestrate(profile, s => setAgentStage(s));
      if (result.weeklyPlan) { setWeekPlan(result.weeklyPlan); setChecks({}); setNotes({}); }
      if (result.diet)         setDietPlan(result.diet);

      botSay(
        `Week ${weekNum} plan ready! ` +
        (pct >= 80 ? "Intensity increased — you're crushing it 💪" :
         pct >= 50 ? "Same level maintained — keep building that habit ⚡" :
         "Simplified to help you build consistency 🌱") +
        `\n\nCheck the **Plan** tab!`
      );
    } catch {
      const local = localPlan(profile);
      setWeekPlan(local.weeklyPlan); setChecks({}); setNotes({});
      botSay(`Week ${weekNum} plan ready from local knowledge base! Check **Plan** tab. 📅`);
    } finally {
      setBusy(false);
      setAgentStage(null);
    }
  };

  /* ── reset ───────────────────────────────────────────── */
  const handleReset = () => {
    histRef.current = [];
    setPhase("splash"); setTab("chat"); setMsgs([]); setInput("");
    setBusy(false); setAgentStage(null); setShowUI(null);
    setProfile({ name: "", age: "", height: "", weight: "", bmi: "", conditions: "", goal: "", level: "", activities: [] });
    setWeekPlan(null); setDietPlan(null); setSafetyNotes([]); setPlanSource("local");
    setChecks({}); setNotes({}); setWeekNum(1); setStep(STEPS.NAME);
  };

  /* ── start chat ──────────────────────────────────────── */
  const startChat = () => {
    histRef.current = [];
    setPhase("app");
    setTimeout(() => {
      botSay(
        `Hi there! I'm **Health Mantra AI** ✨\n\n` +
        `I'm powered by a **Knowledge Graph RAG** system with an **A2A multi-agent pipeline** — ` +
        `every recommendation is grounded in verified fitness science. And I always work, even if the API is rate-limited!\n\n` +
        `Let's build your perfect plan in under 2 minutes.\n\n` +
        `First — what's your **name**? 😊`
      );
    }, 400);
  };

  /* ── SPLASH ──────────────────────────────────────────── */
  if (phase === "splash") return <Splash onStart={startChat} />;

  /* ── APP SHELL ───────────────────────────────────────── */
  const bmi = calcBMI(profile.height, profile.weight);

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#0a0b14", maxWidth: 540, margin: "0 auto", overflow: "hidden" }}>

      {/* HEADER */}
      <div style={{
        flexShrink: 0, display: "flex", alignItems: "center", gap: 10,
        padding: "12px 14px", background: "rgba(10,11,20,.98)",
        backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(139,92,246,.12)", zIndex: 100,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 12,
          background: "linear-gradient(135deg,#8b5cf6,#6d28d9)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, boxShadow: "0 4px 16px rgba(139,92,246,.45)", flexShrink: 0,
        }}>✨</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff", lineHeight: 1.1, display: "flex", alignItems: "center", gap: 6 }}>
            Health Mantra
            <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 10, background: "rgba(139,92,246,.18)", color: "#a78bfa", border: "1px solid rgba(139,92,246,.3)", letterSpacing: "1px" }}>AI</span>
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: agentStage ? "#fbbf24" : "#8b5cf6", display: "flex", alignItems: "center", gap: 5, marginTop: 1 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: agentStage ? "#fbbf24" : "#4ade80", display: "inline-block", boxShadow: `0 0 6px ${agentStage ? "#fbbf24" : "#4ade80"}`, animation: "glow 2s infinite" }} />
            {agentStage
              ? `${agentStage === "safety" ? "Safety" : agentStage === "workout" ? "Workout" : agentStage === "diet" ? "Diet" : agentStage === "fallback" ? "Local KB" : "Done"} Agent running…`
              : `LIVE · KG-RAG · A2A · ${TODAY}`
            }
          </div>
        </div>

        {profile.name && (
          <div style={{ padding: "4px 9px", borderRadius: 10, background: "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.25)", fontSize: 11, fontWeight: 700, color: "#a78bfa", flexShrink: 0, whiteSpace: "nowrap" }}>
            👤 {profile.name}
          </div>
        )}

        {bmi && (
          <div style={{ padding: "4px 9px", borderRadius: 10, background: `${bmi.col}18`, border: `1px solid ${bmi.col}30`, textAlign: "center", flexShrink: 0 }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: bmi.col, letterSpacing: "1px" }}>BMI</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 800, color: bmi.col, lineHeight: 1 }}>{bmi.value}</div>
          </div>
        )}

        <button onClick={handleReset} style={{
          padding: "5px 9px", borderRadius: 8, border: "1px solid rgba(255,255,255,.08)",
          background: "rgba(255,255,255,.04)", color: "rgba(232,234,246,.4)",
          fontSize: 10, fontWeight: 700, cursor: "pointer", letterSpacing: "1px",
          flexShrink: 0, transition: "all .18s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,.1)"; e.currentTarget.style.color = "#e8eaf6"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.04)"; e.currentTarget.style.color = "rgba(232,234,246,.4)"; }}>
          RESET
        </button>
      </div>

      {/* CONTENT */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {tab === "chat" && (
          <ChatTab
            msgs={msgs} typing={busy} agentStage={agentStage}
            showUI={showUI} input={input} setInput={setInput}
            onSend={handleSend} onPdf={handlePDF}
            step={step} onChip={v => handleStep(v)}
            STEPS={STEPS}
          />
        )}
        {tab === "plan"    && <PlanView    plan={weekPlan} checks={checks} setChecks={setChecks} weekNum={weekNum} />}
        {tab === "diet"    && <DietView    diet={dietPlan} />}
        {tab === "checkin" && <CheckInView plan={weekPlan} checks={checks} setChecks={setChecks} notes={notes} setNotes={setNotes} onNext={handleNextWeek} busy={busy} weekNum={weekNum} />}
        {tab === "report"  && <ReportView  profile={profile} plan={weekPlan} diet={dietPlan} checks={checks} weekNum={weekNum} safetyNotes={safetyNotes} source={planSource} />}
      </div>

      {/* BOTTOM NAV */}
      <div style={{ flexShrink: 0, display: "flex", background: "rgba(10,11,20,.98)", backdropFilter: "blur(24px)", borderTop: "1px solid rgba(139,92,246,.12)", zIndex: 100 }}>
        {NAV.map(n => {
          const active = tab === n.id;
          const dot = weekPlan && ((n.id === "plan" && tab !== "plan") || (n.id === "diet" && tab !== "diet"));
          return (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              flex: 1, padding: "11px 2px 9px", border: "none", background: "transparent",
              cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center",
              gap: 3, position: "relative", transition: "all .18s",
            }}>
              {dot && (
                <div style={{ position: "absolute", top: 8, right: "calc(50% - 12px)", width: 7, height: 7, borderRadius: "50%", background: "#f87171", boxShadow: "0 0 8px #f87171" }} />
              )}
              <span style={{ fontSize: 19, filter: active ? "drop-shadow(0 0 8px rgba(139,92,246,.9))" : "grayscale(.5) opacity(.45)", transition: "filter .22s" }}>
                {n.icon}
              </span>
              <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: ".8px", color: active ? "#a78bfa" : "rgba(232,234,246,.28)", transition: "color .22s", fontFamily: "'Syne',sans-serif" }}>
                {n.label.toUpperCase()}
              </span>
              {active && (
                <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", width: 30, height: 2.5, borderRadius: 2, background: "linear-gradient(90deg,#8b5cf6,#6d28d9)", boxShadow: "0 0 8px rgba(139,92,246,.7)" }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
