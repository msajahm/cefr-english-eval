import { useState, useEffect, useCallback, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, PieChart, Pie, Cell, LineChart, Line } from "recharts";

// ─── CEFR SCALE DEFINITIONS ───
const CEFR_LEVELS = {
  A1: { label: "A1 – Beginner", color: "#e74c3c", min: 0, max: 16, desc: "Can understand and use familiar everyday expressions and very basic phrases." },
  A2: { label: "A2 – Elementary", color: "#e67e22", min: 17, max: 33, desc: "Can communicate in simple, routine tasks requiring a direct exchange of information." },
  B1: { label: "B1 – Intermediate", color: "#f1c40f", min: 34, max: 50, desc: "Can deal with most situations likely to arise whilst travelling in an area where the language is spoken." },
  B2: { label: "B2 – Upper-Intermediate", color: "#2ecc71", min: 51, max: 67, desc: "Can interact with native speakers without strain for either party." },
  C1: { label: "C1 – Advanced", color: "#3498db", min: 68, max: 84, desc: "Can express ideas fluently and spontaneously without obvious searching for expressions." },
  C2: { label: "C2 – Proficiency", color: "#9b59b6", min: 85, max: 100, desc: "Can understand virtually everything heard or read with ease." },
};

const SKILL_ICONS = {
  speaking: "🎤",
  writing: "✍️",
  listening: "🎧",
  reading: "📖",
};

