"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Camera,
  CheckCircle2,
  Clock,
  Eraser,
  Globe,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
  Video,
  VideoOff,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/ai/providers";
import { useExamStationStore } from "../store/useExamStationStore";
import type { ProctoringViolation, Question } from "../types";

export function CbtExamRunner({ examId }: { examId: string }) {
  const router = useRouter();
  const { branding, exams, questions, activeStudentName, activeStudentEmail, setActiveStudent, submitAttempt } =
    useExamStationStore();

  const exam = useMemo(() => exams.find((e) => e.id === examId) || exams[0], [exams, examId]);

  const examQuestions = useMemo(() => {
    const list = exam.questionIds
      .map((qid) => questions.find((q) => q.id === qid))
      .filter((q): q is Question => Boolean(q));
    return list.length > 0 ? list : questions.slice(0, 5);
  }, [exam, questions]);

  const availableLangCodes = useMemo(() => {
    const codes = new Set<string>(["en"]);
    examQuestions.forEach((q) => {
      if (q.promptHi) codes.add("hi");
      if (q.translations) {
        Object.keys(q.translations).forEach((k) => codes.add(k));
      }
    });
    return Array.from(codes);
  }, [examQuestions]);

  const subjects = useMemo(() => Array.from(new Set(examQuestions.map((q) => q.subject))), [examQuestions]);

  const [phase, setPhase] = useState<"preflight" | "active" | "submitting">("preflight");
  const [candidateName, setCandidateName] = useState(activeStudentName);
  const [candidateEmail, setCandidateEmail] = useState(activeStudentEmail);
  const [lang, setLang] = useState<string>("en");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<string[]>([]);
  const [visitedIds, setVisitedIds] = useState<string[]>(() =>
    examQuestions[0] ? [examQuestions[0].id] : []
  );

  const totalSeconds = exam.durationMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [violations, setViolations] = useState<ProctoringViolation[]>([]);
  const [snapshots, setSnapshots] = useState<string[]>([]);
  const [proctorBanner, setProctorBanner] = useState<string | null>(null);
  const [cameraStatus, setCameraStatus] = useState<"idle" | "ready" | "denied">("idle");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const submittedRef = useRef(false);

  const currentQuestion = examQuestions[currentIndex];

  const startCamera = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraStatus("denied");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraStatus("ready");
    } catch {
      setCameraStatus("denied");
    }
  }, []);

  useEffect(() => {
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [phase, cameraStatus]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const recordViolation = useCallback(
    (type: ProctoringViolation["type"], detail: string, penalty: number) => {
      if (exam.proctoringMode === "Off") return;
      const entry: ProctoringViolation = {
        id: `vio-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        type,
        detail,
        penalty,
      };
      setViolations((prev) => [...prev, entry]);
      setProctorBanner(`Proctoring Alert: ${detail} (-${penalty}% Integrity)`);
      setTimeout(() => setProctorBanner(null), 4000);
    },
    [exam.proctoringMode]
  );

  const handleFinalSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setPhase("submitting");

    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});

    const attempt = submitAttempt({
      examId: exam.id,
      studentName: candidateName.trim() || "Candidate",
      studentEmail: candidateEmail.trim() || "candidate@onlineexamstation.app",
      batchName: exam.category,
      durationUsedSeconds: Math.max(10, totalSeconds - secondsLeft),
      answers,
      markedForReview,
      visitedIds,
      violations,
      snapshots,
    });

    fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attempt),
    }).catch(() => {});

    router.push(`/results/${attempt.id}`);
  }, [
    answers,
    candidateEmail,
    candidateName,
    exam.category,
    exam.id,
    markedForReview,
    router,
    secondsLeft,
    snapshots,
    submitAttempt,
    totalSeconds,
    violations,
    visitedIds,
  ]);

  useEffect(() => {
    if (phase !== "active") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, handleFinalSubmit]);

  useEffect(() => {
    if (phase !== "active" || exam.proctoringMode === "Off") return;
    const onVisibilityChange = () => {
      if (document.hidden) {
        recordViolation("tab_switch", "Candidate switched browser tab or minimized window", 10);
      }
    };
    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      recordViolation("copy_attempt", "Clipboard copy action blocked during active test", 8);
    };
    const onContext = (e: MouseEvent) => e.preventDefault();

    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("copy", onCopy);
    document.addEventListener("contextmenu", onContext);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("contextmenu", onContext);
    };
  }, [phase, exam.proctoringMode, recordViolation]);

  useEffect(() => {
    if (phase !== "active" || cameraStatus !== "ready") return;
    const snap = () => {
      if (!videoRef.current) return;
      const canvas = document.createElement("canvas");
      canvas.width = 200;
      canvas.height = 140;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const url = canvas.toDataURL("image/jpeg", 0.6);
        setSnapshots((prev) => (prev.length < 4 ? [...prev, url] : prev));
      }
    };
    const initial = setTimeout(snap, 2500);
    const interval = setInterval(snap, 25000);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [phase, cameraStatus]);

  function beginExam(withFullscreen: boolean) {
    setActiveStudent(candidateName, candidateEmail);
    if (withFullscreen && typeof document !== "undefined" && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    setPhase("active");
  }

  function jumpToQuestion(idx: number) {
    setCurrentIndex(idx);
    const q = examQuestions[idx];
    if (q && !visitedIds.includes(q.id)) {
      setVisitedIds((prev) => [...prev, q.id]);
    }
  }

  function setAnswer(qid: string, val: string) {
    setAnswers((prev) => ({ ...prev, [qid]: val }));
  }

  function toggleMultiOption(qid: string, optionIdx: number) {
    const existing = (answers[qid] || "").split(",").map((s) => s.trim()).filter(Boolean);
    const key = String(optionIdx);
    const next = existing.includes(key) ? existing.filter((x) => x !== key) : [...existing, key];
    setAnswer(qid, next.sort().join(","));
  }

  function saveAndNext(markReview = false) {
    if (!currentQuestion) return;
    if (markReview && !markedForReview.includes(currentQuestion.id)) {
      setMarkedForReview((prev) => [...prev, currentQuestion.id]);
    } else if (!markReview && markedForReview.includes(currentQuestion.id)) {
      setMarkedForReview((prev) => prev.filter((id) => id !== currentQuestion.id));
    }
    if (currentIndex < examQuestions.length - 1) jumpToQuestion(currentIndex + 1);
  }

  function clearResponse() {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
    setMarkedForReview((prev) => prev.filter((id) => id !== currentQuestion.id));
  }

  // Localized question display
  const activePrompt = useMemo(() => {
    if (!currentQuestion) return "";
    if (lang !== "en" && currentQuestion.translations?.[lang]?.prompt) {
      return currentQuestion.translations[lang].prompt;
    }
    if (lang === "hi" && currentQuestion.promptHi) return currentQuestion.promptHi;
    return currentQuestion.prompt;
  }, [currentQuestion, lang]);

  const activeOptions = useMemo(() => {
    if (!currentQuestion?.options) return undefined;
    if (lang !== "en" && currentQuestion.translations?.[lang]?.options?.length) {
      return currentQuestion.translations[lang].options;
    }
    if (lang === "hi" && currentQuestion.optionsHi?.length) return currentQuestion.optionsHi;
    return currentQuestion.options;
  }, [currentQuestion, lang]);

  const integrityScore = Math.max(0, 100 - violations.reduce((sum, v) => sum + v.penalty, 0));
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  if (phase === "preflight") {
    return (
      <div className="min-h-screen bg-hero-vivid text-white flex flex-col justify-center px-4 py-10">
        <div className="max-w-4xl mx-auto w-full space-y-6">
          <Link href="/portal" className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-cyan-200">
            <ArrowLeft className="w-4 h-4" /> Back to {branding.instituteName} Portal
          </Link>

          <div className="glass-dark rounded-3xl p-6 sm:p-8 border border-white/20 shadow-2xl grid md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/25 border border-indigo-400/30 text-xs font-bold text-indigo-200">
                <span>{branding.instituteName}</span> · <span>{exam.category}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold">{exam.title}</h1>
              <p className="text-sm text-slate-300">{exam.subtitle}</p>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10">
                  <div className="text-xl font-extrabold text-cyan-300">{examQuestions.length}</div>
                  <div className="text-[11px] text-slate-300">Questions</div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10">
                  <div className="text-xl font-extrabold text-amber-300">{exam.durationMinutes}m</div>
                  <div className="text-[11px] text-slate-300">Duration</div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10">
                  <div className="text-xl font-extrabold text-emerald-300">{exam.proctoringMode}</div>
                  <div className="text-[11px] text-slate-300">Proctoring</div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Candidate Name</label>
                  <input
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/20 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Candidate Email</label>
                  <input
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/20 text-sm text-white"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-slate-200 space-y-1.5">
                <div className="font-bold text-amber-300">Active Security &amp; CBT Rules:</div>
                <div>• Switching browser tabs or copying text lowers your Integrity Score automatically.</div>
                <div>• Available Paper Languages: {availableLangCodes.map((c) => c.toUpperCase()).join(", ")}.</div>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-950/60 p-5 border border-white/15">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-cyan-300">
                    <Camera className="w-4 h-4" /> Webcam Proctoring Check
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${
                      cameraStatus === "ready"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : cameraStatus === "denied"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {cameraStatus === "ready" ? "Camera Live" : cameraStatus === "denied" ? "Optional Mode" : "Not Tested"}
                  </span>
                </div>

                <div className="aspect-video rounded-xl bg-slate-900 border border-white/10 overflow-hidden flex items-center justify-center relative">
                  {cameraStatus === "ready" ? (
                    <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <VideoOff className="w-7 h-7 text-slate-500 mx-auto" />
                      <div className="text-[11px] text-slate-400">
                        {cameraStatus === "denied"
                          ? "No webcam granted — proceeding in tab-proctored mode."
                          : "Click below to test live webcam verification (optional)."}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold border border-white/15 flex items-center justify-center gap-1.5"
                >
                  <Video className="w-4 h-4 text-cyan-300" />
                  <span>{cameraStatus === "ready" ? "Webcam Connected ✓" : "Enable Webcam Preview"}</span>
                </button>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => beginExam(true)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 text-slate-950 font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>Begin Exam (Fullscreen)</span>
                </button>
                <button
                  onClick={() => beginExam(false)}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300"
                >
                  Begin Without Fullscreen
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col select-none">
      <header className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 font-extrabold text-xs flex items-center justify-center">
            {branding.logoInitials}
          </div>
          <div>
            <div className="font-extrabold text-sm sm:text-base leading-tight">{exam.title}</div>
            <div className="text-[11px] text-cyan-200">
              Candidate: {candidateName} · {branding.instituteName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {availableLangCodes.length > 1 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">
              <Globe className="w-3.5 h-3.5 text-cyan-300" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-xs font-bold text-white focus:outline-none"
              >
                {availableLangCodes.map((code) => {
                  const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
                  return (
                    <option key={code} value={code} className="text-slate-900">
                      {found ? `${found.label} (${found.native})` : code.toUpperCase()}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <div
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
              integrityScore >= 90
                ? "bg-emerald-500/20 border-emerald-400/30 text-emerald-200"
                : "bg-rose-500/25 border-rose-400/40 text-rose-200"
            }`}
          >
            {integrityScore >= 90 ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            <span>Integrity: {integrityScore}%</span>
          </div>

          <div
            className={`px-3.5 py-1.5 rounded-xl font-mono font-extrabold text-sm flex items-center gap-1.5 ${
              secondsLeft < 300 ? "bg-rose-600 text-white animate-pulse" : "bg-amber-400 text-slate-950"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>
              {mins}:{secs}
            </span>
          </div>

          <button
            onClick={handleFinalSubmit}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm shadow"
          >
            Submit Test
          </button>
        </div>
      </header>

      {proctorBanner && (
        <div className="bg-rose-600 text-white px-4 py-2.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{proctorBanner}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full p-4 sm:p-6 grid lg:grid-cols-12 gap-5 flex-1">
        <div className="lg:col-span-8 flex flex-col justify-between bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div>
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {subjects.map((subj) => {
                  const firstIdx = examQuestions.findIndex((q) => q.subject === subj);
                  const active = currentQuestion?.subject === subj;
                  return (
                    <button
                      key={subj}
                      onClick={() => firstIdx >= 0 && jumpToQuestion(firstIdx)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                        active ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
              {currentQuestion && (
                <div className="text-xs font-bold text-slate-600">
                  Marks: <span className="text-emerald-600">+{currentQuestion.marks}</span> /{" "}
                  <span className="text-rose-600">-{currentQuestion.negativeMarks}</span>
                </div>
              )}
            </div>

            {currentQuestion && (
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                    Question {currentIndex + 1} of {examQuestions.length} · {currentQuestion.topic}
                  </span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold uppercase">
                    {currentQuestion.type}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                  {activePrompt}
                </h2>

                {currentQuestion.type === "mcq" && activeOptions && (
                  <div className="space-y-2.5">
                    {activeOptions.map((opt, idx) => {
                      const selected = answers[currentQuestion.id] === String(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAnswer(currentQuestion.id, String(idx))}
                          className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-semibold flex items-center gap-3 transition-all ${
                            selected
                              ? "border-indigo-600 bg-indigo-50 text-indigo-950 shadow-sm"
                              : "border-slate-200 bg-white hover:border-slate-300 text-slate-800"
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 ${
                              selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {["A", "B", "C", "D"][idx]}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.type === "multi" && activeOptions && (
                  <div className="space-y-2.5">
                    {activeOptions.map((opt, idx) => {
                      const selectedList = (answers[currentQuestion.id] || "").split(",").filter(Boolean);
                      const checked = selectedList.includes(String(idx));
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleMultiOption(currentQuestion.id, idx)}
                          className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-semibold flex items-center gap-3 ${
                            checked
                              ? "border-violet-600 bg-violet-50 text-violet-950"
                              : "border-slate-200 bg-white text-slate-800"
                          }`}
                        >
                          <input type="checkbox" readOnly checked={checked} className="rounded text-violet-600" />
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.type === "numerical" && (
                  <div className="space-y-2 max-w-xs">
                    <label className="block text-xs font-bold text-slate-600">Enter Numerical Value:</label>
                    <input
                      type="text"
                      value={answers[currentQuestion.id] || ""}
                      onChange={(e) => setAnswer(currentQuestion.id, e.target.value)}
                      placeholder="e.g., 4"
                      className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 font-mono text-lg font-bold focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                )}

                {currentQuestion.type === "subjective" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600">
                      Written Response (Keyword &amp; rubric check):
                    </label>
                    <textarea
                      rows={5}
                      value={answers[currentQuestion.id] || ""}
                      onChange={(e) => setAnswer(currentQuestion.id, e.target.value)}
                      placeholder="Write your architectural / engineering explanation..."
                      className="w-full p-4 rounded-2xl border-2 border-slate-200 text-sm focus:outline-none focus:border-indigo-600 select-text"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={clearResponse}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <Eraser className="w-3.5 h-3.5" /> Clear
              </button>
              <button
                type="button"
                onClick={() => saveAndNext(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700"
              >
                <Bookmark className="w-3.5 h-3.5" /> Mark for Review &amp; Next
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => jumpToQuestion(Math.max(0, currentIndex - 1))}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => saveAndNext(false)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-extrabold hover:bg-indigo-700 shadow"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{currentIndex === examQuestions.length - 1 ? "Save Answer" : "Save & Next"}</span>
              </button>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          {cameraStatus === "ready" && (
            <div className="bg-white rounded-3xl p-3 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-2 px-1">
                <span className="flex items-center gap-1.5 text-rose-600">
                  <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" /> LIVE PROCTOR CAM
                </span>
                <span>{snapshots.length} captures</span>
              </div>
              <video ref={videoRef} autoPlay muted playsInline className="w-full h-32 object-cover rounded-2xl bg-slate-900" />
            </div>
          )}

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="text-sm font-extrabold text-slate-900">Question Palette</div>

            <div className="grid grid-cols-5 gap-2">
              {examQuestions.map((q, idx) => {
                const answered = Boolean(answers[q.id]?.trim());
                const marked = markedForReview.includes(q.id);
                const visited = visitedIds.includes(q.id);
                const isCurrent = idx === currentIndex;

                let pillStyle = "bg-slate-100 text-slate-600 border-slate-200";
                if (answered && marked) {
                  pillStyle = "bg-violet-600 text-white border-emerald-400 ring-2 ring-emerald-400";
                } else if (marked) {
                  pillStyle = "bg-violet-600 text-white border-violet-600";
                } else if (answered) {
                  pillStyle = "bg-emerald-500 text-white border-emerald-500";
                } else if (visited) {
                  pillStyle = "bg-rose-500 text-white border-rose-500";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => jumpToQuestion(idx)}
                    className={`h-10 rounded-xl border text-xs font-extrabold transition-transform ${pillStyle} ${
                      isCurrent ? "ring-2 ring-offset-2 ring-indigo-600 scale-105" : ""
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-emerald-500 inline-block" /> Answered
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-rose-500 inline-block" /> Not Answered
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-violet-600 inline-block" /> Marked Review
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block" /> Not Visited
              </div>
            </div>

            <button
              onClick={handleFinalSubmit}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-sm shadow-md hover:opacity-95"
            >
              Finish &amp; View Instant Rank →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
