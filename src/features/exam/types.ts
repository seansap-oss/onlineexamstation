export type QuestionType = "mcq" | "multi" | "numerical" | "subjective";
export type DifficultyLevel = "Easy" | "Medium" | "Hard";
export type ProctoringMode = "Off" | "Standard" | "Strict AI";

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
  correctAnswer: string; // For mcq: option index string "0".."3"; multi: "0,2"; numerical: "42"; subjective: rubric keywords
  marks: number;
  negativeMarks: number;
  explanation: string;
  createdBy?: "seed" | "manual" | "ai" | "csv";
}

export interface Exam {
  id: string;
  title: string;
  subtitle: string;
  category: "Engineering (JEE)" | "Civil Services" | "Corporate Hiring" | "School Olympiad" | "Custom";
  durationMinutes: number;
  passingPercent: number;
  proctoringMode: ProctoringMode;
  allowLanguageSwitch: boolean;
  shuffleQuestions: boolean;
  published: boolean;
  priceInr: number;
  priceUsd: number;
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
  snapshots: string[]; // data URLs or placeholder tags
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
  category: string;
  testsCount: number;
  videosCount: number;
  priceInr: number;
  priceUsd: number;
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
}

export interface InstituteBranding {
  instituteName: string;
  tagline: string;
  logoInitials: string;
  customDomain: string;
  themePreset: "indigo-cyan" | "violet-rose" | "emerald-teal" | "amber-orange";
  supportEmail: string;
  enablePaymentGateway: boolean;
  activeCoupons: Record<string, number>; // e.g. SCHOLAR50 -> 50% off
}