// ─── QUESTION BANK ───
const QUESTION_BANK = {
  reading: [
    // A1–A2
    { id: "R1", level: "A1", type: "mcq", prompt: "Read the sign: 'OPEN Mon–Fri 9 AM – 5 PM'. When does the shop close on Wednesday?", options: ["5 PM", "9 AM", "Monday", "Weekend"], answer: 0, skill: "reading", rubric: "Identifies explicit time information from a simple notice." },
    { id: "R2", level: "A1", type: "mcq", prompt: "Email: 'Hi Tom, The meeting is at 3 PM in Room 12. Please bring your laptop. – Sarah'. What must Tom bring?", options: ["A notebook", "His laptop", "A phone", "Coffee"], answer: 1, skill: "reading", rubric: "Extracts specific instruction from a short personal message." },
    { id: "R3", level: "A2", type: "mcq", prompt: "Notice: 'All staff must wear ID badges in the building. Visitors must sign in at reception.' Who needs to sign in?", options: ["All staff", "Visitors", "The receptionist", "Security guards"], answer: 1, skill: "reading", rubric: "Distinguishes between instructions for different groups in a short notice." },
    { id: "R4", level: "A2", type: "mcq", prompt: "Menu: 'Today's Special – Grilled chicken with salad (₹250). Add soup for ₹50 extra.' How much is the special with soup?", options: ["₹250", "₹50", "₹300", "₹200"], answer: 2, skill: "reading", rubric: "Performs simple calculation from everyday transactional text." },
    // B1–B2
    { id: "R5", level: "B1", type: "mcq", prompt: "Article excerpt: 'Remote work has improved productivity for many companies, though some managers report challenges with team cohesion and communication.' What is one disadvantage mentioned?", options: ["Lower productivity", "Higher costs", "Team cohesion challenges", "Employee turnover"], answer: 2, skill: "reading", rubric: "Identifies pros and cons in a factual article." },
    { id: "R6", level: "B1", type: "mcq", prompt: "Report: 'Q3 revenue rose 12% year-on-year, driven primarily by expansion into Southeast Asian markets. However, operating costs increased by 8%.' What drove revenue growth?", options: ["Cost reduction", "Southeast Asian expansion", "New products", "Staff reduction"], answer: 1, skill: "reading", rubric: "Extracts causal relationships from a business report." },
    { id: "R7", level: "B2", type: "mcq", prompt: "Passage: 'While AI can automate repetitive tasks, it is unlikely to replace roles requiring empathy, creativity, and complex judgment in the foreseeable future.' The author implies that AI:", options: ["Will replace all jobs", "Has clear limitations", "Is not useful", "Should be banned"], answer: 1, skill: "reading", rubric: "Infers the author's implied stance from a nuanced argument." },
    { id: "R8", level: "B2", type: "mcq", prompt: "Contract clause: 'Either party may terminate this agreement with 30 days' written notice, provided all outstanding obligations are fulfilled.' What is required before termination?", options: ["Verbal agreement", "Immediate action", "Fulfilling obligations + 30 days' notice", "Payment of a fine"], answer: 2, skill: "reading", rubric: "Interprets conditional legal/business language accurately." },
    // C1–C2
    { id: "R9", level: "C1", type: "mcq", prompt: "Editorial: 'The ostensible aim of the policy is to reduce inequality; however, critics argue its implementation disproportionately benefits established corporations.' The word 'ostensible' most nearly means:", options: ["Genuine", "Apparent but perhaps not real", "Impossible", "Popular"], answer: 1, skill: "reading", rubric: "Demonstrates understanding of nuanced vocabulary in context." },
    { id: "R10", level: "C2", type: "mcq", prompt: "Academic text: 'The conflation of correlation with causation remains the most pervasive methodological shortcoming in contemporary social science research.' The author's primary criticism is about:", options: ["Lack of data", "Faulty reasoning about cause and effect", "Poor writing style", "Insufficient funding"], answer: 1, skill: "reading", rubric: "Grasps the core argument of a dense academic statement." },
  ],
  listening: [
    // A1–A2 (scenario-based – the platform would play audio; here we simulate with transcripts)
    { id: "L1", level: "A1", type: "mcq", prompt: "🔊 You hear: 'Good morning. Can I have a coffee, please? – Sure, that's two dollars.' Where does this conversation take place?", options: ["A hospital", "A café", "An office", "A school"], answer: 1, skill: "listening", rubric: "Identifies setting from a short transactional dialogue." },
    { id: "L2", level: "A1", type: "mcq", prompt: "🔊 Announcement: 'Attention passengers, the 10:15 train to Mumbai Central is delayed by 20 minutes.' When will the train now depart?", options: ["10:00", "10:15", "10:35", "10:45"], answer: 2, skill: "listening", rubric: "Calculates adjusted time from a public announcement." },
    { id: "L3", level: "A2", type: "mcq", prompt: "🔊 Phone call: 'Hi, I'm calling about the job advertisement. Is the position still available? – Yes, please email your CV to hr@company.com.' What should the caller do next?", options: ["Visit the office", "Call again later", "Email their CV", "Wait for a response"], answer: 2, skill: "listening", rubric: "Identifies next action from a phone exchange." },
    { id: "L4", level: "B1", type: "mcq", prompt: "🔊 Meeting: 'We need to finalize the budget by Friday. Marketing wants a 15% increase, but finance suggests we keep it flat. Let's compromise at 8%.' What was the proposed compromise?", options: ["15% increase", "No increase", "8% increase", "5% decrease"], answer: 2, skill: "listening", rubric: "Tracks numeric details in a multi-speaker business meeting." },
    { id: "L5", level: "B1", type: "mcq", prompt: "🔊 Presentation: 'Our customer satisfaction score dropped from 85 to 72 this quarter, mainly due to longer wait times in support.' What caused the decline?", options: ["Product quality", "Longer support wait times", "Price increases", "Staff shortages"], answer: 1, skill: "listening", rubric: "Identifies cause from a structured workplace presentation." },
    { id: "L6", level: "B2", type: "mcq", prompt: "🔊 Podcast: 'The speaker argues that while diversity training is well-intentioned, its effectiveness is undermined when not supported by structural policy changes.' The speaker believes diversity training alone is:", options: ["Highly effective", "Unnecessary", "Insufficient without policy changes", "Counterproductive"], answer: 2, skill: "listening", rubric: "Grasps a qualified argument in extended spoken discourse." },
    { id: "L7", level: "C1", type: "mcq", prompt: "🔊 Debate: 'My opponent conflates economic growth with economic development. GDP figures alone tell us nothing about wealth distribution or quality of life.' The speaker's main point is:", options: ["GDP is irrelevant", "Growth and development are different concepts", "The economy is failing", "Statistics are unreliable"], answer: 1, skill: "listening", rubric: "Distinguishes between nuanced concepts in a fast-paced debate." },
    { id: "L8", level: "C2", type: "mcq", prompt: "🔊 Lecture: 'The epistemological implications of quantum indeterminacy challenge the very notion of objective measurement – an observer's role is not passive but constitutive.' The lecturer suggests that observation:", options: ["Is always objective", "Plays no role in outcomes", "Actively shapes what is measured", "Should be avoided"], answer: 2, skill: "listening", rubric: "Comprehends abstract, philosophically complex academic speech." },
  ],
  writing: [
    { id: "W1", level: "A1", type: "written", prompt: "Write a short email (3–4 sentences) to your colleague saying you will be late to work tomorrow. Include the reason and when you will arrive.", skill: "writing", rubric: "Uses basic sentence structures, appropriate greeting/closing, conveys essential information.", maxScore: 10, criteria: ["Greeting/closing (2pts)", "Clear message (3pts)", "Grammar & spelling (3pts)", "Appropriate tone (2pts)"] },
    { id: "W2", level: "A2", type: "written", prompt: "Write a message (5–6 sentences) to your team about a schedule change for the weekly meeting. Include the new day, time, and room.", skill: "writing", rubric: "Organises information logically, uses connectors (and, but, so), appropriate register.", maxScore: 10, criteria: ["All details included (3pts)", "Logical organisation (2pts)", "Connectors used (2pts)", "Tone & register (3pts)"] },
    { id: "W3", level: "B1", type: "written", prompt: "Write a formal email (8–10 sentences) requesting approval for a training course. Explain why the course is relevant, its cost, and how it benefits the team.", skill: "writing", rubric: "Paragraph structure, persuasive reasoning, formal register, range of vocabulary.", maxScore: 10, criteria: ["Persuasive argument (3pts)", "Formal register (2pts)", "Structure & coherence (3pts)", "Vocabulary range (2pts)"] },
    { id: "W4", level: "B2", type: "written", prompt: "Write a short report (150–200 words) analysing the pros and cons of remote work for your organisation. Include a recommendation.", skill: "writing", rubric: "Balanced analysis, cohesive devices, clear recommendation, sophisticated grammar.", maxScore: 10, criteria: ["Balanced analysis (3pts)", "Cohesion & coherence (2pts)", "Recommendation quality (2pts)", "Grammar & vocabulary (3pts)"] },
    { id: "W5", level: "C1", type: "written", prompt: "Write a proposal summary (200–250 words) recommending a new employee wellness programme. Support your argument with reasoning and anticipated outcomes.", skill: "writing", rubric: "Sophisticated argumentation, hedging language, complex syntax, professional tone.", maxScore: 10, criteria: ["Argument strength (3pts)", "Hedging & modality (2pts)", "Syntax complexity (2pts)", "Professional polish (3pts)"] },
    { id: "W6", level: "C2", type: "written", prompt: "Write an executive brief (250–300 words) evaluating the strategic implications of AI adoption for your industry. Address risks, opportunities, and ethical considerations.", skill: "writing", rubric: "Nuanced analysis, idiomatic precision, rhetorical sophistication, flawless accuracy.", maxScore: 10, criteria: ["Depth of analysis (3pts)", "Idiomatic precision (2pts)", "Rhetorical control (3pts)", "Accuracy & style (2pts)"] },
  ],
  speaking: [
    { id: "S1", level: "A1", type: "speaking", prompt: "Introduce yourself to a new colleague. Say your name, your role, and one thing you like about your job. (30 seconds)", skill: "speaking", rubric: "Pronunciation clarity, basic sentence formation, appropriate greeting.", maxScore: 10, criteria: ["Pronunciation (3pts)", "Content completeness (3pts)", "Fluency (2pts)", "Greeting etiquette (2pts)"] },
    { id: "S2", level: "A2", type: "speaking", prompt: "Describe your daily work routine, from when you arrive to when you leave. Use time expressions. (1 minute)", skill: "speaking", rubric: "Sequencing with time markers, present simple accuracy, adequate vocabulary.", maxScore: 10, criteria: ["Time expressions (2pts)", "Sequencing (3pts)", "Grammar accuracy (3pts)", "Vocabulary (2pts)"] },
    { id: "S3", level: "B1", type: "speaking", prompt: "Your manager asks for your opinion on switching to a 4-day work week. Give your view with at least two reasons. (2 minutes)", skill: "speaking", rubric: "Opinion + justification, discourse markers, moderate fluency, some complex sentences.", maxScore: 10, criteria: ["Clear opinion (2pts)", "Reasoning (3pts)", "Discourse markers (2pts)", "Fluency & grammar (3pts)"] },
    { id: "S4", level: "B2", type: "speaking", prompt: "You are presenting quarterly results to your team. Describe trends, compare with last quarter, and suggest next steps. (3 minutes)", skill: "speaking", rubric: "Data description language, comparative structures, presentation skills, coherent delivery.", maxScore: 10, criteria: ["Data language (3pts)", "Comparatives (2pts)", "Presentation structure (3pts)", "Delivery & pace (2pts)"] },
    { id: "S5", level: "C1", type: "speaking", prompt: "Participate in a discussion: 'Should companies mandate return to office?' Argue one side, then acknowledge the counterargument. (3–4 minutes)", skill: "speaking", rubric: "Sustained argument, concession language, idiomatic expressions, natural intonation.", maxScore: 10, criteria: ["Argumentation (3pts)", "Concession/hedging (2pts)", "Idiomatic language (2pts)", "Intonation & delivery (3pts)"] },
    { id: "S6", level: "C2", type: "speaking", prompt: "Deliver a 5-minute impromptu talk on: 'The ethical responsibilities of corporations in the age of AI.' Structure your argument and conclude with a call to action.", skill: "speaking", rubric: "Rhetorical sophistication, near-native fluency, nuanced argumentation, audience engagement.", maxScore: 10, criteria: ["Rhetorical structure (3pts)", "Nuance & depth (3pts)", "Fluency & accuracy (2pts)", "Engagement & style (2pts)"] },
  ],
};

