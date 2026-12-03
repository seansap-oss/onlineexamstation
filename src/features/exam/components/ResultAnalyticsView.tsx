"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldCheck,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { useExamStationStore } from "../store/useExamStationStore";
import { downloadScorecardPdf } from "../utils/pdfCertificate";
import type { Question } from "../types";

export function ResultAnalyticsView({ attemptId }: { attemptId: string }) {
  const { branding, attempts, exams, questions, aiRouter } = useExamStationStore();
  const [filter, setFilter] = useState<"all" | "correct" | "wrong" | "unattempted">("all");
  const [essayGrades, setEssayGrades] = useState<
    Record<
      string,
      {
        score: number;
        maxScore: number;
        feedback: string;
        strengths: string[];
        improvements: string[];
        gradedBy: string;
      }
    >
  >({});
  const [gradingQid, setGradingQid] = useState<string | null>(null);

  async function handleGradeEssay(q: Question, studentAnswer: string) {
    setGradingQid(q.id);
    try {
      const res = await fetch("/api/ai/grade-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: q.prompt,
          rubric: `${q.correctAnswer} ${q.explanation}`,
          studentAnswer,
          maxScore: q.marks,
          provider: aiRouter.provider,
          model: aiRouter.model,
          baseUrl: aiRouter.baseUrl,
          apiKey: aiRouter.apiKey,
        }),
      });
      const data = await res.json();
      setEssayGrades((prev) => ({ ...prev, [q.id]: data }));
    } finally {
      setGradingQid(null);
    }
  }

  const attempt = useMemo(
    () => attempts.find((a) => a.id === attemptId) || attempts[0],
    [attempts, attemptId]
  );

  const exam = useMemo(
    () => exams.find((e) => e.id === attempt.examId) || exams[0],
    [exams, attempt.examId]
  );

  const examQuestions = useMemo(() => {
    const qList = exam.questionIds
      .map((qid) => questions.find((q) => q.id === qid))
      .filter((q): q is Question => Boolean(q));
    return qList.length > 0 ? qList : questions.slice(0, 5);
  }, [exam, questions]);

  function getStatus(q: Question) {
    const ans = attempt.answers[q.id];
    if (!ans || ans.trim() === "") return "unattempted";
    if (q.type === "mcq") return ans.trim() === q.correctAnswer.trim() ? "correct" : "wrong";
    if (q.type === "numerical") {
      return Math.abs(parseFloat(ans) - parseFloat(q.correctAnswer)) < 0.01 ? "correct" : "wrong";
    }
    if (q.type === "multi") {
      const n1 = ans.split(",").map((s) => s.trim()).filter(Boolean).sort().join(",");
      const n2 = q.correctAnswer.split(",").map((s) => s.trim()).filter(Boolean).sort().join(",");
      return n1 === n2 ? "correct" : "wrong";
    }
    return ans.trim().length >= 25 ? "correct" : "wrong";
  }

  const filteredQuestions = examQuestions.filter((q) => {
    if (filter === "all") return true;
    return getStatus(q) === filter;
  });

  return (
    <div className="min-h-screen bg-aurora-mesh flex flex-col">
      <BrandHeader whiteLabelMode />

      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/portal" className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to Student Portal
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={`/exam/${exam.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retake Exam
            </Link>
            <button
              onClick={() => downloadScorecardPdf(attempt, branding)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs sm:text-sm font-extrabold shadow-md hover:opacity-95"
            >
              <Download className="w-4 h-4" /> Download PDF Certificate
            </button>
          </div>
        </div>

        {/* Celebratory Banner */}
        <div className="rounded-3xl bg-hero-vivid text-white p-6 sm:p-8 shadow-xl grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300">
              <Trophy className="w-4 h-4" />
              <span>{attempt.passed ? "QUALIFIED · OFFICIAL SCORECARD" : "COMPLETED · PERFORMANCE REPORT"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{attempt.examTitle}</h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Candidate: <strong>{attempt.studentName}</strong> ({attempt.studentEmail}) · Submitted{" "}
              {attempt.submittedAt}
            </p>
          </div>

          <div className="md:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs text-cyan-200 font-semibold">Total Score</div>
              <div className="text-2xl font-extrabold mt-0.5">
                {attempt.scoreObtained} <span className="text-sm text-slate-300">/ {attempt.maxScore}</span>
              </div>
              <div className="text-xs text-emerald-300 font-bold mt-1">{attempt.percentage}% Overall</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs text-amber-200 font-semibold">All-India Est. Rank</div>
              <div className="text-2xl font-extrabold mt-0.5">#{attempt.estimatedRank}</div>
              <div className="text-xs text-amber-300 font-bold mt-1">{attempt.percentile} Percentile</div>
            </div>
          </div>
        </div>

        {/* Metrics + Benchmark Bars */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600" />
              <span>You vs. Topper vs. Batch Average</span>
            </h2>

            {[
              { label: "Your Score", val: attempt.percentage, grad: "from-indigo-600 to-cyan-500" },
              { label: "Topper Benchmark", val: exam.topperScorePercent, grad: "from-emerald-500 to-teal-500" },
              { label: "Batch Average", val: exam.averageScorePercent, grad: "from-amber-400 to-orange-500" },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>{bar.label}</span>
                  <span>{bar.val}%</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar.grad}`}
                    style={{ width: `${Math.min(100, Math.max(4, bar.val))}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="grid grid-cols-3 gap-2 pt-3 text-center text-xs">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-800 font-bold">
                ✓ {attempt.correctCount} Correct
              </div>
              <div className="rounded-xl bg-rose-50 p-2.5 text-rose-800 font-bold">
                ✕ {attempt.wrongCount} Wrong
              </div>
              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700 font-bold">
                • {attempt.unattemptedCount} Skipped
              </div>
            </div>
          </div>

          {/* Section Breakdown + Proctoring Summary */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-fuchsia-600" />
              <span>Section-Wise Accuracy &amp; Integrity Audit</span>
            </h2>

            <div className="space-y-2.5">
              {attempt.sectionBreakdown.map((sec) => {
                const pct = sec.maxScore > 0 ? Math.max(0, Math.round((sec.score / sec.maxScore) * 100)) : 0;
                return (
                  <div key={sec.subject} className="rounded-2xl bg-white border border-slate-200 p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-extrabold text-slate-900">{sec.subject}</div>
                      <div className="text-slate-500">
                        {sec.correct}/{sec.total} correct · {sec.wrong} wrong
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-indigo-700">
                        {sec.score}/{sec.maxScore}
                      </div>
                      <div className="text-slate-500">{pct}%</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className={`rounded-2xl p-3.5 border flex items-center justify-between text-xs font-bold ${
                attempt.integrityScore >= 90
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              <span className="flex items-center gap-2">
                {attempt.integrityScore >= 90 ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                Proctoring Integrity Score: {attempt.integrityScore}%
              </span>
              <span>{attempt.violations.length} alerts logged</span>
            </div>
          </div>
        </div>

        {/* Question-by-Question Solution Explorer */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Detailed Solutions &amp; Key Review</h2>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "correct", "wrong", "unattempted"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize ${
                    filter === f ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredQuestions.map((q, idx) => {
              const status = getStatus(q);
              const userAns = attempt.answers[q.id];
              const formatOpt = (val: string | undefined) => {
                if (!val) return "Not Attempted";
                if (q.type === "mcq" && q.options) {
                  const i = Number(val);
                  return `${["A", "B", "C", "D"][i] || val}. ${q.options[i] || ""}`;
                }
                return val;
              };

              return (
                <div key={q.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-700">
                      Q{idx + 1} · {q.subject} · {q.topic}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
                        status === "correct"
                          ? "bg-emerald-100 text-emerald-700"
                          : status === "wrong"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {status === "correct" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : status === "wrong" ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        <Award className="w-3.5 h-3.5" />
                      )}
                      {status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{q.prompt}</div>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                      <span className="text-slate-500 font-semibold">Your Answer: </span>
                      <span className="font-bold text-slate-900">{formatOpt(userAns)}</span>
                    </div>
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                      <span className="text-emerald-700 font-semibold">Correct Key: </span>
                      <span className="font-bold text-emerald-950">{formatOpt(q.correctAnswer)}</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 bg-indigo-50/60 border border-indigo-100 rounded-xl p-3">
                    <strong className="text-indigo-800">Explanation: </strong>
                    {q.explanation}
                  </div>
                  {q.type === "subjective" && (
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold text-emerald-900">
                          AI Essay &amp; Written Answer Rubric Evaluation
                        </span>
                        <button
                          type="button"
                          disabled={gradingQid === q.id}
                          onClick={() => handleGradeEssay(q, userAns || "")}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {gradingQid === q.id ? "Grading Essay..." : essayGrades[q.id] ? "Re-grade Essay" : "Grade Essay with AI Rubric"}
                        </button>
                      </div>
                      {essayGrades[q.id] && (
                        <div className="space-y-1.5 pt-1 text-slate-800">
                          <div className="font-extrabold text-emerald-800">
                            Score: {essayGrades[q.id].score} / {essayGrades[q.id].maxScore}{" "}
                            <span className="text-[10px] font-semibold text-slate-500">
                              (Mode: {essayGrades[q.id].gradedBy})
                            </span>
                          </div>
                          <div>{essayGrades[q.id].feedback}</div>
                          {essayGrades[q.id].strengths.length > 0 && (
                            <div className="text-emerald-700">
                              <strong>Strengths:</strong> {essayGrades[q.id].strengths.join("; ")}
                            </div>
                          )}
                          {essayGrades[q.id].improvements.length > 0 && (
                            <div className="text-amber-800">
                              <strong>To improve:</strong> {essayGrades[q.id].improvements.join("; ")}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
