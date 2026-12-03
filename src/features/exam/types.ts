import type { AiProviderId } from "@/lib/ai/providers";

export type QuestionType = "mcq" | "multi" | "numerical" | "subjective";
export type DifficultyLevel = "Easy" | "Medium" | "Hard";
export type ProctoringMode = "Off" | "Standard" | "Strict AI";
export type CurrencyCode = "USD" | "EUR" | "INR";

export type ExamCategory =
  | "Engineering (JEE)"
  | "Medical (NEET)"
  | "Civil Services (UPSC)"
  | "Banking & SSC"
  | "State / Board (MPSC · MBSE)"
  | "Corporate Hiring"
  | "School Olympiad"
  | "Custom";

export interface QuestionTranslation {
  prompt: string;
  options?: string[];
  explanation?: string;
}

export interface Question {
  id: string;
  subject: string;
  topic: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  prompt: string;
  promptHi?: string;
  options?: string[];
  optionsHi?: string[];
  translations?: Record<string, QuestionTranslation>;
  correctAnswer: string;
  marks: number;
  negativeMarks: number;
  explanation: string;
  createdBy?: "seed" | "manual" | "ai" | "csv";
}

export interface Exam {
  id: string;
  title: string;
  subtitle: string;
  category: ExamCategory;
  durationMinutes: number;
  passingPercent: number;
  proctoringMode: ProctoringMode;
  allowLanguageSwitch: boolean;
  shuffleQuestions: boolean;
  published: boolean;
  priceInr: number;
  priceUsd: number;
  priceEur: number;
  isFree: boolean;
  scheduledLabel: string;
  bannerGradient: string;
  questionIds: string[];
  topperScorePercent: number;
  averageScorePercent: number;
  totalRegistered: number;
}

export interface ProctoringViolation {
  id: string;
  timestamp: string;
  type: "tab_switch" | "fullscreen_exit" | "copy_attempt" | "camera_denied" | "multiple_faces";
  detail: string;
  penalty: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  studentName: string;
  studentEmail: string;
  batchName: string;
  submittedAt: string;
  durationUsedSeconds: number;
  answers: Record<string, string>;
  markedForReview: string[];
  visitedIds: string[];
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  scoreObtained: number;
  maxScore: number;
  percentage: number;
  accuracy: number;
  estimatedRank: number;
  percentile: number;
  passed: boolean;
  integrityScore: number;
  violations: ProctoringViolation[];
  snapshots: string[];
  sectionBreakdown: Array<{
    subject: string;
    total: number;
    correct: number;
    wrong: number;
    score: number;
    maxScore: number;
  }>;
}

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  batch: string;
  enrolledCourses: string[];
  examsTaken: number;
  avgScorePercent: number;
  status: "Active" | "Invited" | "Flagged";
  joinedAt: string;
}

export interface CourseBundle {
  id: string;
  title: string;
  subtitle: string;
  category: ExamCategory;
  testsCount: number;
  videosCount: number;
  priceInr: number;
  priceUsd: number;
  priceEur: number;
  originalInr: number;
  accentGradient: string;
  features: string[];
  linkedExamIds: string[];
}

export interface LiveClassSession {
  id: string;
  title: string;
  instructor: string;
  subject: string;
  batch: string;
  status: "LIVE NOW" | "UPCOMING" | "RECORDED";
  timeLabel: string;
  durationMin: number;
  attendeesCount: number;
  accentColor: string;
  summary: string;
  videoUrl?: string;
}

export interface PlanPricingConfig {
  growthUsd: number;
  growthEur: number;
  growthInr: number;
  proUsd: number;
  proEur: number;
  proInr: number;
}

export interface InstituteBranding {
  instituteName: string;
  tagline: string;
  logoInitials: string;
  customDomain: string;
  themePreset: "indigo-cyan" | "violet-rose" | "emerald-teal" | "amber-orange";
  supportEmail: string;
  enablePaymentGateway: boolean;
  defaultCurrency: CurrencyCode;
  planPricing: PlanPricingConfig;
  activeCoupons: Record<string, number>;
}

export interface AiCreditEntry {
  id: string;
  timestamp: string;
  provider: AiProviderId;
  model: string;
  action: string;
  creditsUsed: number;
  tokensEstimated: number;
}

export interface SalesOrder {
  id: string;
  timestamp: string;
  buyerEmail: string;
  itemTitle: string;
  gateway: "razorpay" | "stripe" | "demo";
  amount: number;
  currency: CurrencyCode;
  couponCode?: string;
  status: "paid" | "sandbox_paid";
}

export interface AiRouterConfig {
  provider: AiProviderId;
  model: string;
  baseUrl: string;
  apiKey: string;
  monthlyCreditLimit: number;
  creditsUsed: number;
  planTier: "free" | "growth" | "pro";
}