const ALL_QUESTIONS = [...QUESTION_BANK.reading, ...QUESTION_BANK.listening, ...QUESTION_BANK.writing, ...QUESTION_BANK.speaking];

// ─── HELPER: score → CEFR level ───
function scoreToCEFR(pct) {
  for (const [level, info] of Object.entries(CEFR_LEVELS)) {
    if (pct >= info.min && pct <= info.max) return level;
  }
  return "A1";
}

// ─── SAMPLE ASSOCIATE DATA (for dashboard) ───
const SAMPLE_ASSOCIATES = [
  { id: 1, name: "Priya Sharma", dept: "Engineering", date: "2026-05-01", reading: 78, listening: 72, writing: 65, speaking: 60 },
  { id: 2, name: "Rahul Mehta", dept: "Sales", date: "2026-05-03", reading: 55, listening: 60, writing: 50, speaking: 70 },
  { id: 3, name: "Anita Desai", dept: "HR", date: "2026-04-28", reading: 90, listening: 85, writing: 88, speaking: 82 },
  { id: 4, name: "Vikram Patel", dept: "Operations", date: "2026-05-05", reading: 42, listening: 38, writing: 35, speaking: 30 },
  { id: 5, name: "Sneha Nair", dept: "Marketing", date: "2026-05-07", reading: 68, listening: 75, writing: 70, speaking: 65 },
  { id: 6, name: "Arjun Singh", dept: "Finance", date: "2026-04-30", reading: 82, listening: 78, writing: 75, speaking: 80 },
  { id: 7, name: "Meera Joshi", dept: "Engineering", date: "2026-05-09", reading: 30, listening: 25, writing: 28, speaking: 22 },
  { id: 8, name: "Karan Gupta", dept: "Sales", date: "2026-05-02", reading: 60, listening: 55, writing: 58, speaking: 62 },
  { id: 9, name: "Deepa Rao", dept: "HR", date: "2026-05-06", reading: 95, listening: 92, writing: 90, speaking: 88 },
  { id: 10, name: "Amit Kumar", dept: "Operations", date: "2026-05-08", reading: 48, listening: 52, writing: 45, speaking: 40 },
  { id: 11, name: "Pooja Reddy", dept: "Marketing", date: "2026-05-04", reading: 72, listening: 68, writing: 74, speaking: 70 },
  { id: 12, name: "Ravi Iyer", dept: "Finance", date: "2026-05-10", reading: 85, listening: 80, writing: 82, speaking: 78 },
];

