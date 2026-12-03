import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_BRANDING,
  SEED_ATTEMPTS,
  SEED_BUNDLES,
  SEED_CLASSES,
  SEED_EXAMS,
  SEED_QUESTIONS,
  SEED_STUDENTS,
} from "../data/seedData";
import type {
  AiCreditEntry,
  AiRouterConfig,
  CourseBundle,
  Exam,
  ExamAttempt,
  InstituteBranding,
  LiveClassSession,
  ProctoringViolation,
  Question,
  QuestionTranslation,
  SalesOrder,
  StudentRecord,
} from "../types";

export interface ExamStationState {
  branding: InstituteBranding;
  aiRouter: AiRouterConfig;
  aiLedger: AiCreditEntry[];
  salesOrders: SalesOrder[];
  questions: Question[];
  exams: Exam[];
  students: StudentRecord[];
  attempts: ExamAttempt[];
  bundles: CourseBundle[];
  liveClasses: LiveClassSession[];
  activeStudentName: string;
  activeStudentEmail: string;
  unlockedBundleIds: string[];

  updateBranding: (patch: Partial<InstituteBranding>) => void;
  updateAiRouter: (patch: Partial<AiRouterConfig>) => void;
  consumeAiCredits: (entry: Omit<AiCreditEntry, "id" | "timestamp">) => void;
  topUpAiCredits: (extraCredits: number) => void;
  resetMonthlyCredits: () => void;
  recordSale: (order: Omit<SalesOrder, "id" | "timestamp">) => void;
  setActiveStudent: (name: string, email: string) => void;
  addQuestion: (q: Question) => void;
  addQuestionsBulk: (qs: Question[]) => void;
  applyQuestionTranslations: (langCode: string, map: Record<string, QuestionTranslation>) => void;
  deleteQuestion: (id: string) => void;
  createExam: (exam: Exam) => void;
  toggleExamPublish: (id: string) => void;
  deleteExam: (id: string) => void;
  addStudent: (stu: StudentRecord) => void;
  addLiveClass: (cls: LiveClassSession) => void;
  unlockBundle: (bundleId: string) => void;
  submitAttempt: (params: {
    examId: string;
    studentName: string;
    studentEmail: string;
    batchName: string;
    durationUsedSeconds: number;
    answers: Record<string, string>;
    markedForReview: string[];
    visitedIds: string[];
    violations: ProctoringViolation[];
    snapshots: string[];
  }) => ExamAttempt;
  resetDemoData: () => void;
}

const DEFAULT_AI_ROUTER: AiRouterConfig = {
  provider: "freellmapi",
  model: "auto:balanced",
  baseUrl: "https://api.freellmapi.com/v1",
  apiKey: "",
  monthlyCreditLimit: 500,
  creditsUsed: 35,
  planTier: "growth",
};

function gradeQuestion(q: Question, rawAnswer: string | undefined): "correct" | "wrong" | "unattempted" {
  if (!rawAnswer || rawAnswer.trim() === "") return "unattempted";

  if (q.type === "mcq") {
    return rawAnswer.trim() === q.correctAnswer.trim() ? "correct" : "wrong";
  }
  if (q.type === "multi") {
    const normalize = (val: string) =>
      val.split(",").map((s) => s.trim()).filter(Boolean).sort().join(",");
    return normalize(rawAnswer) === normalize(q.correctAnswer) ? "correct" : "wrong";
  }
  if (q.type === "numerical") {
    const n1 = parseFloat(rawAnswer.trim());
    const n2 = parseFloat(q.correctAnswer.trim());
    if (!Number.isNaN(n1) && !Number.isNaN(n2)) {
      return Math.abs(n1 - n2) < 0.01 ? "correct" : "wrong";
    }
    return rawAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ? "correct" : "wrong";
  }

  const keywords = q.correctAnswer.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
  const ansLower = rawAnswer.toLowerCase();
  const hits = keywords.filter((kw) => ansLower.includes(kw)).length;
  return hits >= Math.max(1, Math.floor(keywords.length * 0.35)) || rawAnswer.trim().length >= 35
    ? "correct"
    : "wrong";
}

