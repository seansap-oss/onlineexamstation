"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { useExamStationStore } from "../store/useExamStationStore";
import type { DifficultyLevel, Exam, ProctoringMode, Question } from "../types";
import { generateQuestionsFromInput, parseBulkQuestionsCsv } from "../utils/aiQuestionGenerator";

type AdminTab = "overview" | "exams" | "questions" | "ai" | "students" | "proctoring" | "branding";

const TAB_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ElementType; color: string }> = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, color: "text-indigo-600" },
  { id: "exams", label: "Exams & Builder", icon: BookOpen, color: "text-cyan-600" },
  { id: "ai", label: "AI Generator", icon: Sparkles, color: "text-fuchsia-600" },
  { id: "questions", label: "Question Bank & CSV", icon: FileSpreadsheet, color: "text-emerald-600" },
  { id: "students", label: "Students & Batches", icon: Users, color: "text-amber-600" },
  { id: "proctoring", label: "Proctoring Audit", icon: Camera, color: "text-rose-600" },
  { id: "branding", label: "White-Label Settings", icon: Palette, color: "text-violet-600" },
];

export function AdminDashboard() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams?.get("tab") as AdminTab) || "overview";
  const [activeTab, setActiveTab] = useState<AdminTab>(
    TAB_ITEMS.some((t) => t.id === initialTab) ? initialTab : "overview"
  );

  useEffect(() => {
    const t = searchParams?.get("tab") as AdminTab;
    if (t && TAB_ITEMS.some((x) => x.id === t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const {
    branding,
    questions,
    exams,
    students,
    attempts,
    updateBranding,
    addQuestion,
    addQuestionsBulk,
    deleteQuestion,
    createExam,
    toggleExamPublish,
    deleteExam,
    addStudent,
    resetDemoData,
  } = useExamStationStore();

  const [toast, setToast] = useState<string | null>(null);
  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  // Exam Builder State
  const [showNewExam, setShowNewExam] = useState(false);
  const [exTitle, setExTitle] = useState("");
  const [exSubtitle, setExSubtitle] = useState("");
  const [exCategory, setExCategory] = useState<Exam["category"]>("Custom");
  const [exDuration, setExDuration] = useState(30);
  const [exProctoring, setExProctoring] = useState<ProctoringMode>("Strict AI");
  const [exSelectedQids, setExSelectedQids] = useState<string[]>([]);

  // Question Bank Filter & Bulk CSV State
  const [qSearch, setQSearch] = useState("");
  const [qSubjectFilter, setQSubjectFilter] = useState("All");
  const [csvText, setCsvText] = useState(
    `Subject,Prompt,OptionA,OptionB,OptionC,OptionD,Correct,Marks,Negative,Explanation\nPhysics,SI unit of electric flux is?,Weber,Volt-meter,Tesla,Coulomb,B,4,1,Electric flux = E * A = (V/m) * m^2 = V*m.`
  );
  const [showCsvModal, setShowCsvModal] = useState(false);

  // Manual Question Form
  const [mSubject, setMSubject] = useState("Physics");
  const [mPrompt, setMPrompt] = useState("");
  const [mOptA, setMOptA] = useState("");
  const [mOptB, setMOptB] = useState("");
  const [mOptC, setMOptC] = useState("");
  const [mOptD, setMOptD] = useState("");
  const [mCorrect, setMCorrect] = useState("0");

  // AI Question Generator State
  const [aiNotes, setAiNotes] = useState(
    "Newton's Second Law states that net force equals mass times acceleration (F = ma). Momentum is conserved in isolated collisions when external impulse is zero. Elastic collisions preserve both linear momentum and total kinetic energy."
  );
  const [aiSubject, setAiSubject] = useState("Physics");
  const [aiDifficulty, setAiDifficulty] = useState<DifficultyLevel>("Medium");
  const [aiCount, setAiCount] = useState(4);
  const [aiPreview, setAiPreview] = useState<Question[]>([]);

  // Add Student State
  const [stuName, setStuName] = useState("");
  const [stuEmail, setStuEmail] = useState("");
  const [stuBatch, setStuBatch] = useState("JEE Alpha 2027");

  const subjects = useMemo(() => ["All", ...Array.from(new Set(questions.map((q) => q.subject)))], [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchSubj = qSubjectFilter === "All" || q.subject === qSubjectFilter;
      const matchSearch =
        !qSearch.trim() ||
        q.prompt.toLowerCase().includes(qSearch.toLowerCase()) ||
        q.subject.toLowerCase().includes(qSearch.toLowerCase()) ||
        q.topic.toLowerCase().includes(qSearch.toLowerCase());
      return matchSubj && matchSearch;
    });
  }, [questions, qSearch, qSubjectFilter]);

  function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    const chosen = exSelectedQids.length > 0 ? exSelectedQids : questions.slice(0, 5).map((q) => q.id);
    const created: Exam = {
      id: `exam-${Date.now()}`,
      title: exTitle.trim() || "Custom Institute Assessment",
      subtitle: exSubtitle.trim() || "Timed CBT Assessment · Automated Scoring",
      category: exCategory,
      durationMinutes: exDuration || 30,
      passingPercent: 50,
      proctoringMode: exProctoring,
      allowLanguageSwitch: true,
      shuffleQuestions: false,
      published: true,
      priceInr: 0,
      priceUsd: 0,
      isFree: true,
      scheduledLabel: "Published Now",
      bannerGradient: "from-indigo-600 via-violet-600 to-cyan-500",
      questionIds: chosen,
      topperScorePercent: 90,
      averageScorePercent: 62,
      totalRegistered: 120,
    };
    createExam(created);
    setExTitle("");
    setExSubtitle("");
    setExSelectedQids([]);
    setShowNewExam(false);
    showToast(`Exam "${created.title}" published with ${chosen.length} questions!`);
  }

  function handleGenerateAi() {
    const items = generateQuestionsFromInput({
      topicOrNotes: aiNotes,
      subject: aiSubject,
      difficulty: aiDifficulty,
      count: aiCount,
      marks: 4,
      negativeMarks: 1,
    });
    setAiPreview(items);
    showToast(`AI generated ${items.length} structured MCQs with explanations.`);
  }

  function handleSaveAiToBank(alsoCreateExam: boolean) {
    if (aiPreview.length === 0) return;
    addQuestionsBulk(aiPreview);
    if (alsoCreateExam) {
      const created: Exam = {
        id: `exam-ai-${Date.now()}`,
        title: `AI Test: ${aiSubject} (${aiDifficulty})`,
        subtitle: `Auto-built from notes · ${aiPreview.length} MCQs`,
        category: "Custom",
        durationMinutes: Math.max(10, aiPreview.length * 2),
        passingPercent: 50,
        proctoringMode: "Standard",
        allowLanguageSwitch: false,
        shuffleQuestions: false,
        published: true,
        priceInr: 0,
        priceUsd: 0,
        isFree: true,
        scheduledLabel: "Instant AI Publish",
        bannerGradient: "from-fuchsia-600 via-violet-600 to-cyan-500",
        questionIds: aiPreview.map((q) => q.id),
        topperScorePercent: 88,
        averageScorePercent: 60,
        totalRegistered: 50,
      };
      createExam(created);
      showToast(`Saved ${aiPreview.length} questions & published "${created.title}"!`);
      setActiveTab("exams");
    } else {
      showToast(`Added ${aiPreview.length} AI questions to Question Bank!`);
    }
    setAiPreview([]);
  }

  function handleImportCsv() {
    const { questions: parsed, errors } = parseBulkQuestionsCsv(csvText);
    if (parsed.length > 0) {
      addQuestionsBulk(parsed);
      setShowCsvModal(false);
      showToast(
        `Imported ${parsed.length} questions from CSV/Excel${errors.length ? ` (${errors.length} rows skipped)` : ""}.`
      );
    } else {
      showToast(errors[0] || "Could not parse any rows. Check column format.");
    }
  }

  function handleAddManualQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!mPrompt.trim()) return;
    addQuestion({
      id: `q-man-${Date.now()}`,
      subject: mSubject.trim() || "General",
      topic: "Faculty Question",
      type: "mcq",
      difficulty: "Medium",
      prompt: mPrompt.trim(),
      options: [mOptA || "Option A", mOptB || "Option B", mOptC || "Option C", mOptD || "Option D"],
      correctAnswer: mCorrect,
      marks: 4,
      negativeMarks: 1,
      explanation: "Faculty verified answer key.",
      createdBy: "manual",
    });
    setMPrompt("");
    setMOptA("");
    setMOptB("");
    setMOptC("");
    setMOptD("");
    showToast("Question added to bank.");
  }

  function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!stuName.trim() || !stuEmail.trim()) return;
    addStudent({
      id: `stu-${Date.now()}`,
      name: stuName.trim(),
      email: stuEmail.trim(),
      phone: "+91 98000 12345",
      batch: stuBatch,
      enrolledCourses: ["bundle-jee"],
      examsTaken: 0,
      avgScorePercent: 0,
      status: "Invited",
      joinedAt: new Date().toISOString().slice(0, 10),
    });
    setStuName("");
    setStuEmail("");
    showToast(`Invitation created for ${stuName.trim()}.`);
  }

  const flaggedAttempts = attempts.filter((a) => a.integrityScore < 95 || a.violations.length > 0);

  return (
    <div className="min-h-screen bg-aurora-mesh flex flex-col">
      <BrandHeader whiteLabelMode />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-indigo-400/40 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-6 flex-1">
        {/* Left Navigation Rail */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="glass-card rounded-3xl p-4 shadow-sm">
            <div className="px-3 pb-3 mb-2 border-b border-slate-100">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                Institute Control Center
              </div>
              <div className="text-sm font-extrabold text-slate-900 truncate">{branding.instituteName}</div>
            </div>
            <div className="space-y-1">
              {TAB_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? "text-white" : item.color}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.id === "proctoring" && flaggedAttempts.length > 0 && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                          isActive ? "bg-white/20 text-white" : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {flaggedAttempts.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 space-y-3 shadow-lg">
            <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider">Quick Launch</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Preview the exact student experience with your live white-label branding and active tests.
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href="/portal"
                className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-center border border-white/15"
              >
                Open Student Portal →
              </Link>
              <button
                onClick={() => {
                  resetDemoData();
                  showToast("Workspace demo data restored to default.");
                }}
                className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-slate-300 flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Panel */}
        <main className="lg:col-span-9 space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Published Exams",
                    value: exams.length,
                    sub: "Live & scheduled CBT",
                    grad: "from-indigo-500 to-cyan-500",
                    icon: BookOpen,
                  },
                  {
                    label: "Question Bank",
                    value: questions.length,
                    sub: `${subjects.length - 1} active subjects`,
                    grad: "from-fuchsia-500 to-violet-600",
                    icon: Sparkles,
                  },
                  {
                    label: "Enrolled Students",
                    value: students.length,
                    sub: "Across 4 batches",
                    grad: "from-emerald-500 to-teal-500",
                    icon: Users,
                  },
                  {
                    label: "Proctored Attempts",
                    value: attempts.length,
                    sub: `${flaggedAttempts.length} flagged for review`,
                    grad: "from-amber-500 to-rose-500",
                    icon: ShieldCheck,
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="glass-card rounded-3xl p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">{kpi.label}</span>
                        <div
                          className={`w-9 h-9 rounded-xl bg-gradient-to-br ${kpi.grad} text-white flex items-center justify-center shadow`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="mt-3 text-3xl font-extrabold text-slate-900">{kpi.value}</div>
                      <div className="mt-1 text-xs text-slate-500 font-medium">{kpi.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Action Banner */}
              <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-100">
                    AI Workflow Ready
                  </div>
                  <h2 className="text-xl font-extrabold mt-1">
                    Turn Lecture Notes into a Live Proctored Exam in 10 Seconds
                  </h2>
                  <p className="text-xs sm:text-sm text-indigo-100 mt-1">
                    Generate MCQs with solutions automatically or paste bulk rows from Excel/CSV.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("ai")}
                  className="px-5 py-3 rounded-2xl bg-white text-indigo-700 font-extrabold text-sm shadow-lg shrink-0 hover:scale-[1.02] transition-transform"
                >
                  Open AI Generator ✨
                </button>
              </div>

              {/* Recent Exam Attempts */}
              <div className="glass-card rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-extrabold text-slate-900">Recent Student Exam Submissions</h3>
                  <button
                    onClick={() => setActiveTab("proctoring")}
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    View Proctoring Logs →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-2.5 pr-4">Candidate</th>
                        <th className="py-2.5 px-3">Assessment</th>
                        <th className="py-2.5 px-3">Score</th>
                        <th className="py-2.5 px-3">Integrity</th>
                        <th className="py-2.5 pl-3 text-right">Analytics</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attempts.map((att) => (
                        <tr key={att.id} className="hover:bg-slate-50/80">
                          <td className="py-3 pr-4">
                            <div className="font-bold text-slate-900">{att.studentName}</div>
                            <div className="text-xs text-slate-500">{att.batchName}</div>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-700">{att.examTitle}</td>
                          <td className="py-3 px-3">
                            <span className="font-extrabold text-indigo-700">
                              {att.scoreObtained}/{att.maxScore}
                            </span>{" "}
                            <span className="text-xs text-slate-500">({att.percentage}%)</span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                att.integrityScore >= 90
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {att.integrityScore}%
                            </span>
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <Link
                              href={`/results/${att.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-indigo-600"
                            >
                              <Eye className="w-3.5 h-3.5" /> Report
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* EXAMS & BUILDER TAB */}
          {activeTab === "exams" && (
            <div className="space-y-6">
              <div className="glass-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Exams &amp; Test Series Manager</h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Build new timed CBT exams, toggle Strict AI proctoring, or preview live as a student.
                  </p>
                </div>
                <button
                  onClick={() => setShowNewExam((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-sm font-extrabold shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showNewExam ? "Close Builder" : "Create New Exam"}</span>
                </button>
              </div>

              {showNewExam && (
                <form onSubmit={handleCreateExam} className="glass-card rounded-3xl p-6 space-y-4 border-2 border-indigo-200">
                  <h3 className="text-base font-extrabold text-slate-900">New CBT Assessment Setup</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Exam Title</label>
                      <input
                        required
                        value={exTitle}
                        onChange={(e) => setExTitle(e.target.value)}
                        placeholder="e.g., Physics Chapter 4 Mock Test"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                      <select
                        value={exCategory}
                        onChange={(e) => setExCategory(e.target.value as Exam["category"])}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="Custom">Custom Institute Test</option>
                        <option value="Engineering (JEE)">Engineering (JEE)</option>
                        <option value="Civil Services">Civil Services</option>
                        <option value="Corporate Hiring">Corporate Hiring</option>
                        <option value="School Olympiad">School Olympiad</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Duration (Minutes)</label>
                      <input
                        type="number"
                        min={5}
                        max={240}
                        value={exDuration}
                        onChange={(e) => setExDuration(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Proctoring Mode</label>
                      <select
                        value={exProctoring}
                        onChange={(e) => setExProctoring(e.target.value as ProctoringMode)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="Strict AI">Strict AI (Webcam + Fullscreen + Tab Lock)</option>
                        <option value="Standard">Standard (Tab &amp; Copy Guard)</option>
                        <option value="Off">Off (Open Practice Mode)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Select Questions ({exSelectedQids.length || "Default first 5"} chosen)
                    </label>
                    <div className="max-h-48 overflow-y-auto rounded-2xl border border-slate-200 divide-y divide-slate-100 bg-white">
                      {questions.map((q) => {
                        const checked = exSelectedQids.includes(q.id);
                        return (
                          <label
                            key={q.id}
                            className="flex items-start gap-3 p-3 hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setExSelectedQids((prev) =>
                                  checked ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                                )
                              }
                              className="mt-0.5 rounded text-indigo-600"
                            />
                            <div>
                              <span className="font-bold text-indigo-700 mr-2">[{q.subject}]</span>
                              <span className="text-slate-700">{q.prompt.slice(0, 110)}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700"
                    >
                      Save &amp; Publish Exam
                    </button>
                  </div>
                </form>
              )}

              <div className="grid md:grid-cols-2 gap-5">
                {exams.map((ex) => (
                  <div key={ex.id} className="glass-card rounded-3xl overflow-hidden shadow-sm flex flex-col">
                    <div className={`bg-gradient-to-r ${ex.bannerGradient} p-5 text-white`}>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/20">{ex.category}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/30">{ex.proctoringMode}</span>
                      </div>
                      <h3 className="mt-3 text-lg font-extrabold">{ex.title}</h3>
                      <p className="text-xs text-white/90 mt-1">{ex.subtitle}</p>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-slate-100 p-2">
                          <div className="font-extrabold text-slate-900">{ex.questionIds.length}</div>
                          <div className="text-slate-500">Questions</div>
                        </div>
                        <div className="rounded-xl bg-slate-100 p-2">
                          <div className="font-extrabold text-slate-900">{ex.durationMinutes}m</div>
                          <div className="text-slate-500">Duration</div>
                        </div>
                        <div className="rounded-xl bg-slate-100 p-2">
                          <div className="font-extrabold text-slate-900">{ex.totalRegistered}</div>
                          <div className="text-slate-500">Students</div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => toggleExamPublish(ex.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                            ex.published ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {ex.published ? "● Published" : "○ Draft"}
                        </button>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/exam/${ex.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                          >
                            <Play className="w-3.5 h-3.5" /> Test Live
                          </Link>
                          <button
                            onClick={() => deleteExam(ex.id)}
                            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete exam"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI GENERATOR TAB */}
          {activeTab === "ai" && (
            <div className="space-y-6">
              <div className="glass-card rounded-3xl p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-fuchsia-100 text-fuchsia-700 text-xs font-bold mb-2">
                      <Sparkles className="w-3.5 h-3.5" /> AI EXAM STUDIO
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Paste Study Notes or a Topic → Generate Ready-to-Publish MCQs
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Works instantaneously right inside the platform with automatic answer keys and explanations.
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Subject</label>
                    <input
                      value={aiSubject}
                      onChange={(e) => setAiSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Difficulty</label>
                    <select
                      value={aiDifficulty}
                      onChange={(e) => setAiDifficulty(e.target.value as DifficultyLevel)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Questions Count</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={aiCount}
                      onChange={(e) => setAiCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Paste Syllabus Paragraph, Lecture Notes, or Topic Name
                  </label>
                  <textarea
                    rows={4}
                    value={aiNotes}
                    onChange={(e) => setAiNotes(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                  />
                </div>

                <button
                  onClick={handleGenerateAi}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 text-white font-extrabold text-sm shadow-lg shadow-fuchsia-500/20 hover:scale-[1.01] transition-transform"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate {aiCount} Questions Now</span>
                </button>
              </div>

              {aiPreview.length > 0 && (
                <div className="glass-card rounded-3xl p-6 space-y-4 border-2 border-fuchsia-200">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Generated Preview ({aiPreview.length} Questions)
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSaveAiToBank(false)}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                      >
                        Save to Question Bank
                      </button>
                      <button
                        onClick={() => handleSaveAiToBank(true)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                      >
                        Save &amp; Publish as New Exam →
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {aiPreview.map((q, idx) => (
                      <div key={q.id} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-fuchsia-700">
                            Q{idx + 1} · {q.subject} ({q.difficulty})
                          </span>
                          <span className="text-emerald-700 font-bold">
                            Answer: {["A", "B", "C", "D"][Number(q.correctAnswer)]}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 whitespace-pre-line">{q.prompt}</p>
                        <div className="grid sm:grid-cols-2 gap-2 text-xs">
                          {q.options?.map((o, i) => (
                            <div
                              key={i}
                              className={`px-3 py-2 rounded-xl border ${
                                String(i) === q.correctAnswer
                                  ? "bg-emerald-50 border-emerald-300 font-bold text-emerald-900"
                                  : "bg-slate-50 border-slate-200 text-slate-700"
                              }`}
                            >
                              {["A", "B", "C", "D"][i]}. {o}
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500">Explanation: {q.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* QUESTION BANK & BULK CSV TAB */}
          {activeTab === "questions" && (
            <div className="space-y-6">
              <div className="glass-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Question Bank ({questions.length} Items)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Add faculty questions individually or paste bulk rows straight from Excel / CSV.
                  </p>
                </div>
                <button
                  onClick={() => setShowCsvModal((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 text-white text-sm font-extrabold shadow"
                >
                  <Upload className="w-4 h-4" />
                  <span>{showCsvModal ? "Hide Bulk Importer" : "Bulk Excel / CSV Import"}</span>
                </button>
              </div>

              {showCsvModal && (
                <div className="glass-card rounded-3xl p-6 space-y-3 border-2 border-emerald-200">
                  <div className="text-sm font-extrabold text-slate-900">
                    Paste CSV or Tab-Delimited Excel Rows
                  </div>
                  <p className="text-xs text-slate-500">
                    Columns: <code>Subject, Prompt, OptionA, OptionB, OptionC, OptionD, Correct(A-D), Marks, Negative, Explanation</code>
                  </p>
                  <textarea
                    rows={5}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-slate-200 font-mono text-xs bg-white"
                  />
                  <button
                    onClick={handleImportCsv}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700"
                  >
                    Parse &amp; Import Questions
                  </button>
                </div>
              )}

              {/* Quick Manual Add */}
              <form onSubmit={handleAddManualQuestion} className="glass-card rounded-3xl p-5 space-y-3">
                <div className="text-sm font-extrabold text-slate-900">Quick Add Question</div>
                <div className="grid sm:grid-cols-4 gap-3">
                  <input
                    value={mSubject}
                    onChange={(e) => setMSubject(e.target.value)}
                    placeholder="Subject (e.g. Physics)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    required
                    value={mPrompt}
                    onChange={(e) => setMPrompt(e.target.value)}
                    placeholder="Enter question prompt..."
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <select
                    value={mCorrect}
                    onChange={(e) => setMCorrect(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="0">Correct: Option A</option>
                    <option value="1">Correct: Option B</option>
                    <option value="2">Correct: Option C</option>
                    <option value="3">Correct: Option D</option>
                  </select>
                </div>
                <div className="grid sm:grid-cols-5 gap-2">
                  <input
                    value={mOptA}
                    onChange={(e) => setMOptA(e.target.value)}
                    placeholder="Option A"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    value={mOptB}
                    onChange={(e) => setMOptB(e.target.value)}
                    placeholder="Option B"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    value={mOptC}
                    onChange={(e) => setMOptC(e.target.value)}
                    placeholder="Option C"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    value={mOptD}
                    onChange={(e) => setMOptD(e.target.value)}
                    placeholder="Option D"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700"
                  >
                    + Add Question
                  </button>
                </div>
              </form>

              {/* Filter + Question List */}
              <div className="glass-card rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                    <input
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      placeholder="Search questions or topics..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {subjects.map((sub) => (
                      <button
                        key={sub}
                        onClick={() => setQSubjectFilter(sub)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                          qSubjectFilter === sub
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredQuestions.map((q) => (
                    <div key={q.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">{q.subject}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 uppercase">{q.type}</span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700">{q.difficulty}</span>
                          <span className="text-emerald-700">+{q.marks} / -{q.negativeMarks}</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{q.prompt}</div>
                      </div>
                      <button
                        onClick={() => deleteQuestion(q.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STUDENTS TAB */}
          {activeTab === "students" && (
            <div className="space-y-6">
              <form onSubmit={handleAddStudent} className="glass-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                  <UserPlus className="w-5 h-5 text-indigo-600" />
                  <span>Enroll or Invite Student to Institute Portal</span>
                </div>
                <div className="grid sm:grid-cols-4 gap-3">
                  <input
                    required
                    value={stuName}
                    onChange={(e) => setStuName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    required
                    type="email"
                    value={stuEmail}
                    onChange={(e) => setStuEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    value={stuBatch}
                    onChange={(e) => setStuBatch(e.target.value)}
                    placeholder="Batch Name"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700"
                  >
                    + Send Invite
                  </button>
                </div>
              </form>

              <div className="glass-card rounded-3xl p-6">
                <h3 className="text-lg font-extrabold text-slate-900 mb-4">Enrolled Students ({students.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-2.5 pr-4">Student</th>
                        <th className="py-2.5 px-3">Batch</th>
                        <th className="py-2.5 px-3">Exams</th>
                        <th className="py-2.5 px-3">Avg Score</th>
                        <th className="py-2.5 pl-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.map((st) => (
                        <tr key={st.id} className="hover:bg-slate-50/80">
                          <td className="py-3 pr-4">
                            <div className="font-bold text-slate-900">{st.name}</div>
                            <div className="text-xs text-slate-500">{st.email}</div>
                          </td>
                          <td className="py-3 px-3 text-slate-700 font-medium">{st.batch}</td>
                          <td className="py-3 px-3 font-bold">{st.examsTaken}</td>
                          <td className="py-3 px-3 font-bold text-indigo-700">{st.avgScorePercent}%</td>
                          <td className="py-3 pl-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                st.status === "Active"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : st.status === "Flagged"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {st.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PROCTORING AUDIT TAB */}
          {activeTab === "proctoring" && (
            <div className="space-y-6">
              <div className="glass-card rounded-3xl p-6">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                  <span>AI Proctoring &amp; Integrity Audit Feed</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Every real exam taken in the CBT runner automatically logs tab-switches, copy attempts, and live camera
                  snapshots here.
                </p>

                <div className="mt-5 space-y-4">
                  {attempts.map((att) => (
                    <div
                      key={att.id}
                      className={`rounded-2xl p-5 border ${
                        att.integrityScore >= 90 ? "bg-white border-slate-200" : "bg-rose-50/60 border-rose-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-extrabold text-slate-900">
                            {att.studentName}{" "}
                            <span className="text-xs font-medium text-slate-500">· {att.examTitle}</span>
                          </div>
                          <div className="text-xs text-slate-500">Submitted: {att.submittedAt}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                              att.integrityScore >= 90
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-rose-600 text-white"
                            }`}
                          >
                            Integrity: {att.integrityScore}%
                          </span>
                          <Link
                            href={`/results/${att.id}`}
                            className="px-3 py-1 rounded-xl bg-slate-900 text-white text-xs font-bold"
                          >
                            Full Report
                          </Link>
                        </div>
                      </div>

                      {att.violations.length > 0 ? (
                        <div className="mt-3 space-y-1.5">
                          {att.violations.map((v) => (
                            <div
                              key={v.id}
                              className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-rose-200 text-rose-800"
                            >
                              <span className="flex items-center gap-2 font-semibold">
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                                [{v.timestamp}] {v.detail}
                              </span>
                              <span className="font-bold">-{v.penalty}%</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-2 text-xs text-emerald-700 font-semibold">
                          ✓ Clean session — zero tab switches or suspicious activity detected.
                        </div>
                      )}

                      {att.snapshots.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {att.snapshots.map((src, i) => (
                            <img
                              key={i}
                              src={src}
                              alt={`Webcam check ${i + 1}`}
                              className="w-24 h-16 object-cover rounded-xl border border-slate-300"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* WHITE-LABEL BRANDING TAB */}
          {activeTab === "branding" && (
            <div className="glass-card rounded-3xl p-6 space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-600" />
                  <span>White-Label Institute Customizer (Instant Live Rebrand)</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Change your institute name, domain, and color theme below — your Student Portal and CBT Runner update
                  immediately.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Institute Name</label>
                  <input
                    value={branding.instituteName}
                    onChange={(e) => updateBranding({ instituteName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Logo Initials (2 chars)</label>
                  <input
                    maxLength={3}
                    value={branding.logoInitials}
                    onChange={(e) => updateBranding({ logoInitials: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Custom Portal Domain</label>
                  <input
                    value={branding.customDomain}
                    onChange={(e) => updateBranding({ customDomain: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Support Email</label>
                  <input
                    value={branding.supportEmail}
                    onChange={(e) => updateBranding({ supportEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">Brand Gradient Theme</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      { id: "indigo-cyan", label: "Indigo + Cyan", grad: "from-indigo-600 to-cyan-500" },
                      { id: "violet-rose", label: "Violet + Rose", grad: "from-violet-600 to-rose-500" },
                      { id: "emerald-teal", label: "Emerald + Teal", grad: "from-emerald-600 to-teal-500" },
                      { id: "amber-orange", label: "Amber + Sunset", grad: "from-amber-500 to-rose-500" },
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => {
                        updateBranding({ themePreset: preset.id });
                        showToast(`Theme updated to ${preset.label}!`);
                      }}
                      className={`p-3 rounded-2xl border-2 text-left transition-all ${
                        branding.themePreset === preset.id
                          ? "border-slate-900 shadow-md"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className={`h-8 rounded-xl bg-gradient-to-r ${preset.grad} mb-2`} />
                      <div className="text-xs font-bold text-slate-900">{preset.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <div className="text-xs text-slate-600">
                  Active Coupons: <strong>SCHOLAR50</strong> (50% off), <strong>WELCOME20</strong> (20% off)
                </div>
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-indigo-600"
                >
                  <Award className="w-4 h-4" /> Preview Branded Portal →
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