// ─── MAIN APP ───
export default function CEFRPlatform() {
  const [view, setView] = useState("home"); // home | assess | bank | dashboard | results
  const [activeSkill, setActiveSkill] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [writtenAnswers, setWrittenAnswers] = useState({});
  const [speakingScores, setSpeakingScores] = useState({});
  const [assessmentComplete, setAssessmentComplete] = useState(false);
  const [candidateName, setCandidateName] = useState("");
  const [candidateDept, setCandidateDept] = useState("");
  const [dashTab, setDashTab] = useState("overview");
  const [bankFilter, setBankFilter] = useState("all");
  const [bankSkillFilter, setBankSkillFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showScoreModal, setShowScoreModal] = useState(null);

  // Assessment questions based on selected skill
  const assessQuestions = useMemo(() => {
    if (!activeSkill) return ALL_QUESTIONS;
    return QUESTION_BANK[activeSkill] || [];
  }, [activeSkill]);

  // Calculate results
  const calcResults = useCallback(() => {
    const results = {};
    ["reading", "listening", "writing", "speaking"].forEach(skill => {
      const qs = QUESTION_BANK[skill];
      let total = 0, earned = 0;
      qs.forEach(q => {
        if (q.type === "mcq") {
          total += 1;
          if (answers[q.id] === q.answer) earned += 1;
        } else if (q.type === "written") {
          total += q.maxScore;
          earned += (writtenAnswers[q.id]?.score || 0);
        } else if (q.type === "speaking") {
          total += q.maxScore;
          earned += (speakingScores[q.id] || 0);
        }
      });
      const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
      results[skill] = { earned, total, pct, level: scoreToCEFR(pct) };
    });
    const overallPct = Math.round(
      (results.reading.pct + results.listening.pct + results.writing.pct + results.speaking.pct) / 4
    );
    results.overall = { pct: overallPct, level: scoreToCEFR(overallPct) };
    return results;
  }, [answers, writtenAnswers, speakingScores]);

  // Download question bank as JSON
  const downloadBank = () => {
    const data = JSON.stringify(QUESTION_BANK, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CEFR_Question_Bank.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download results as CSV
  const downloadResults = () => {
    const r = calcResults();
    let csv = "Candidate,Department,Skill,Score(%),CEFR Level\n";
    ["reading","listening","writing","speaking"].forEach(s => {
      csv += `"${candidateName}","${candidateDept}","${s}",${r[s].pct},${r[s].level}\n`;
    });
    csv += `"${candidateName}","${candidateDept}","Overall",${r.overall.pct},${r.overall.level}\n`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${candidateName.replace(/\s/g,"_")}_CEFR_Results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download dashboard data
  const downloadDashboard = () => {
    let csv = "Name,Department,Date,Reading(%),Listening(%),Writing(%),Speaking(%),Overall(%),CEFR Level\n";
    SAMPLE_ASSOCIATES.forEach(a => {
      const overall = Math.round((a.reading + a.listening + a.writing + a.speaking) / 4);
      csv += `"${a.name}","${a.dept}","${a.date}",${a.reading},${a.listening},${a.writing},${a.speaking},${overall},${scoreToCEFR(overall)}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = "CEFR_Dashboard_Data.csv";
    el.click();
    URL.revokeObjectURL(url);
  };

  // Filter question bank
  const filteredBank = useMemo(() => {
    let qs = ALL_QUESTIONS;
    if (bankSkillFilter !== "all") qs = qs.filter(q => q.skill === bankSkillFilter);
    if (bankFilter !== "all") qs = qs.filter(q => q.level === bankFilter);
    if (searchTerm) qs = qs.filter(q => q.prompt.toLowerCase().includes(searchTerm.toLowerCase()));
    return qs;
  }, [bankFilter, bankSkillFilter, searchTerm]);

  // ─── STYLES ───
  const font = "'DM Sans', 'Segoe UI', sans-serif";
  const monoFont = "'JetBrains Mono', 'Fira Code', monospace";

  const palette = {
    bg: "#0a0e17",
    surface: "#111827",
    surfaceAlt: "#1a2236",
    border: "#243049",
    borderHover: "#3b5278",
    text: "#e8edf5",
    textMuted: "#8896b0",
    accent: "#4f8ff7",
    accentGlow: "rgba(79,143,247,0.25)",
    success: "#10b981",
    warning: "#f59e0b",
    danger: "#ef4444",
    gradient: "linear-gradient(135deg, #4f8ff7, #8b5cf6)",
    gradientWarm: "linear-gradient(135deg, #f59e0b, #ef4444)",
  };

  const css = {
    app: { fontFamily: font, background: palette.bg, color: palette.text, minHeight: "100vh", position: "relative" },
    nav: {
      display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 28px",
      background: palette.surface, borderBottom: `1px solid ${palette.border}`,
      position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)",
    },
    navBrand: { fontSize: 18, fontWeight: 700, background: palette.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.3px" },
    navLinks: { display: "flex", gap: 6, flexWrap: "wrap" },
    navBtn: (active) => ({
      padding: "7px 16px", borderRadius: 8, border: "none", cursor: "pointer",
      fontSize: 13, fontWeight: 600, fontFamily: font, transition: "all 0.2s",
      background: active ? palette.accent : "transparent",
      color: active ? "#fff" : palette.textMuted,
    }),
    container: { maxWidth: 1200, margin: "0 auto", padding: "28px 20px" },
    card: {
      background: palette.surface, borderRadius: 14, border: `1px solid ${palette.border}`,
      padding: 24, marginBottom: 20, transition: "border-color 0.2s",
    },
    cardHover: { borderColor: palette.borderHover },
    h1: { fontSize: 32, fontWeight: 800, marginBottom: 8, letterSpacing: "-0.5px" },
    h2: { fontSize: 22, fontWeight: 700, marginBottom: 16, letterSpacing: "-0.3px" },
    h3: { fontSize: 17, fontWeight: 700, marginBottom: 10 },
    muted: { color: palette.textMuted, fontSize: 14, lineHeight: 1.6 },
    btn: (variant = "primary") => ({
      padding: "10px 22px", borderRadius: 10, border: "none", cursor: "pointer",
      fontSize: 14, fontWeight: 600, fontFamily: font, transition: "all 0.25s",
      display: "inline-flex", alignItems: "center", gap: 8,
      background: variant === "primary" ? palette.gradient : variant === "danger" ? palette.gradientWarm : palette.surfaceAlt,
      color: "#fff",
      boxShadow: variant === "primary" ? `0 4px 20px ${palette.accentGlow}` : "none",
    }),
    btnSm: (active) => ({
      padding: "6px 14px", borderRadius: 7, border: `1px solid ${active ? palette.accent : palette.border}`,
      cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: font,
      background: active ? palette.accent + "22" : "transparent",
      color: active ? palette.accent : palette.textMuted, transition: "all 0.2s",
    }),
    input: {
      width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${palette.border}`,
      background: palette.surfaceAlt, color: palette.text, fontSize: 14, fontFamily: font,
      outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
    },
    textarea: {
      width: "100%", padding: 12, borderRadius: 10, border: `1px solid ${palette.border}`,
      background: palette.surfaceAlt, color: palette.text, fontSize: 14, fontFamily: font,
      outline: "none", minHeight: 120, resize: "vertical", boxSizing: "border-box", lineHeight: 1.6,
    },
    badge: (color) => ({
      display: "inline-block", padding: "3px 10px", borderRadius: 6, fontSize: 11,
      fontWeight: 700, fontFamily: monoFont, background: color + "22", color: color, letterSpacing: "0.5px",
    }),
    grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 },
    grid4: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 },
    stat: { textAlign: "center", padding: 20 },
    statNum: { fontSize: 36, fontWeight: 800, letterSpacing: "-1px" },
    statLabel: { fontSize: 12, color: palette.textMuted, marginTop: 4, textTransform: "uppercase", letterSpacing: "1px" },
    progress: (pct, color) => ({
      height: 8, borderRadius: 4, background: palette.surfaceAlt, overflow: "hidden", position: "relative",
      marginTop: 8,
    }),
    progressBar: (pct, color) => ({
      height: "100%", width: `${pct}%`, borderRadius: 4, background: color,
      transition: "width 0.8s ease",
    }),
    table: { width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 13 },
    th: { padding: "10px 14px", textAlign: "left", borderBottom: `2px solid ${palette.border}`, color: palette.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.8px", fontWeight: 700 },
    td: { padding: "12px 14px", borderBottom: `1px solid ${palette.border}22` },
    optionBtn: (selected) => ({
      display: "block", width: "100%", padding: "14px 18px", marginBottom: 10, borderRadius: 10,
      border: `2px solid ${selected ? palette.accent : palette.border}`,
      background: selected ? palette.accent + "15" : palette.surfaceAlt,
      color: palette.text, cursor: "pointer", fontSize: 14, fontFamily: font,
      textAlign: "left", transition: "all 0.2s", fontWeight: selected ? 600 : 400,
    }),
    modal: {
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex",
      alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20,
    },
    modalContent: {
      background: palette.surface, borderRadius: 16, border: `1px solid ${palette.border}`,
      padding: 28, maxWidth: 500, width: "100%", maxHeight: "80vh", overflowY: "auto",
    },
    cefrBar: { display: "flex", borderRadius: 8, overflow: "hidden", height: 28, marginBottom: 16 },
    cefrSeg: (level) => ({
      flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 10, fontWeight: 800, color: "#fff", background: CEFR_LEVELS[level].color,
      letterSpacing: "0.5px", fontFamily: monoFont,
    }),
  };

  // ─── HOME VIEW ───
  const HomeView = () => (
    <div style={css.container}>
      <div style={{ textAlign: "center", padding: "40px 0 30px" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🏛️</div>
        <h1 style={{ ...css.h1, fontSize: 36, background: palette.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          CEFR English Proficiency Platform
        </h1>
        <p style={{ ...css.muted, maxWidth: 600, margin: "12px auto 0", fontSize: 15 }}>
          A comprehensive assessment system for corporate trainers to evaluate associates' English proficiency
          across Speaking, Writing, Listening, and Reading — mapped to the Common European Framework of Reference.
        </p>
      </div>

      {/* CEFR Scale Bar */}
      <div style={{ ...css.card, marginBottom: 28 }}>
        <div style={css.h3}>CEFR Scale Reference</div>
        <div style={css.cefrBar}>
          {Object.keys(CEFR_LEVELS).map(l => <div key={l} style={css.cefrSeg(l)}>{l}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8, fontSize: 11, color: palette.textMuted }}>
          {Object.entries(CEFR_LEVELS).map(([k, v]) => (
            <div key={k}><span style={{ color: v.color, fontWeight: 700 }}>{k}</span> — {v.label.split("–")[1]?.trim()}</div>
          ))}
        </div>
      </div>

      {/* Action Cards */}
      <div style={{ ...css.grid2, gap: 20 }}>
        {[
          { icon: "📝", title: "Start Assessment", desc: "Evaluate an associate across all 4 skills with CEFR-aligned questions.", action: () => setView("assess"), color: "#4f8ff7" },
          { icon: "📚", title: "Question Repository", desc: "Browse, filter, and download the complete question bank by skill and CEFR level.", action: () => setView("bank"), color: "#8b5cf6" },
          { icon: "📊", title: "Admin Dashboard", desc: "View organisation-wide analytics, trends, and individual performance.", action: () => setView("dashboard"), color: "#10b981" },
        ].map((c, i) => (
          <div key={i} style={{ ...css.card, cursor: "pointer", position: "relative", overflow: "hidden" }} onClick={c.action}
            onMouseEnter={e => e.currentTarget.style.borderColor = c.color}
            onMouseLeave={e => e.currentTarget.style.borderColor = palette.border}>
            <div style={{ position: "absolute", top: -20, right: -20, fontSize: 80, opacity: 0.06 }}>{c.icon}</div>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{c.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{c.title}</div>
            <div style={css.muted}>{c.desc}</div>
            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: c.color }}>Open →</span>
            </div>
          </div>
        ))}
      </div>

      {/* Skill Breakdown */}
      <div style={{ ...css.card, marginTop: 12 }}>
        <div style={css.h3}>Assessment Breakdown</div>
        <div style={css.grid4}>
          {Object.entries(SKILL_ICONS).map(([skill, icon]) => (
            <div key={skill} style={{ ...css.card, border: `1px solid ${palette.border}`, margin: 0, padding: 16, textAlign: "center" }}>
              <div style={{ fontSize: 28 }}>{icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 6, textTransform: "capitalize" }}>{skill}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: palette.accent, marginTop: 4 }}>{QUESTION_BANK[skill].length}</div>
              <div style={{ fontSize: 11, color: palette.textMuted }}>questions</div>
              <div style={{ fontSize: 11, color: palette.textMuted, marginTop: 4 }}>
                {QUESTION_BANK[skill].filter(q => q.type === "mcq").length} MCQ · {QUESTION_BANK[skill].filter(q => q.type !== "mcq").length} Open
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ─── ASSESSMENT VIEW ───
  const AssessView = () => {
    const [started, setStarted] = useState(false);
    const [evalSkill, setEvalSkill] = useState("reading");
    const [qIdx, setQIdx] = useState(0);
    const questions = QUESTION_BANK[evalSkill];
    const q = questions[qIdx];
    const totalSkillsDone = ["reading", "listening", "writing", "speaking"].filter(s => {
      return QUESTION_BANK[s].every(qu => {
        if (qu.type === "mcq") return answers[qu.id] !== undefined;
        if (qu.type === "written") return writtenAnswers[qu.id]?.text;
        if (qu.type === "speaking") return speakingScores[qu.id] !== undefined;
        return false;
      });
    }).length;

    if (assessmentComplete) {
      const r = calcResults();
      return (
        <div style={css.container}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ fontSize: 52, marginBottom: 8 }}>🎯</div>
            <h2 style={{ ...css.h2, margin: 0 }}>Assessment Complete</h2>
            <p style={css.muted}>{candidateName} · {candidateDept}</p>
          </div>

          {/* Overall Score */}
          <div style={{ ...css.card, textAlign: "center", background: `linear-gradient(135deg, ${palette.surface}, ${palette.surfaceAlt})` }}>
            <div style={{ fontSize: 13, color: palette.textMuted, textTransform: "uppercase", letterSpacing: 2 }}>Overall CEFR Level</div>
            <div style={{ fontSize: 64, fontWeight: 900, background: palette.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: "8px 0" }}>
              {r.overall.level}
            </div>
            <div style={{ fontSize: 16, color: palette.textMuted }}>{CEFR_LEVELS[r.overall.level].label}</div>
            <div style={{ ...css.muted, maxWidth: 500, margin: "8px auto 0", fontSize: 13 }}>{CEFR_LEVELS[r.overall.level].desc}</div>
            <div style={{ marginTop: 16, fontSize: 28, fontWeight: 800, color: palette.accent }}>{r.overall.pct}%</div>
          </div>

          {/* Skill Breakdown */}
          <div style={css.grid2}>
            {["reading", "listening", "writing", "speaking"].map(s => {
              const sk = r[s];
              const col = CEFR_LEVELS[sk.level].color;
              return (
                <div key={s} style={css.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: 22, marginRight: 8 }}>{SKILL_ICONS[s]}</span>
                      <span style={{ fontSize: 16, fontWeight: 700, textTransform: "capitalize" }}>{s}</span>
                    </div>
                    <span style={css.badge(col)}>{sk.level}</span>
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 800, marginTop: 12, color: col }}>{sk.pct}%</div>
                  <div style={css.progress(sk.pct, col)}><div style={css.progressBar(sk.pct, col)} /></div>
                  <div style={{ fontSize: 12, color: palette.textMuted, marginTop: 6 }}>{sk.earned}/{sk.total} points · {CEFR_LEVELS[sk.level].label}</div>
                </div>
              );
            })}
          </div>

          {/* Radar Chart */}
          <div style={{ ...css.card, padding: "16px 8px" }}>
            <div style={css.h3}>Competency Radar</div>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={["reading","listening","writing","speaking"].map(s => ({ skill: s.charAt(0).toUpperCase()+s.slice(1), score: r[s].pct }))}>
                <PolarGrid stroke={palette.border} />
                <PolarAngleAxis dataKey="skill" tick={{ fill: palette.textMuted, fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: palette.textMuted, fontSize: 10 }} />
                <Radar name="Score" dataKey="score" stroke={palette.accent} fill={palette.accent} fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button style={css.btn("primary")} onClick={downloadResults}>⬇ Download Results (CSV)</button>
            <button style={css.btn()} onClick={() => { setAssessmentComplete(false); setAnswers({}); setWrittenAnswers({}); setSpeakingScores({}); setView("home"); }}>← Back to Home</button>
          </div>
        </div>
      );
    }

    if (!started) {
      return (
        <div style={css.container}>
          <h2 style={css.h2}>🎓 New Assessment</h2>
          <div style={css.card}>
            <div style={css.h3}>Candidate Information</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: 12, color: palette.textMuted, display: "block", marginBottom: 4 }}>Full Name *</label>
                <input style={css.input} value={candidateName} onChange={e => setCandidateName(e.target.value)} placeholder="e.g., Priya Sharma" />
              </div>
              <div>
                <label style={{ fontSize: 12, color: palette.textMuted, display: "block", marginBottom: 4 }}>Department *</label>
                <input style={css.input} value={candidateDept} onChange={e => setCandidateDept(e.target.value)} placeholder="e.g., Engineering" />
              </div>
            </div>
            <p style={css.muted}>The assessment covers 4 skill areas with {ALL_QUESTIONS.length} total questions across all CEFR levels (A1–C2). MCQ questions are auto-scored; writing and speaking tasks require evaluator scoring.</p>
            <button style={{ ...css.btn("primary"), marginTop: 16, opacity: (candidateName && candidateDept) ? 1 : 0.4 }}
              disabled={!candidateName || !candidateDept}
              onClick={() => setStarted(true)}>
              Begin Assessment →
            </button>
          </div>
        </div>
      );
    }

    return (
      <div style={css.container}>
        {/* Skill tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          {["reading", "listening", "writing", "speaking"].map(s => {
            const done = QUESTION_BANK[s].every(qu => {
              if (qu.type === "mcq") return answers[qu.id] !== undefined;
              if (qu.type === "written") return writtenAnswers[qu.id]?.text;
              if (qu.type === "speaking") return speakingScores[qu.id] !== undefined;
              return false;
            });
            return (
              <button key={s} style={{
                ...css.btnSm(evalSkill === s),
                ...(done ? { borderColor: palette.success, color: palette.success, background: palette.success + "15" } : {}),
              }}
                onClick={() => { setEvalSkill(s); setQIdx(0); }}>
                {SKILL_ICONS[s]} {s.charAt(0).toUpperCase() + s.slice(1)} {done && "✓"}
              </button>
            );
          })}
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 12, color: palette.textMuted, alignSelf: "center" }}>{totalSkillsDone}/4 sections complete</span>
        </div>

        {/* Question card */}
        <div style={css.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={css.badge(CEFR_LEVELS[q.level].color)}>{q.level}</span>
            <span style={{ fontSize: 12, color: palette.textMuted }}>{qIdx + 1} / {questions.length}</span>
          </div>

          {/* Progress bar for this section */}
          <div style={{ height: 3, background: palette.surfaceAlt, borderRadius: 2, marginBottom: 20 }}>
            <div style={{ height: "100%", width: `${((qIdx + 1) / questions.length) * 100}%`, background: palette.accent, borderRadius: 2, transition: "width 0.3s" }} />
          </div>

          <div style={{ fontSize: 15, lineHeight: 1.7, marginBottom: 20, fontWeight: 500 }}>{q.prompt}</div>

          {q.type === "mcq" && (
            <div>
              {q.options.map((opt, i) => (
                <button key={i} style={css.optionBtn(answers[q.id] === i)}
                  onClick={() => setAnswers({ ...answers, [q.id]: i })}>
                  <span style={{ fontFamily: monoFont, fontSize: 12, marginRight: 10, color: palette.textMuted }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              ))}
            </div>
          )}

          {q.type === "written" && (
            <div>
              <textarea style={css.textarea} placeholder="Associate's written response..."
                value={writtenAnswers[q.id]?.text || ""}
                onChange={e => setWrittenAnswers({ ...writtenAnswers, [q.id]: { ...writtenAnswers[q.id], text: e.target.value } })} />
              <div style={{ marginTop: 12, padding: 14, background: palette.surfaceAlt, borderRadius: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: palette.accent }}>EVALUATOR SCORING</div>
                <div style={{ fontSize: 12, color: palette.textMuted, marginBottom: 8 }}>{q.rubric}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                  {q.criteria.map((c, i) => <span key={i} style={{ ...css.badge(palette.accent), fontSize: 10 }}>{c}</span>)}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <label style={{ fontSize: 12, color: palette.textMuted }}>Score (0–{q.maxScore}):</label>
                  <input type="number" min={0} max={q.maxScore} style={{ ...css.input, width: 70 }}
                    value={writtenAnswers[q.id]?.score || ""}
                    onChange={e => setWrittenAnswers({ ...writtenAnswers, [q.id]: { ...writtenAnswers[q.id], score: Math.min(q.maxScore, Math.max(0, +e.target.value)) } })} />
                  <span style={{ fontSize: 11, color: palette.textMuted }}>/ {q.maxScore}</span>
                </div>
              </div>
            </div>
          )}

          {q.type === "speaking" && (
            <div style={{ padding: 14, background: palette.surfaceAlt, borderRadius: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: palette.warning }}>🎤 EVALUATOR — Score the spoken response</div>
              <div style={{ fontSize: 12, color: palette.textMuted, marginBottom: 8 }}>{q.rubric}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {q.criteria.map((c, i) => <span key={i} style={{ ...css.badge(palette.warning), fontSize: 10 }}>{c}</span>)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <label style={{ fontSize: 12, color: palette.textMuted }}>Score (0–{q.maxScore}):</label>
                <input type="number" min={0} max={q.maxScore} style={{ ...css.input, width: 70 }}
                  value={speakingScores[q.id] || ""}
                  onChange={e => setSpeakingScores({ ...speakingScores, [q.id]: Math.min(q.maxScore, Math.max(0, +e.target.value)) })} />
                <span style={{ fontSize: 11, color: palette.textMuted }}>/ {q.maxScore}</span>
              </div>
            </div>
          )}
        </div>

        {/* Nav buttons */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button style={css.btn()} onClick={() => qIdx > 0 ? setQIdx(qIdx - 1) : null} disabled={qIdx === 0}>← Previous</button>
          <div style={{ display: "flex", gap: 8 }}>
            {qIdx < questions.length - 1 ? (
              <button style={css.btn("primary")} onClick={() => setQIdx(qIdx + 1)}>Next →</button>
            ) : (
              <button style={css.btn("primary")} onClick={() => {
                const skills = ["reading", "listening", "writing", "speaking"];
                const curIdx = skills.indexOf(evalSkill);
                if (curIdx < 3) {
                  setEvalSkill(skills[curIdx + 1]);
                  setQIdx(0);
                } else {
                  setAssessmentComplete(true);
                }
              }}>
                {evalSkill === "speaking" ? "Finish Assessment ✓" : `Next: ${["Listening", "Writing", "Speaking"][["reading", "listening", "writing"].indexOf(evalSkill)]} →`}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ─── QUESTION BANK VIEW ───
  const BankView = () => (
    <div style={css.container}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <h2 style={{ ...css.h2, margin: 0 }}>📚 Question Repository</h2>
        <button style={css.btn("primary")} onClick={downloadBank}>⬇ Download Full Bank (JSON)</button>
      </div>

      {/* Filters */}
      <div style={{ ...css.card, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", padding: 16 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: palette.textMuted }}>FILTER:</span>
        {["all", "reading", "listening", "writing", "speaking"].map(s => (
          <button key={s} style={css.btnSm(bankSkillFilter === s)}
            onClick={() => setBankSkillFilter(s)}>
            {s === "all" ? "All Skills" : `${SKILL_ICONS[s]} ${s.charAt(0).toUpperCase() + s.slice(1)}`}
          </button>
        ))}
        <span style={{ width: 1, height: 20, background: palette.border }} />
        {["all", "A1", "A2", "B1", "B2", "C1", "C2"].map(l => (
          <button key={l} style={{
            ...css.btnSm(bankFilter === l),
            ...(l !== "all" ? { borderColor: bankFilter === l ? CEFR_LEVELS[l].color : palette.border, color: bankFilter === l ? CEFR_LEVELS[l].color : palette.textMuted } : {}),
          }}
            onClick={() => setBankFilter(l)}>{l === "all" ? "All Levels" : l}</button>
        ))}
        <div style={{ flex: 1 }} />
        <input style={{ ...css.input, width: 200 }} placeholder="Search questions..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      <div style={{ fontSize: 12, color: palette.textMuted, marginBottom: 12 }}>Showing {filteredBank.length} of {ALL_QUESTIONS.length} questions</div>

      {/* Table */}
      <div style={{ ...css.card, padding: 0, overflow: "auto" }}>
        <table style={css.table}>
          <thead>
            <tr>
              <th style={css.th}>ID</th>
              <th style={css.th}>Skill</th>
              <th style={css.th}>Level</th>
              <th style={css.th}>Type</th>
              <th style={css.th}>Question / Prompt</th>
              <th style={css.th}>Rubric</th>
            </tr>
          </thead>
          <tbody>
            {filteredBank.map(q => (
              <tr key={q.id} style={{ cursor: "pointer" }}
                onClick={() => setShowScoreModal(q)}
                onMouseEnter={e => e.currentTarget.style.background = palette.surfaceAlt}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <td style={{ ...css.td, fontFamily: monoFont, fontSize: 12 }}>{q.id}</td>
                <td style={css.td}>{SKILL_ICONS[q.skill]}</td>
                <td style={css.td}><span style={css.badge(CEFR_LEVELS[q.level].color)}>{q.level}</span></td>
                <td style={{ ...css.td, fontSize: 11, textTransform: "uppercase", color: palette.textMuted }}>{q.type}</td>
                <td style={{ ...css.td, maxWidth: 350, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontSize: 13 }}>{q.prompt}</td>
                <td style={{ ...css.td, fontSize: 12, color: palette.textMuted, maxWidth: 200, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{q.rubric}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Question Detail Modal */}
      {showScoreModal && (
        <div style={css.modal} onClick={() => setShowScoreModal(null)}>
          <div style={css.modalContent} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={css.badge(CEFR_LEVELS[showScoreModal.level].color)}>{showScoreModal.level} · {SKILL_ICONS[showScoreModal.skill]} {showScoreModal.skill}</span>
              <button style={{ background: "none", border: "none", color: palette.textMuted, cursor: "pointer", fontSize: 18 }} onClick={() => setShowScoreModal(null)}>✕</button>
            </div>
            <div style={{ fontSize: 11, color: palette.textMuted, fontFamily: monoFont, marginBottom: 12 }}>{showScoreModal.id} · {showScoreModal.type.toUpperCase()}</div>
            <div style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{showScoreModal.prompt}</div>
            {showScoreModal.options && (
              <div style={{ marginBottom: 16 }}>
                {showScoreModal.options.map((o, i) => (
                  <div key={i} style={{ padding: "8px 12px", marginBottom: 4, borderRadius: 6, fontSize: 13, background: i === showScoreModal.answer ? palette.success + "22" : palette.surfaceAlt, color: i === showScoreModal.answer ? palette.success : palette.text, fontWeight: i === showScoreModal.answer ? 600 : 400 }}>
                    {String.fromCharCode(65 + i)}. {o} {i === showScoreModal.answer && " ✓"}
                  </div>
                ))}
              </div>
            )}
            <div style={{ padding: 12, background: palette.surfaceAlt, borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4, color: palette.accent }}>SCORING RUBRIC</div>
              <div style={{ fontSize: 13, color: palette.textMuted, lineHeight: 1.6 }}>{showScoreModal.rubric}</div>
              {showScoreModal.criteria && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 8 }}>
                  {showScoreModal.criteria.map((c, i) => <span key={i} style={{ ...css.badge(palette.accent), fontSize: 10 }}>{c}</span>)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── DASHBOARD VIEW ───
  const DashboardView = () => {
    const depts = [...new Set(SAMPLE_ASSOCIATES.map(a => a.dept))];
    const [deptFilter, setDeptFilter] = useState("all");
    const filtered = deptFilter === "all" ? SAMPLE_ASSOCIATES : SAMPLE_ASSOCIATES.filter(a => a.dept === deptFilter);

    // Stats
    const avgOverall = Math.round(filtered.reduce((s, a) => s + (a.reading + a.listening + a.writing + a.speaking) / 4, 0) / filtered.length);
    const levelDist = {};
    filtered.forEach(a => {
      const lvl = scoreToCEFR(Math.round((a.reading + a.listening + a.writing + a.speaking) / 4));
      levelDist[lvl] = (levelDist[lvl] || 0) + 1;
    });
    const pieData = Object.entries(levelDist).map(([k, v]) => ({ name: k, value: v, color: CEFR_LEVELS[k].color }));
    const skillAvg = ["reading", "listening", "writing", "speaking"].map(s => ({
      skill: s.charAt(0).toUpperCase() + s.slice(1),
      avg: Math.round(filtered.reduce((sum, a) => sum + a[s], 0) / filtered.length),
    }));

    const deptData = depts.map(d => {
      const da = SAMPLE_ASSOCIATES.filter(a => a.dept === d);
      return {
        dept: d,
        reading: Math.round(da.reduce((s, a) => s + a.reading, 0) / da.length),
        listening: Math.round(da.reduce((s, a) => s + a.listening, 0) / da.length),
        writing: Math.round(da.reduce((s, a) => s + a.writing, 0) / da.length),
        speaking: Math.round(da.reduce((s, a) => s + a.speaking, 0) / da.length),
      };
    });

    return (
      <div style={css.container}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <h2 style={{ ...css.h2, margin: 0 }}>📊 Admin Dashboard</h2>
          <button style={css.btn("primary")} onClick={downloadDashboard}>⬇ Export Dashboard (CSV)</button>
        </div>

        {/* Dashboard Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {[{ k: "overview", l: "Overview" }, { k: "individuals", l: "Individuals" }, { k: "departments", l: "Departments" }].map(t => (
            <button key={t.k} style={css.btnSm(dashTab === t.k)} onClick={() => setDashTab(t.k)}>{t.l}</button>
          ))}
          <div style={{ flex: 1 }} />
          <select style={{ ...css.input, width: "auto", padding: "6px 12px" }} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="all">All Departments</option>
            {depts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {dashTab === "overview" && (
          <>
            {/* KPI Cards */}
            <div style={css.grid4}>
              <div style={{ ...css.card, ...css.stat }}>
                <div style={{ ...css.statNum, color: palette.accent }}>{filtered.length}</div>
                <div style={css.statLabel}>Associates Assessed</div>
              </div>
              <div style={{ ...css.card, ...css.stat }}>
                <div style={{ ...css.statNum, color: palette.success }}>{avgOverall}%</div>
                <div style={css.statLabel}>Avg Overall Score</div>
              </div>
              <div style={{ ...css.card, ...css.stat }}>
                <div style={{ ...css.statNum, color: CEFR_LEVELS[scoreToCEFR(avgOverall)].color }}>{scoreToCEFR(avgOverall)}</div>
                <div style={css.statLabel}>Avg CEFR Level</div>
              </div>
              <div style={{ ...css.card, ...css.stat }}>
                <div style={{ ...css.statNum, color: palette.warning }}>{filtered.filter(a => Math.round((a.reading+a.listening+a.writing+a.speaking)/4) < 50).length}</div>
                <div style={css.statLabel}>Below B1 (Need Training)</div>
              </div>
            </div>

            {/* Charts Row */}
            <div style={css.grid2}>
              <div style={css.card}>
                <div style={css.h3}>Skill-wise Average</div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={skillAvg} barSize={36}>
                    <CartesianGrid strokeDasharray="3 3" stroke={palette.border} />
                    <XAxis dataKey="skill" tick={{ fill: palette.textMuted, fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: palette.textMuted, fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: palette.surface, border: `1px solid ${palette.border}`, borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="avg" fill={palette.accent} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={css.card}>
                <div style={css.h3}>CEFR Level Distribution</div>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: palette.surface, border: `1px solid ${palette.border}`, borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar */}
            <div style={css.card}>
              <div style={css.h3}>Organisational Competency Profile</div>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={skillAvg}>
                  <PolarGrid stroke={palette.border} />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: palette.textMuted, fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: palette.textMuted, fontSize: 10 }} />
                  <Radar name="Average" dataKey="avg" stroke={palette.accent} fill={palette.accent} fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {dashTab === "individuals" && (
          <div style={{ ...css.card, padding: 0, overflow: "auto" }}>
            <table style={css.table}>
              <thead>
                <tr>
                  <th style={css.th}>Name</th>
                  <th style={css.th}>Department</th>
                  <th style={css.th}>Date</th>
                  <th style={css.th}>📖 Read</th>
                  <th style={css.th}>🎧 Listen</th>
                  <th style={css.th}>✍️ Write</th>
                  <th style={css.th}>🎤 Speak</th>
                  <th style={css.th}>Overall</th>
                  <th style={css.th}>CEFR</th>
                </tr>
              </thead>
              <tbody>
                {filtered.sort((a, b) => {
                  const oa = (a.reading + a.listening + a.writing + a.speaking) / 4;
                  const ob = (b.reading + b.listening + b.writing + b.speaking) / 4;
                  return ob - oa;
                }).map(a => {
                  const overall = Math.round((a.reading + a.listening + a.writing + a.speaking) / 4);
                  const lvl = scoreToCEFR(overall);
                  return (
                    <tr key={a.id}>
                      <td style={{ ...css.td, fontWeight: 600 }}>{a.name}</td>
                      <td style={{ ...css.td, fontSize: 12, color: palette.textMuted }}>{a.dept}</td>
                      <td style={{ ...css.td, fontSize: 12, fontFamily: monoFont, color: palette.textMuted }}>{a.date}</td>
                      <td style={{ ...css.td, fontFamily: monoFont }}>{a.reading}%</td>
                      <td style={{ ...css.td, fontFamily: monoFont }}>{a.listening}%</td>
                      <td style={{ ...css.td, fontFamily: monoFont }}>{a.writing}%</td>
                      <td style={{ ...css.td, fontFamily: monoFont }}>{a.speaking}%</td>
                      <td style={{ ...css.td, fontWeight: 700, fontFamily: monoFont }}>{overall}%</td>
                      <td style={css.td}><span style={css.badge(CEFR_LEVELS[lvl].color)}>{lvl}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {dashTab === "departments" && (
          <>
            <div style={css.card}>
              <div style={css.h3}>Department Comparison</div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={deptData} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke={palette.border} />
                  <XAxis dataKey="dept" tick={{ fill: palette.textMuted, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: palette.textMuted, fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: palette.surface, border: `1px solid ${palette.border}`, borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="reading" fill="#3498db" name="Reading" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="listening" fill="#e67e22" name="Listening" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="writing" fill="#2ecc71" name="Writing" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="speaking" fill="#9b59b6" name="Speaking" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={css.grid2}>
              {deptData.map(d => {
                const avg = Math.round((d.reading + d.listening + d.writing + d.speaking) / 4);
                const lvl = scoreToCEFR(avg);
                return (
                  <div key={d.dept} style={css.card}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div style={{ fontWeight: 700 }}>{d.dept}</div>
                      <span style={css.badge(CEFR_LEVELS[lvl].color)}>{lvl} · {avg}%</span>
                    </div>
                    {["reading", "listening", "writing", "speaking"].map(s => (
                      <div key={s} style={{ marginTop: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: palette.textMuted }}>
                          <span>{SKILL_ICONS[s]} {s}</span>
                          <span>{d[s]}%</span>
                        </div>
                        <div style={css.progress(d[s], palette.accent)}><div style={css.progressBar(d[s], palette.accent)} /></div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  };

  // ─── RENDER ───
  return (
    <div style={css.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* Nav */}
      <nav style={css.nav}>
        <div style={css.navBrand} onClick={() => setView("home")}>CEFR Assess</div>
        <div style={css.navLinks}>
          {[
            { k: "home", l: "🏠 Home" },
            { k: "assess", l: "📝 Assess" },
            { k: "bank", l: "📚 Repository" },
            { k: "dashboard", l: "📊 Dashboard" },
          ].map(n => (
            <button key={n.k} style={css.navBtn(view === n.k)} onClick={() => setView(n.k)}>{n.l}</button>
          ))}
        </div>
      </nav>

      {/* Views */}
      {view === "home" && <HomeView />}
      {view === "assess" && <AssessView />}
      {view === "bank" && <BankView />}
      {view === "dashboard" && <DashboardView />}
    </div>
  );
}
