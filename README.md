# 🏛️ CEFR English Proficiency Assessment Platform

A browser-based assessment platform that enables corporate trainers to evaluate associates' spoken and written English proficiency across all four language skills — **Reading, Listening, Writing, and Speaking** — mapped to the [Common European Framework of Reference for Languages (CEFR)](https://www.coe.int/en/web/common-european-framework-reference-languages) scale (A1–C2).

Zero backend. Zero build step. One HTML file. Deploy anywhere.

---

## ✨ Features

### 📝 Assessment Engine
- Guided assessment flow across 4 skill sections (Reading → Listening → Writing → Speaking)
- 30+ questions spanning all CEFR levels from A1 (Beginner) to C2 (Proficiency)
- Auto-scored MCQs for Reading and Listening sections
- Evaluator-scored open tasks for Writing and Speaking with detailed rubrics and criteria breakdowns
- Candidate info capture (name, department) with per-session tracking
- Results page with overall CEFR level, per-skill breakdown, radar chart, and progress bars
- Downloadable results as CSV

### 📚 Question Repository
- Complete question bank browsable by skill type and CEFR level
- Full-text search across all questions
- Click-to-expand detail view with correct answers, rubrics, and scoring criteria
- Downloadable as structured JSON for integration with other systems

### 📊 Admin Dashboard
- **Overview tab** — KPI cards (total assessed, average score, average CEFR level, at-risk count), skill-wise bar charts, CEFR distribution pie chart, organisational competency radar
- **Individuals tab** — Sortable table of all associates with per-skill scores and CEFR classification
- **Departments tab** — Cross-department comparison charts with detailed skill breakdowns
- Department filter across all views
- Exportable dashboard data as CSV

### 📥 Downloads
| Export | Format | Contents |
|--------|--------|----------|
| Question Bank | `.json` | All questions, options, answers, rubrics, criteria |
| Assessment Results | `.csv` | Candidate scores per skill + overall CEFR level |
| Dashboard Data | `.csv` | All associate records with department and date |

---

## 🚀 Deployment

### Option 1: Netlify (fastest — 30 seconds)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag and drop `CEFR_Assessment_Platform.html`
3. Done — you'll get a live URL immediately

### Option 2: Vercel
```bash
mkdir cefr-platform && cp CEFR_Assessment_Platform.html cefr-platform/index.html
cd cefr-platform
npx vercel
```

### Option 3: GitHub Pages
1. Create a new repository
2. Add the HTML file as `index.html`
3. Go to **Settings → Pages → Deploy from main branch**
4. Access at `https://yourusername.github.io/repo-name`

### Option 4: Company Intranet
Place the HTML file on any internal web server (Apache, Nginx, IIS). No server-side processing required.

### Option 5: Run Locally
```bash
# Just open it in a browser
open CEFR_Assessment_Platform.html

# Or serve it locally
npx serve .
```

---

## 📁 Project Structure

```
cefr-assessment-platform/
├── CEFR_Assessment_Platform.html   # Self-contained deployable app
├── cefr-assessment-platform.jsx    # React component source (for integration)
├── README.md                       # This file
└── LICENSE                         # License file
```

| File | Purpose |
|------|---------|
| `CEFR_Assessment_Platform.html` | Production-ready single-file app. Loads React 18, Recharts, and fonts via CDN. Open in any browser. |
| `cefr-assessment-platform.jsx` | Standalone React component for embedding into an existing React project. |

---

## 📐 CEFR Scale Mapping

The platform maps percentage scores to CEFR levels as follows:

| Level | Range | Label | Description |
|-------|-------|-------|-------------|
| **A1** | 0–16% | Beginner | Can understand and use familiar everyday expressions and very basic phrases. |
| **A2** | 17–33% | Elementary | Can communicate in simple, routine tasks requiring a direct exchange of information. |
| **B1** | 34–50% | Intermediate | Can deal with most situations likely to arise whilst travelling in the target language area. |
| **B2** | 51–67% | Upper-Intermediate | Can interact with native speakers without strain for either party. |
| **C1** | 68–84% | Advanced | Can express ideas fluently and spontaneously without obvious searching for expressions. |
| **C2** | 85–100% | Proficiency | Can understand virtually everything heard or read with ease. |

