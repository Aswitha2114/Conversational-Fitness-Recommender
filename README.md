# ✨ Health Mantra AI

> **RAG-Powered · A2A Multi-Agent · Zero Hallucinations**
> Your personal AI fitness coach — step-by-step conversational onboarding, science-backed workout & nutrition plans, rate-limit proof with local fallback.

---

## 🏗️ Architecture

```
User Query
    │
    ▼
┌─────────────────────────────────────────┐
│         Knowledge Graph RAG             │
│  BFS Traversal → Relevant KG Nodes      │
│  (30 nodes, typed edges, domain tags)   │
└──────────────────┬──────────────────────┘
                   │ context chunks
                   ▼
┌─────────────────────────────────────────┐
│         A2A Multi-Agent Pipeline        │
│  Agent 1: Safety   (~400 tokens)        │
│  Agent 2: Workout  (~1200 tokens)       │
│  Agent 3: Diet     (~900 tokens)        │
└──────────────────┬──────────────────────┘
                   │ rate limit?
                   ▼
┌─────────────────────────────────────────┐
│         Local Fallback Engine           │
│  Mifflin-St Jeor Formula + KG Facts     │
│  Zero API calls · Always works          │
└─────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
health-mantra/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Chat.jsx          # Chat bubbles, typing, A2A pipeline status, input bar
│   │   ├── CheckInView.jsx   # Daily check-in with progress ring
│   │   ├── DietView.jsx      # Nutrition plan with macro bars
│   │   ├── Markdown.jsx      # Inline markdown renderer
│   │   ├── PlanView.jsx      # 7-day schedule with expandable day cards
│   │   ├── ReportView.jsx    # PDF export + stats
│   │   └── Splash.jsx        # Landing screen
│   ├── agents.js             # A2A agent system + local fallback
│   ├── App.jsx               # Main app shell + state machine
│   ├── knowledgeGraph.js     # 30-node KG + BFS retrieval + context builder
│   ├── main.jsx              # React entry point
│   ├── styles.js             # Global CSS & keyframe animations
│   └── utils.js              # Shared constants & helpers
├── index.html
├── package.json
├── vite.config.js
├── .eslintrc.cjs
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start (VS Code)

### Prerequisites
- **Node.js 18+** — [download](https://nodejs.org)
- **VS Code** — [download](https://code.visualstudio.com)
- **Git** — [download](https://git-scm.com)

### 1. Open in VS Code
```bash
# Open the project folder
code health-mantra
```

### 2. Install dependencies
Open the VS Code **Terminal** (`Ctrl + `` ` ``) and run:
```bash
npm install
```

### 3. Start the dev server
```bash
npm run dev
```
The app opens at **http://localhost:3000** automatically.

### 4. Build for production
```bash
npm run build
```
Output goes to `dist/` — deploy anywhere (Vercel, Netlify, GitHub Pages).

---

## 🔑 API Key Setup

Health Mantra AI calls the Anthropic API **directly from the browser** using the `anthropic-dangerous-direct-browser-access` header.

> **Important:** This is fine for personal/demo use. For production, route API calls through a backend server to keep your key secure.

**The app works without an API key** — if the API is unavailable or rate-limited, it automatically falls back to the local knowledge base engine.

If you want live AI responses:
1. Get an API key from [console.anthropic.com](https://console.anthropic.com)
2. The app uses your browser's Anthropic session — no `.env` file needed for the Claude.ai sandbox
3. For standalone deployment, create `.env.local`:
```env
VITE_ANTHROPIC_KEY=sk-ant-...
```
Then update the fetch header in `src/agents.js`:
```js
"x-api-key": import.meta.env.VITE_ANTHROPIC_KEY,
```

---

## 📤 Push to GitHub

### First time setup

```bash
# 1. Initialize git (already done if you cloned)
git init

# 2. Add all files
git add .

# 3. First commit
git commit -m "feat: initial Health Mantra AI — KG-RAG + A2A agents"

# 4. Create a repo on GitHub, then add remote:
git remote add origin https://github.com/YOUR_USERNAME/health-mantra-ai.git

# 5. Push
git branch -M main
git push -u origin main
```

### Subsequent pushes

```bash
git add .
git commit -m "your message"
git push
```

### Recommended VS Code extensions
- **GitLens** — visual git history
- **ES7 React Snippets** — fast React code
- **Prettier** — auto-format on save
- **Error Lens** — inline error highlighting

---

## 🌐 Deploy to Vercel (free)

```bash
npm install -g vercel
vercel --prod
```

Or connect your GitHub repo at [vercel.com](https://vercel.com) for auto-deploy on every push.

---

## 🧠 Knowledge Graph Domains

| Domain | Nodes | Examples |
|--------|-------|---------|
| Exercise | yoga, hiit, strength, running, cycling, dance, swimming, sports, pilates, rest | Sets, reps, form cues |
| Nutrition | protein, carbs, fats, hydration, supplements | Mifflin-St Jeor, macros |
| Goals | fat_loss, muscle_gain, endurance, flexibility, wellness | TDEE formulas |
| Safety | diabetes, hypertension, thyroid, obesity_safe | Medical guidelines |
| Health | recovery | Sleep, deload protocols |

---

## 🤖 A2A Agent Details

| Agent | Max Tokens | Responsibility |
|-------|-----------|----------------|
| Safety Agent | 400 | Scans conditions, returns safety flags |
| Workout Agent | 1200 | Generates 7-day JSON schedule |
| Diet Agent | 900 | Generates nutrition JSON plan |
| Chat Agent | 600 | Follow-up Q&A |
| PDF Agent | 700 | Health report analysis |

**Total per plan generation: ~2500 tokens** (vs 4000 with single call = 37% savings)

---

## 📱 Features

- ✅ **Step-by-step onboarding** — name → age → height/weight → conditions → goal → level → activities
- ✅ **Interactive UI cards** — tap to select goal, level, and activities (no typing needed)
- ✅ **7-day workout plan** — expandable day cards with warm-up, exercises, cool-down
- ✅ **YouTube links** — every exercise links to a tutorial video
- ✅ **Nutrition plan** — 5 meals, macro bars, include/avoid, evidence-based supplements
- ✅ **Daily check-in** — mark workouts done, add notes, progress ring
- ✅ **Next week adaptation** — AI adjusts intensity based on completion rate
- ✅ **Health PDF upload** — scan blood reports, BMI reports, doctor notes
- ✅ **PDF export** — download your full plan as a styled PDF
- ✅ **BMI calculation** — live in header after body stats entered
- ✅ **Rate-limit proof** — local fallback with Mifflin-St Jeor formula + KG

---

## 📄 License

MIT — free to use, modify, and deploy.

---

*Built with React + Vite · Powered by Claude Sonnet · Knowledge Graph RAG + A2A Multi-Agent*
