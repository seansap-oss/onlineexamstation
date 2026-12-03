"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  Globe2,
  Layers,
  PenTool,
  Play,
  Shield,
} from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { CheckoutModal } from "@/components/CheckoutModal";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

interface SelectedPlan {
  id: string;
  title: string;
  inr: number;
  usd: number;
  tier: "free" | "growth" | "pro";
}

export default function HomePage() {
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [bannerToast, setBannerToast] = useState<string | null>(null);

  const exams = useExamStationStore((s) => s.exams);
  const questions = useExamStationStore((s) => s.questions);
  const updateAiRouter = useExamStationStore((s) => s.updateAiRouter);

  const capabilities = [
    {
      title: "PDF & Syllabus to Exam",
      desc: "Upload a PDF textbook chapter, lecture notes, or worksheet and convert it into structured multiple-choice and essay questions.",
      icon: FileText,
      accent: "bg-indigo-50 text-indigo-700 border-indigo-100",
      href: "/admin?tab=ai",
    },
    {
      title: "AI Essay & Rubric Grading",
      desc: "Students can write full short answers and essays. Grade written responses against your rubric with clear strengths and feedback.",
      icon: PenTool,
      accent: "bg-emerald-50 text-emerald-700 border-emerald-100",
      href: "/results/att-demo-2",
    },
    {
      title: "Timed CBT & Question Palette",
      desc: "Clean exam workspace with section tabs, negative marking, mark-for-review, numerical inputs, and multi-language paper switching.",
      icon: BookOpen,
      accent: "bg-sky-50 text-sky-700 border-sky-100",
      href: "/exam/exam-jee-14",
    },
    {
      title: "Browser & Webcam Integrity",
      desc: "Full-screen mode, tab-switch tracking, copy protection, and periodic webcam snapshots reviewed in your admin audit log.",
      icon: Shield,
      accent: "bg-rose-50 text-rose-700 border-rose-100",
      href: "/admin?tab=proctoring",
    },
    {
      title: "Scorecards & PDF Certificates",
      desc: "Automatic grading, section accuracy charts, topper benchmarks, solution explanations, and downloadable PDF merit certificates.",
      icon: BarChart3,
      accent: "bg-amber-50 text-amber-700 border-amber-100",
      href: "/results/att-demo-1",
    },
    {
      title: "Branded Academy Portal",
      desc: "Set your school or institute name, logo, colors, and course bundles so students take tests and attend classes in your own space.",
      icon: Layers,
      accent: "bg-violet-50 text-violet-700 border-violet-100",
      href: "/portal",
    },
  ];

  const plans = [
    {
      id: "plan-free",
      tier: "free" as const,
      name: "Starter",
      desc: "For individual teachers and small classes trying online testing.",
      inr: 0,
      usd: 0,
      period: "/forever",
      highlight: false,
      features: [
        "Up to 50 students",
        "Unlimited multiple-choice & essay tests",
        "PDF & Excel bulk question import",
        "Instant scorecards & PDF certificates",
      ],
    },
    {
      id: "plan-growth",
      tier: "growth" as const,
      name: "Academy Growth",
      desc: "For coaching centers, test-prep tutors, and growing schools.",
      inr: 2499,
      usd: 29,
      period: "/month",
      highlight: true,
      features: [
        "Up to 500 students",
        "1,500 monthly AI exam & essay credits",
        "Multi-language exam translation",
        "Webcam proctoring & paid test bundles",
      ],
    },
    {
      id: "plan-pro",
      tier: "pro" as const,
      name: "Institution",
      desc: "For universities, large academies, and corporate training teams.",
      inr: 6499,
      usd: 79,
      period: "/month",
      highlight: false,
      features: [
        "Up to 5,000 students",
        "5,000 monthly AI credits & priority support",
        "Custom white-label branding & domain",
        "Multiple instructors & batch analytics",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900 flex flex-col">
      <BrandHeader />

      {bannerToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{bannerToast}</span>
        </div>
      )}

      {selectedPlan && (
        <CheckoutModal
          open={Boolean(selectedPlan)}
          onClose={() => setSelectedPlan(null)}
          itemId={selectedPlan.id}
          itemType="plan_upgrade"
          title={`${selectedPlan.title} Plan`}
          priceInr={selectedPlan.inr}
          priceUsd={selectedPlan.usd}
          onSuccess={() => {
            const credits = selectedPlan.tier === "pro" ? 5000 : 1500;
            updateAiRouter({ planTier: selectedPlan.tier, monthlyCreditLimit: credits, creditsUsed: 0 });
            setBannerToast(`${selectedPlan.title} plan activated (${credits} monthly AI credits).`);
            setTimeout(() => setBannerToast(null), 4000);
          }}
        />
      )}

      {/* Clean Editorial Hero */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-white via-[#f8fafc] to-[#faf9f6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
              <Globe2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Built for schools, academies, and teams worldwide</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Create, proctor, and grade online exams in one place.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Upload a PDF or enter a topic to generate multiple-choice and essay exams with AI. Deliver timed tests in
              any language, monitor integrity, and give students instant scorecards and certificates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <span>Open Teacher &amp; Admin Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/exam/exam-jee-14"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-sm transition-colors"
              >
                <Play className="w-4 h-4 text-indigo-600" />
                <span>Try Live Sample Exam</span>
              </Link>

              <Link
                href="/portal"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-bold text-indigo-700 hover:text-indigo-900"
              >
                <span>Student Portal →</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-semibold text-slate-500 border-t border-slate-200/80">
              <span>✓ {exams.length} ready-to-test sample exams</span>
              <span>✓ {questions.length}+ seeded questions</span>
              <span>✓ PDF upload &amp; AI essay grading</span>
            </div>
          </div>

          {/* Crisp Human-Designed Interactive Product Sheet */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/60 overflow-hidden">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <div className="font-bold text-slate-800">Sample Exam · Physics &amp; Essay Assessment</div>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  Auto-Graded + Essay Rubric
                </span>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Question 1 · Multiple Choice</span>
                    <span className="font-mono text-slate-700">44:15 remaining</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    A projectile is launched at 45° with initial speed v₀ = 20 m/s (g = 10 m/s²). What is its maximum
                    horizontal range?
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    {["A. 20 m", "B. 40 m", "C. 60 m", "D. 80 m"].map((opt, idx) => (
                      <div
                        key={opt}
                        className={`px-3 py-2.5 rounded-lg border font-semibold ${
                          idx === 1
                            ? "bg-indigo-50 border-indigo-400 text-indigo-900"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Question 2 · Written Essay</span>
                    <span className="font-bold text-emerald-700">AI Rubric Score: 8.5 / 10</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                    &ldquo;Using pre-signed object storage URLs lets 10,000 students upload proctoring frames directly
                    without overloading the web server...&rdquo;
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <Link href="/admin?tab=ai" className="font-bold text-indigo-700 hover:underline">
                    Upload PDF to create exam →
                  </Link>
                  <Link href="/results/att-demo-2" className="font-bold text-slate-700 hover:text-slate-950">
                    View Essay Grade Report →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Everything needed to run real online assessments
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            Designed for clarity for teachers, school owners, and students — without clutter.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${item.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-indigo-700 flex items-center justify-between">
                  <span>Open tool</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Universal Global Readiness Strip */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-3 gap-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">Schools &amp; Universities</div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Midterms, Finals &amp; Homework</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Turn lecture PDFs into timed quizzes with multiple-choice, numerical, and AI-graded essay sections.
            </p>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Coaching &amp; Test Prep</div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Entrance &amp; Civil Service Mocks</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Deliver practice test series in any language with rank percentiles, topper comparisons, and course bundles.
            </p>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700">Companies &amp; Certifications</div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Hiring &amp; Compliance Checks</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Screen candidates remotely with browser tab monitoring, webcam verification, and instant rubric reports.
            </p>
          </div>
        </div>
      </section>

      {/* Clean Pricing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Simple, transparent plans
            </h2>
            <p className="mt-1 text-sm text-slate-600">Start free today. Upgrade only when your student roster grows.</p>
          </div>

          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 self-start">
            <button
              onClick={() => setCurrency("USD")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                currency === "USD" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              USD ($)
            </button>
            <button
              onClick={() => setCurrency("INR")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                currency === "INR" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              INR (₹)
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-7 flex flex-col justify-between ${
                plan.highlight
                  ? "bg-slate-900 text-white shadow-xl border border-slate-800"
                  : "bg-white border border-slate-200 text-slate-900"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500 text-white">
                      Recommended
                    </span>
                  )}
                </div>
                <p className={`mt-1.5 text-xs ${plan.highlight ? "text-slate-300" : "text-slate-500"}`}>{plan.desc}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">
                    {currency === "USD" ? `$${plan.usd}` : `₹${plan.inr.toLocaleString("en-IN")}`}
                  </span>
                  <span className={`text-sm ${plan.highlight ? "text-slate-400" : "text-slate-500"}`}>{plan.period}</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? "text-emerald-400" : "text-emerald-600"}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.usd === 0 ? (
                <Link
                  href="/admin"
                  className="mt-8 w-full py-3 rounded-xl font-bold text-sm text-center bg-slate-100 hover:bg-slate-200 text-slate-900 transition-colors"
                >
                  Start Free
                </Link>
              ) : (
                <button
                  onClick={() =>
                    setSelectedPlan({
                      id: plan.id,
                      title: plan.name,
                      inr: plan.inr,
                      usd: plan.usd,
                      tier: plan.tier,
                    })
                  }
                  className={`mt-8 w-full py-3 rounded-xl font-bold text-sm transition-colors ${
                    plan.highlight
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                      : "bg-slate-900 hover:bg-indigo-700 text-white"
                  }`}
                >
                  Choose {plan.name}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="font-semibold text-slate-700">OnlineExamStation · Online Assessment &amp; Grading Platform</div>
          <div className="flex items-center gap-5 font-semibold">
            <Link href="/admin" className="hover:text-slate-900">
              Admin Studio
            </Link>
            <Link href="/portal" className="hover:text-slate-900">
              Student Portal
            </Link>
            <Link href="/exam/exam-jee-14" className="hover:text-slate-900">
              Demo Exam
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