---

## 🧩 Question Types

### Reading & Listening (Auto-scored)
Multiple-choice questions with 4 options. Scenarios range from reading workplace signs and emails (A1) to interpreting academic arguments and legal clauses (C2). Listening questions simulate audio transcripts from café conversations to academic lectures.

### Writing (Evaluator-scored)
Open-ended prompts requiring written responses. Each task includes:
- Word count guidance
- Scoring rubric description
- Criteria breakdown with point allocation (e.g., "Persuasive argument 3pts, Formal register 2pts")
- Score input field (0–10 scale)

### Speaking (Evaluator-scored)
Oral task prompts with time guidelines. The evaluator observes the candidate and scores using:
- Detailed rubric per CEFR level
- Criteria tags (e.g., "Pronunciation 3pts, Fluency 2pts")
- Score input field (0–10 scale)

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI components and state management |
| Recharts | Charts (bar, pie, radar) |
| Babel Standalone | In-browser JSX compilation |
| DM Sans | Primary typeface |
| JetBrains Mono | Monospace / data typeface |
| CSS-in-JS | Inline styles with theme palette |

All dependencies load via CDN — no `node_modules`, no build pipeline.

---

## 🔧 Customisation

### Adding Questions
Edit the `QUESTION_BANK` object in the HTML file. Each question follows this structure:

**MCQ (Reading/Listening):**
```javascript
{
  id: "R11",           // Unique ID
  level: "B1",         // CEFR level: A1, A2, B1, B2, C1, C2
  type: "mcq",
  prompt: "Your question text here",
  options: ["Option A", "Option B", "Option C", "Option D"],
  answer: 2,           // Zero-indexed correct answer
  skill: "reading",    // reading | listening
  rubric: "What this question tests"
}
```

**Open-ended (Writing/Speaking):**
```javascript
{
  id: "W7",
  level: "B2",
  type: "written",     // written | speaking
  prompt: "Your task prompt here",
  skill: "writing",    // writing | speaking
  rubric: "Evaluation criteria description",
  maxScore: 10,
  criteria: ["Criterion 1 (3pts)", "Criterion 2 (2pts)", "..."]
}
```

### Changing CEFR Thresholds
Edit the `CEFR_LEVELS` object to adjust the percentage ranges for each level.

### Replacing Sample Dashboard Data
Replace the `SAMPLE_ASSOCIATES` array with your actual associate data. Each record needs: `id`, `name`, `dept`, `date`, `reading`, `listening`, `writing`, `speaking` (all scores as percentages).

---

## 🗺️ Roadmap

Potential enhancements for future versions:

- [ ] Backend API integration (Node.js/Python) for persistent data storage
- [ ] User authentication and role-based access (Admin / Trainer / Associate)
- [ ] Real audio playback for listening comprehension questions
- [ ] AI-powered writing evaluation using LLM scoring
- [ ] Speech-to-text integration for automated speaking assessment
- [ ] Progress tracking across multiple assessments over time
- [ ] PDF report generation with detailed feedback per candidate
- [ ] Bulk import/export of candidate data (Excel/CSV)
- [ ] Multi-language support for the platform interface
- [ ] Custom branding and white-labelling

---

## 📄 License

This project is open for use within your organisation. See [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/audio-playback`)
3. Commit your changes (`git commit -m 'Add real audio playback for listening tasks'`)
4. Push to the branch (`git push origin feature/audio-playback`)
5. Open a Pull Request

---

## 📬 Support

For questions, feature requests, or issues, please open a GitHub Issue or contact your L&D team lead.

---

<p align="center">
  Built for corporate training teams who take language proficiency seriously.
</p>