export const useExamStationStore = create<ExamStationState>()(
  persist(
    (set, get) => ({
      branding: DEFAULT_BRANDING,
      aiRouter: DEFAULT_AI_ROUTER,
      aiLedger: [
        {
          id: "ai-log-1",
          timestamp: "2026-12-03 10:12",
          provider: "freellmapi",
          model: "gemma-4-31b-it",
          action: "Generate JEE Physics Set (5 MCQs)",
          creditsUsed: 25,
          tokensEstimated: 1420,
        },
        {
          id: "ai-log-2",
          timestamp: "2026-12-03 11:05",
          provider: "ollama",
          model: "qwen2.5:14b",
          action: "Translate Paper -> Nepali (0 credits)",
          creditsUsed: 0,
          tokensEstimated: 1850,
        },
      ],
      salesOrders: [
        {
          id: "ord-1001",
          timestamp: "2026-12-02 15:20",
          buyerEmail: "aarav.sharma@student.edu",
          itemTitle: "JEE Main + Advanced 2027 Rank Booster",
          gateway: "razorpay",
          amount: 1499,
          currency: "INR",
          status: "paid",
        },
        {
          id: "ord-1002",
          timestamp: "2026-12-03 09:45",
          buyerEmail: "director@globalprep.org",
          itemTitle: "Coaching Growth Plan (Monthly)",
          gateway: "stripe",
          amount: 29,
          currency: "USD",
          status: "paid",
        },
      ],
      questions: SEED_QUESTIONS,
      exams: SEED_EXAMS,
      students: SEED_STUDENTS,
      attempts: SEED_ATTEMPTS,
      bundles: SEED_BUNDLES,
      liveClasses: SEED_CLASSES,
      activeStudentName: "Aarav Sharma",
      activeStudentEmail: "aarav.sharma@student.edu",
      unlockedBundleIds: ["bundle-jee"],

      updateBranding: (patch) => set((s) => ({ branding: { ...s.branding, ...patch } })),

      updateAiRouter: (patch) => set((s) => ({ aiRouter: { ...s.aiRouter, ...patch } })),

      consumeAiCredits: (entry) =>
        set((s) => ({
          aiRouter: {
            ...s.aiRouter,
            creditsUsed: s.aiRouter.creditsUsed + entry.creditsUsed,
          },
          aiLedger: [
            {
              ...entry,
              id: `ai-log-${Date.now()}`,
              timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
            },
            ...s.aiLedger,
          ],
        })),

      topUpAiCredits: (extraCredits) =>
        set((s) => ({
          aiRouter: {
            ...s.aiRouter,
            monthlyCreditLimit: s.aiRouter.monthlyCreditLimit + extraCredits,
          },
        })),

      resetMonthlyCredits: () =>
        set((s) => ({
          aiRouter: { ...s.aiRouter, creditsUsed: 0 },
        })),

      recordSale: (order) =>
        set((s) => ({
          salesOrders: [
            {
              ...order,
              id: `ord-${Date.now()}`,
              timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
            },
            ...s.salesOrders,
          ],
        })),

      setActiveStudent: (name, email) =>
        set({
          activeStudentName: name.trim() || "Guest Candidate",
          activeStudentEmail: email.trim() || "candidate@onlineexamstation.app",
        }),

      addQuestion: (q) => set((s) => ({ questions: [q, ...s.questions] })),

      addQuestionsBulk: (qs) => set((s) => ({ questions: [...qs, ...s.questions] })),

      applyQuestionTranslations: (langCode, map) =>
        set((s) => ({
          questions: s.questions.map((q) => {
            const tr = map[q.id];
            if (!tr) return q;
            return {
              ...q,
              translations: {
                ...(q.translations || {}),
                [langCode]: tr,
              },
            };
          }),
        })),

      deleteQuestion: (id) =>
        set((s) => ({
          questions: s.questions.filter((q) => q.id !== id),
          exams: s.exams.map((ex) => ({
            ...ex,
            questionIds: ex.questionIds.filter((qid) => qid !== id),
          })),
        })),

      createExam: (exam) => set((s) => ({ exams: [exam, ...s.exams] })),

      toggleExamPublish: (id) =>
        set((s) => ({
          exams: s.exams.map((ex) => (ex.id === id ? { ...ex, published: !ex.published } : ex)),
        })),

      deleteExam: (id) =>
        set((s) => ({
          exams: s.exams.filter((ex) => ex.id !== id),
        })),

      addStudent: (stu) => set((s) => ({ students: [stu, ...s.students] })),

      addLiveClass: (cls) => set((s) => ({ liveClasses: [cls, ...s.liveClasses] })),

      unlockBundle: (bundleId) =>
        set((s) => ({
          unlockedBundleIds: s.unlockedBundleIds.includes(bundleId)
            ? s.unlockedBundleIds
            : [...s.unlockedBundleIds, bundleId],
        })),

      submitAttempt: ({
        examId,
        studentName,
        studentEmail,
        batchName,
        durationUsedSeconds,
        answers,
        markedForReview,
        visitedIds,
        violations,
        snapshots,
      }) => {
        const state = get();
        const exam = state.exams.find((e) => e.id === examId) || state.exams[0];
        const examQuestions = exam.questionIds
          .map((qid) => state.questions.find((q) => q.id === qid))
          .filter((q): q is Question => Boolean(q));

        let correctCount = 0;
        let wrongCount = 0;
        let unattemptedCount = 0;
        let scoreObtained = 0;
        let maxScore = 0;

        const sectionMap: Record<
          string,
          { subject: string; total: number; correct: number; wrong: number; score: number; maxScore: number }
        > = {};

        for (const q of examQuestions) {
          maxScore += q.marks;
          if (!sectionMap[q.subject]) {
            sectionMap[q.subject] = {
              subject: q.subject,
              total: 0,
              correct: 0,
              wrong: 0,
              score: 0,
              maxScore: 0,
            };
          }
          sectionMap[q.subject].total += 1;
          sectionMap[q.subject].maxScore += q.marks;

          const verdict = gradeQuestion(q, answers[q.id]);
          if (verdict === "correct") {
            correctCount += 1;
            scoreObtained += q.marks;
            sectionMap[q.subject].correct += 1;
            sectionMap[q.subject].score += q.marks;
          } else if (verdict === "wrong") {
            wrongCount += 1;
            scoreObtained -= q.negativeMarks;
            sectionMap[q.subject].wrong += 1;
            sectionMap[q.subject].score -= q.negativeMarks;
          } else {
            unattemptedCount += 1;
          }
        }

        const percentage = maxScore > 0 ? Math.max(0, Math.round((scoreObtained / maxScore) * 1000) / 10) : 0;
        const attempted = correctCount + wrongCount;
        const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 1000) / 10 : 0;
        const totalPenalty = violations.reduce((acc, v) => acc + v.penalty, 0);
        const integrityScore = Math.max(0, Math.min(100, 100 - totalPenalty));
        const percentile = Math.min(99.9, Math.max(12.4, Math.round((percentage * 0.96 + 4.2) * 10) / 10));
        const totalReg = exam.totalRegistered || 500;
        const estimatedRank = Math.max(1, Math.round(((100 - percentile) / 100) * totalReg) + 1);

        const attempt: ExamAttempt = {
          id: `att-${Date.now()}`,
          examId: exam.id,
          examTitle: exam.title,
          studentName,
          studentEmail,
          batchName,
          submittedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
          durationUsedSeconds,
          answers,
          markedForReview,
          visitedIds,
          totalQuestions: examQuestions.length,
          correctCount,
          wrongCount,
          unattemptedCount,
          scoreObtained: Math.round(scoreObtained * 100) / 100,
          maxScore,
          percentage,
          accuracy,
          estimatedRank,
          percentile,
          passed: percentage >= exam.passingPercent,
          integrityScore,
          violations,
          snapshots,
          sectionBreakdown: Object.values(sectionMap),
        };

        set((s) => ({ attempts: [attempt, ...s.attempts] }));
        return attempt;
      },

      resetDemoData: () =>
        set({
          branding: DEFAULT_BRANDING,
          aiRouter: DEFAULT_AI_ROUTER,
          questions: SEED_QUESTIONS,
          exams: SEED_EXAMS,
          students: SEED_STUDENTS,
          attempts: SEED_ATTEMPTS,
          bundles: SEED_BUNDLES,
          liveClasses: SEED_CLASSES,
          unlockedBundleIds: ["bundle-jee"],
        }),
    }),
    { name: "onlineexamstation_workspace_v2" }
  )
);
