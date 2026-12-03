"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Cpu,
  Database,
  ExternalLink,
  FileUp,
  Globe,
  IndianRupee,
  KeyRound,
  PlusCircle,
  RefreshCw,
  Server,
  Sparkles,
} from "lucide-react";
import {
  buildQuestionGenPrompt,
  callOpenAiCompatibleChat,
  extractJsonFromText,
  normalizeGeneratedQuestions,
  PROVIDER_PRESETS,
  SUPPORTED_LANGUAGES,
  type AiProviderId,
} from "@/lib/ai/providers";
import { useExamStationStore } from "../store/useExamStationStore";
import type { DifficultyLevel, Exam, Question, QuestionTranslation } from "../types";
import { generateQuestionsFromInput } from "../utils/aiQuestionGenerator";

export function AiStudioSection({
  onSwitchTab,
  onToast,
}: {
  onSwitchTab: (tab: "exams") => void;
  onToast: (msg: string) => void;
}) {
  const {
    aiRouter,
    updateAiRouter,
    consumeAiCredits,
    questions,
    exams,
    addQuestionsBulk,
    applyQuestionTranslations,
    createExam,
  } = useExamStationStore();

  const [aiNotes, setAiNotes] = useState(
    "Newton's Second Law states that net force equals mass times acceleration (F = ma). Momentum is conserved in isolated collisions when external impulse is zero. Elastic collisions preserve both linear momentum and total kinetic energy."
  );
  const [aiSubject, setAiSubject] = useState("Physics");
  const [aiDifficulty, setAiDifficulty] = useState<DifficultyLevel>("Medium");
  const [aiCount, setAiCount] = useState(4);
  const [aiLang, setAiLang] = useState("English");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPreview, setAiPreview] = useState<Question[]>([]);

  // PDF Upload State
  const [pdfMeta, setPdfMeta] = useState<{ fileName: string; pages: number; charCount: number } | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);

  // Global Exam Translator State
  const [translateExamId, setTranslateExamId] = useState(exams[0]?.id || "");
  const [translateLangCode, setTranslateLangCode] = useState("ne");
  const [translating, setTranslating] = useState(false);

  async function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiError(null);
    setPdfUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/ai/parse-pdf", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not read file.");
      setAiNotes(data.text || "");
      setPdfMeta({ fileName: data.fileName, pages: data.pages, charCount: data.charCount });
      onToast(`Extracted ${data.charCount} characters from ${data.fileName} (${data.pages} pages).`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "PDF upload failed.");
    } finally {
      setPdfUploading(false);
    }
  }

  const creditsRemaining = Math.max(0, aiRouter.monthlyCreditLimit - aiRouter.creditsUsed);
  const creditPercent = Math.min(100, Math.round((aiRouter.creditsUsed / Math.max(1, aiRouter.monthlyCreditLimit)) * 100));
  const isLocalProvider = aiRouter.provider === "ollama" || aiRouter.provider === "lmstudio";

  function handleSelectProvider(provider: AiProviderId) {
    if (provider === "offline") {
      updateAiRouter({ provider: "offline" });
      return;
    }
    const preset = PROVIDER_PRESETS[provider];
    updateAiRouter({
      provider,
      baseUrl: preset.defaultBaseUrl,
      model: preset.defaultModels[0],
    });
  }

  async function handleGenerateAi() {
    setAiError(null);
    setAiLoading(true);
    const creditCost = aiCount * 5;

    try {
      if (aiRouter.provider === "offline") {
        const items = generateQuestionsFromInput({
          topicOrNotes: aiNotes,
          subject: aiSubject,
          difficulty: aiDifficulty,
          count: aiCount,
          marks: 4,
          negativeMarks: 1,
        });
        setAiPreview(items);
        onToast(`Offline parser drafted ${items.length} MCQs (0 credits).`);
        return;
      }

      if (!isLocalProvider && creditsRemaining < creditCost) {
        setAiError(
          "Monthly Cloud AI credits exhausted! Platform stays live — switch to Local Ollama / LM Studio ($0) or ask Admin to top up credits in Integrations & Sales."
        );
        return;
      }

      if (isLocalProvider) {
        // Direct browser -> localhost Ollama / LM Studio GPU call
        const { systemPrompt, userPrompt } = buildQuestionGenPrompt({
          topicOrNotes: aiNotes,
          subject: aiSubject,
          difficulty: aiDifficulty,
          count: aiCount,
          languageName: aiLang,
        });
        const res = await callOpenAiCompatibleChat({
          baseUrl: aiRouter.baseUrl,
          apiKey: aiRouter.apiKey,
          model: aiRouter.model,
          systemPrompt,
          userPrompt,
        });
        const parsed = extractJsonFromText(res.text);
        const generated = normalizeGeneratedQuestions(parsed, {
          subject: aiSubject,
          difficulty: aiDifficulty,
          marks: 4,
          negativeMarks: 1,
        });
        setAiPreview(generated);
        consumeAiCredits({
          provider: aiRouter.provider,
          model: aiRouter.model,
          action: `Local Generate ${generated.length} MCQs (${aiSubject})`,
          creditsUsed: 0,
          tokensEstimated: res.tokensUsed || generated.length * 220,
        });
        onToast(`Local ${aiRouter.provider.toUpperCase()} generated ${generated.length} MCQs ($0 cost)!`);
        return;
      }

      // Cloud provider (FreeLLMAPI / Gemini / Grok) via Next.js Server Route
      const apiRes = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: aiRouter.provider,
          model: aiRouter.model,
          baseUrl: aiRouter.baseUrl,
          apiKey: aiRouter.apiKey,
          topicOrNotes: aiNotes,
          subject: aiSubject,
          difficulty: aiDifficulty,
          count: aiCount,
          languageName: aiLang,
        }),
      });
      const data = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(data.error || "Cloud LLM generation failed.");
      }

      const generated = (data.questions || []) as Question[];
      setAiPreview(generated);
      consumeAiCredits({
        provider: aiRouter.provider,
        model: aiRouter.model,
        action: `Cloud Generate ${generated.length} MCQs (${aiSubject})`,
        creditsUsed: data.creditsCharged ?? creditCost,
        tokensEstimated: data.tokensUsed ?? generated.length * 220,
      });
      onToast(`${aiRouter.provider.toUpperCase()} generated ${generated.length} MCQs!`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI generation failed.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleTranslateExam() {
    setAiError(null);
    const exam = exams.find((e) => e.id === translateExamId) || exams[0];
    if (!exam) return;
    const examQs = exam.questionIds
      .map((id) => questions.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === translateLangCode);
    const langName = langObj ? `${langObj.label} (${langObj.native})` : translateLangCode;

    if (aiRouter.provider === "offline") {
      setAiError("Select FreeLLMAPI, Gemini, Grok, Ollama, or LM Studio above to run real AI exam translation.");
      return;
    }
    if (!isLocalProvider && creditsRemaining < 15) {
      setAiError("Monthly Cloud AI credits exhausted for translation. Top up or switch to Local Ollama/LM Studio.");
      return;
    }

    setTranslating(true);
    try {
      let translations: Array<{ id: string; prompt: string; options?: string[]; explanation?: string }> = [];
      let tokensUsed = 0;

      if (isLocalProvider) {
        const res = await callOpenAiCompatibleChat({
          baseUrl: aiRouter.baseUrl,
          apiKey: aiRouter.apiKey,
          model: aiRouter.model,
          systemPrompt: "You are an expert academic translator. Output ONLY valid JSON array.",
          userPrompt: `Translate into ${langName}, keeping math symbols/numbers intact. Return JSON array [{"id","prompt","options","explanation"}]:\n${JSON.stringify(
            examQs.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options || [], explanation: q.explanation }))
          )}`,
        });
        translations = extractJsonFromText(res.text) as typeof translations;
        tokensUsed = res.tokensUsed;
      } else {
        const res = await fetch("/api/ai/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: aiRouter.provider,
            model: aiRouter.model,
            baseUrl: aiRouter.baseUrl,
            apiKey: aiRouter.apiKey,
            targetLanguage: langName,
            questions: examQs,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Translation failed.");
        translations = data.translations || [];
        tokensUsed = data.tokensUsed || 600;
      }

      const map: Record<string, QuestionTranslation> = {};
      translations.forEach((tr) => {
        if (tr?.id && tr?.prompt) {
          map[tr.id] = { prompt: tr.prompt, options: tr.options, explanation: tr.explanation };
        }
      });

      applyQuestionTranslations(translateLangCode, map);
      consumeAiCredits({
        provider: aiRouter.provider,
        model: aiRouter.model,
        action: `Translate "${exam.title}" -> ${langName}`,
        creditsUsed: isLocalProvider ? 0 : 15,
        tokensEstimated: tokensUsed || 800,
      });
      onToast(`Translated ${Object.keys(map).length} questions to ${langName}! Switch languages inside CBT runner.`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  }

  function handleSaveAiToBank(alsoCreateExam: boolean) {
    if (aiPreview.length === 0) return;
    addQuestionsBulk(aiPreview);
    if (alsoCreateExam) {
      const created: Exam = {
        id: `exam-ai-${Date.now()}`,
        title: `AI Test: ${aiSubject} (${aiDifficulty})`,
        subtitle: `Built via ${aiRouter.provider.toUpperCase()} (${aiLang}) · ${aiPreview.length} MCQs`,
        category: "Custom",
        durationMinutes: Math.max(10, aiPreview.length * 2),
        passingPercent: 50,
        proctoringMode: "Standard",
        allowLanguageSwitch: true,
        shuffleQuestions: false,
        published: true,
        priceInr: 0,
        priceUsd: 0,
        priceEur: 0,
        isFree: true,
        scheduledLabel: "Instant AI Publish",
        bannerGradient: "from-fuchsia-600 via-violet-600 to-cyan-500",
        questionIds: aiPreview.map((q) => q.id),
        topperScorePercent: 88,
        averageScorePercent: 60,
        totalRegistered: 50,
      };
      createExam(created);
      fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exam: created, questions: aiPreview }),
      }).catch(() => {});
      onToast(`Saved & published "${created.title}"!`);
      onSwitchTab("exams");
    } else {
      onToast(`Added ${aiPreview.length} AI questions to Question Bank!`);
    }
    setAiPreview([]);
  }

  return (
    <div className="space-y-6">
      {/* Provider Router & Monthly Credit Bar */}
      <div className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-fuchsia-100 text-fuchsia-700 text-xs font-bold mb-1.5">
              <Cpu className="w-3.5 h-3.5" /> 5-PROVIDER AI ROUTER
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              FreeLLMAPI, Gemini, Grok, Local Ollama &amp; LM Studio
            </h2>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white px-4 py-2.5 text-xs min-w-[210px]">
            <div className="flex items-center justify-between font-bold">
              <span className="text-cyan-300">Monthly Cloud Credits</span>
              <span>
                {creditsRemaining} / {aiRouter.monthlyCreditLimit}
              </span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  creditsRemaining === 0 ? "bg-rose-500" : "bg-gradient-to-r from-cyan-400 to-indigo-400"
                }`}
                style={{ width: `${creditPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Provider Cards */}
        <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {(["freellmapi", "gemini", "grok", "ollama", "lmstudio", "offline"] as AiProviderId[]).map((pid) => {
            const active = aiRouter.provider === pid;
            const label = pid === "offline" ? "Offline Template" : PROVIDER_PRESETS[pid].label.split(" ")[0] + (pid === "lmstudio" ? " Studio" : "");
            const badge = pid === "offline" ? "No API Key" : PROVIDER_PRESETS[pid].badge;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => handleSelectProvider(pid)}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  active ? "border-fuchsia-600 bg-fuchsia-50/70 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-extrabold text-slate-900">{label}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 truncate">{badge}</div>
              </button>
            );
          })}
        </div>

        {aiRouter.provider !== "offline" && (
          <div className="grid sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Base URL</label>
              <input
                value={aiRouter.baseUrl}
                onChange={(e) => updateAiRouter({ baseUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Model / Chain ID</label>
              <input
                list="ai-model-suggestions"
                value={aiRouter.model}
                onChange={(e) => updateAiRouter({ model: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono bg-white"
              />
              <datalist id="ai-model-suggestions">
                {PROVIDER_PRESETS[aiRouter.provider].defaultModels.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                {isLocalProvider ? "API Key (Optional for Localhost)" : "API Key (or leave blank to use Server Env)"}
              </label>
              <input
                type="password"
                value={aiRouter.apiKey}
                onChange={(e) => updateAiRouter({ apiKey: e.target.value })}
                placeholder={isLocalProvider ? "Not required locally" : "sk-... / AIza..."}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono bg-white"
              />
            </div>
          </div>
        )}

        {isLocalProvider && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
            <strong>Local GPU Hook Active:</strong> Requests go straight from your browser to{" "}
            <code>{aiRouter.baseUrl}</code> at <strong>0 cloud credits</strong>. (For Ollama from HTTPS, launch with{" "}
            <code>OLLAMA_ORIGINS=*</code>).
          </div>
        )}

        {/* Question Prompt Form */}
        <div className="grid sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Subject</label>
            <input
              value={aiSubject}
              onChange={(e) => setAiSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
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
            <label className="block text-xs font-bold text-slate-600 mb-1">Output Language</label>
            <select
              value={aiLang}
              onChange={(e) => setAiLang(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.label}>
                  {l.label} ({l.native})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Questions Count</label>
            <input
              type="number"
              min={1}
              max={15}
              value={aiCount}
              onChange={(e) => setAiCount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label className="block text-xs font-bold text-slate-600">
              Upload a PDF / Notes File OR Paste Syllabus Below
            </label>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold cursor-pointer">
              <FileUp className="w-3.5 h-3.5" />
              <span>{pdfUploading ? "Extracting PDF..." : "Upload PDF / TXT File"}</span>
              <input
                type="file"
                accept=".pdf,.txt,.md"
                onChange={handlePdfUpload}
                className="hidden"
              />
            </label>
          </div>
          {pdfMeta && (
            <div className="mb-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800">
              Loaded PDF: <strong>{pdfMeta.fileName}</strong> ({pdfMeta.pages} pages · {pdfMeta.charCount} chars extracted) — ready to generate exam!
            </div>
          )}
          <textarea
            rows={4}
            value={aiNotes}
            onChange={(e) => setAiNotes(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
          />
        </div>

        {aiError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-semibold text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={aiLoading}
          onClick={handleGenerateAi}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 text-white font-extrabold text-sm shadow-lg hover:opacity-95 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          <span>{aiLoading ? "Generating via AI..." : `Generate ${aiCount} Questions Now`}</span>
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
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Save to Question Bank
              </button>
              <button
                onClick={() => handleSaveAiToBank(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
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

      {/* 1-Click Global Exam Translator */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Globe className="w-5 h-5 text-cyan-600" />
          <span>1-Click Global Exam Translator (Nepal, Pakistan, Thailand, Japan, India &amp; Global)</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Translate an entire exam&apos;s questions &amp; options while keeping math symbols untouched. Students immediately
          see the new language switcher inside the CBT Exam Runner.
        </p>

        <div className="grid sm:grid-cols-3 gap-3">
          <select
            value={translateExamId}
            onChange={(e) => setTranslateExamId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.questionIds.length} Qs)
              </option>
            ))}
          </select>

          <select
            value={translateLangCode}
            onChange={(e) => setTranslateLangCode(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {SUPPORTED_LANGUAGES.filter((l) => l.code !== "en").map((l) => (
              <option key={l.code} value={l.code}>
                {l.label} ({l.native})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={translating}
            onClick={handleTranslateExam}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-extrabold text-xs shadow hover:opacity-95 disabled:opacity-60"
          >
            {translating ? "Translating Exam..." : "Translate Exam Now →"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function IntegrationsAndSalesSection({ onToast }: { onToast: (msg: string) => void }) {
  const { aiRouter, aiLedger, salesOrders, topUpAiCredits, resetMonthlyCredits } = useExamStationStore();
  const [health, setHealth] = useState<{
    supabase?: { url: string; anonKeyConfigured: boolean; serviceKeyConfigured: boolean };
    ai?: { freellmapiServerKey: boolean; geminiServerKey: boolean; grokServerKey: boolean };
    payments?: { razorpayConfigured: boolean; stripeConfigured: boolean };
  } | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => {});
  }, []);

  const totalInr = salesOrders.filter((o) => o.currency === "INR").reduce((s, o) => s + o.amount, 0);
  const totalUsd = salesOrders.filter((o) => o.currency === "USD").reduce((s, o) => s + o.amount, 0);

  return (
    <div className="space-y-6">
      {/* System Connection Diagnostics */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              <span>Supabase, Cloud AI &amp; Payment Gateway Status</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Project ID linked: <code className="font-mono text-indigo-700">gqaznsackftpqwyxukft</code> (
              <code>supabase/schema.sql</code> ready in repo).
            </p>
          </div>
          <a
            href="https://supabase.com/dashboard/project/gqaznsackftpqwyxukft/sql/new"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-indigo-600"
          >
            <span>Open Supabase SQL Editor</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            {
              name: "Supabase Project URL",
              ok: Boolean(health?.supabase?.url),
              detail: health?.supabase?.url || "https://gqaznsackftpqwyxukft.supabase.co",
            },
            {
              name: "Supabase Anon & Service Keys",
              ok: Boolean(health?.supabase?.anonKeyConfigured && health?.supabase?.serviceKeyConfigured),
              detail:
                health?.supabase?.anonKeyConfigured && health?.supabase?.serviceKeyConfigured
                  ? "Connected"
                  : "Set NEXT_PUBLIC_SUPABASE_ANON_KEY + SUPABASE_SERVICE_ROLE_KEY in Vercel",
            },
            {
              name: "FreeLLMAPI / Gemini / Grok Env",
              ok: Boolean(
                health?.ai?.freellmapiServerKey || health?.ai?.geminiServerKey || health?.ai?.grokServerKey
              ),
              detail:
                health?.ai?.freellmapiServerKey || health?.ai?.geminiServerKey || health?.ai?.grokServerKey
                  ? "Server AI Key Active"
                  : "Or paste key directly in AI Studio tab",
            },
            {
              name: "Razorpay (India INR)",
              ok: Boolean(health?.payments?.razorpayConfigured),
              detail: health?.payments?.razorpayConfigured
                ? "Live Checkout Active"
                : "Needs NEXT_PUBLIC_RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET",
            },
            {
              name: "Stripe (International USD)",
              ok: Boolean(health?.payments?.stripeConfigured),
              detail: health?.payments?.stripeConfigured
                ? "Live Checkout Active"
                : "Needs STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET",
            },
            {
              name: "Local Ollama / LM Studio Hook",
              ok: true,
              detail: "Always ready from Admin browser (0 cloud credits)",
            },
          ].map((item) => (
            <div key={item.name} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1">
              <div className="flex items-center justify-between font-extrabold text-slate-900">
                <span>{item.name}</span>
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <KeyRound className="w-4 h-4 text-amber-500 shrink-0" />
                )}
              </div>
              <div className="text-[11px] text-slate-500 break-words">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Super Admin AI Credit Control */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-500" />
              <span>Admin Monthly AI Credit Control &amp; Usage Ledger</span>
            </h3>
            <p className="text-xs text-slate-500">
              Current Plan: <strong className="uppercase">{aiRouter.planTier}</strong> · Used{" "}
              <strong>{aiRouter.creditsUsed}</strong> of <strong>{aiRouter.monthlyCreditLimit}</strong> monthly credits.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                topUpAiCredits(500);
                onToast("Added +500 monthly AI credits!");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Top Up +500 Credits
            </button>
            <button
              onClick={() => {
                resetMonthlyCredits();
                onToast("Monthly AI credit usage reset to 0.");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Cycle
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 px-3">Provider / Model</th>
                <th className="py-2 px-3">Action</th>
                <th className="py-2 px-3">Tokens</th>
                <th className="py-2 pl-3 text-right">Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aiLedger.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2.5 pr-3 text-slate-500 font-mono">{entry.timestamp}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">
                    {entry.provider} · <span className="font-mono text-indigo-700">{entry.model}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{entry.action}</td>
                  <td className="py-2.5 px-3 font-mono">{entry.tokensEstimated}</td>
                  <td className="py-2.5 pl-3 text-right font-extrabold text-fuchsia-700">
                    {entry.creditsUsed === 0 ? "0 (Free)" : `-${entry.creditsUsed}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sales & Revenue Ledger */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-emerald-600" />
              <span>Sales &amp; Subscriptions Ledger (Razorpay + Stripe)</span>
            </h3>
            <p className="text-xs text-slate-500">All verified orders &amp; sandbox checkout tests appear here live.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800">
              INR Revenue: ₹{totalInr.toLocaleString("en-IN")}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-cyan-100 text-cyan-800">USD Revenue: ${totalUsd}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 px-3">Buyer</th>
                <th className="py-2 px-3">Item Purchased</th>
                <th className="py-2 px-3">Gateway</th>
                <th className="py-2 pl-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesOrders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-2.5 pr-3 font-mono text-slate-500">{ord.timestamp}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{ord.buyerEmail}</td>
                  <td className="py-2.5 px-3 text-slate-700">{ord.itemTitle}</td>
                  <td className="py-2.5 px-3 uppercase font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {ord.gateway} · {ord.status}
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 text-right font-extrabold text-emerald-700">
                    {ord.currency === "INR" ? `₹${ord.amount}` : `$${ord.amount}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Required Env Variables Reference */}
      <div className="rounded-3xl bg-slate-900 text-slate-200 p-6 space-y-2 text-xs">
        <div className="font-extrabold text-cyan-300 flex items-center gap-1.5">
          <Server className="w-4 h-4" /> Vercel / .env.local Production Checklist
        </div>
        <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-300">
{`NEXT_PUBLIC_SUPABASE_URL=https://gqaznsackftpqwyxukft.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from Supabase Settings -> API>
SUPABASE_SERVICE_ROLE_KEY=<from Supabase Settings -> API>
FREELLMAPI_BASE_URL=https://api.freellmapi.com/v1
FREELLMAPI_API_KEY=<from FreeLLMAPI Keys tab>
GEMINI_API_KEY=<optional Google AI Studio key>
GROK_API_KEY=<optional xAI key>
NEXT_PUBLIC_RAZORPAY_KEY_ID=<from Razorpay Dashboard>
RAZORPAY_KEY_SECRET=<from Razorpay Dashboard>
STRIPE_SECRET_KEY=<from Stripe Dashboard>
STRIPE_WEBHOOK_SECRET=<from Stripe Webhooks>`}
        </pre>
      </div>
    </div>
  );
}
