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
  Layers,
  PenTool,
  Shield,
  Star,
} from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { CheckoutModal } from "@/components/CheckoutModal";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

import type { CurrencyCode } from "@/features/exam/types";

interface SelectedPlan {
  id: string;
  title: string;
  inr: number;
  usd: number;
  eur: number;
  tier: "free" | "growth" | "pro";
}

export default function HomePage() {
  const branding = useExamStationStore((s) => s.branding);
  const [currency, setCurrency] = useState<CurrencyCode>(branding.defaultCurrency || "USD");
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [bannerToast, setBannerToast] = useState<string | null>(null);

  React.useEffect(() => {
    if (branding.defaultCurrency) setCurrency(branding.defaultCurrency);
  }, [branding.defaultCurrency]);

  const exams = useExamStationStore((s) => s.exams);
  const questions = useExamStationStore((s) => s.questions);
  const updateAiRouter = useExamStationStore((s) => s.updateAiRouter);

  const capabilities = [
    {
      num: "01",
      title: "PDF & Syllabus to Exam",
      desc: "Upload a PDF chapter, lecture notes, or worksheet and convert it into structured multiple-choice and essay questions.",
      icon: FileText,
      href: "/admin?tab=ai",
    },
    {
      num: "02",
      title: "AI Essay & Rubric Grading",
      desc: "Students write full short answers and essays. Grade responses against your rubric with clear strengths and feedback.",
      icon: PenTool,
      href: "/results/att-demo-2",
    },
    {
      num: "03",
      title: "Timed CBT & Palette",
      desc: "Clean exam workspace with section tabs, negative marking, mark-for-review, numerical inputs, and multi-language switching.",
      icon: BookOpen,
      href: "/exam/exam-jee-14",
    },
    {
      num: "04",
      title: "Browser & Webcam Integrity",
      desc: "Full-screen mode, tab-switch alerts, copy protection, and periodic webcam snapshots reviewed in your admin audit log.",
      icon: Shield,
      href: "/admin?tab=proctoring",
    },
    {
      num: "05",
      title: "Scorecards & PDF Certificates",
      desc: "Automatic grading, section accuracy charts, topper benchmarks, solution explanations, and downloadable PDF certificates.",
      icon: BarChart3,
      href: "/results/att-demo-1",
    },
    {
      num: "06",
      title: "Branded Academy Portal",
      desc: "Set your school or institute name, logo, colors, and course bundles so students learn and test inside your own space.",
      icon: Layers,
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
      eur: 0,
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
      inr: branding.planPricing.growthInr,
      usd: branding.planPricing.growthUsd,
      eur: branding.planPricing.growthEur,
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
      inr: branding.planPricing.proInr,
      usd: branding.planPricing.proUsd,
      eur: branding.planPricing.proEur,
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
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 flex flex-col">
      <BrandHeader />

      {bannerToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0E172E] text-white px-4 py-3 rounded-lg shadow-xl text-sm font-semibold flex items-center gap-2">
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
          priceEur={selectedPlan.eur}
          initialCurrency={currency}
          onSuccess={() => {
            const credits = selectedPlan.tier === "pro" ? 5000 : 1500;
            updateAiRouter({ planTier: selectedPlan.tier, monthlyCreditLimit: credits, creditsUsed: 0 });
            setBannerToast(`${selectedPlan.title} plan activated (${credits} monthly AI credits).`);
            setTimeout(() => setBannerToast(null), 4000);
          }}
        />
      )}

      {/* Swiss-Editorial Split Hero with Subtle Dot Texture */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
        {/* Subtle side dot-matrix decoration */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-dot-grid opacity-55 hidden xl:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-dot-grid opacity-55 hidden xl:block" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-12">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <div className="text-base font-extrabold text-slate-900 tracking-tight flex items-center">
                  <span className="text-[#0E172E]">E</span>
                  <span className="text-emerald-500 mx-0.5">·</span>
                  <span>author</span>
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">
                  EDUCATION · ASSESSMENT INFRASTRUCTURE
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-semibold tracking-tight text-slate-950 leading-[1.07]">
                The assessment infrastructure behind modern learning.
              </h1>

              <p className="text-sm sm:text-base text-slate-500 leading-relaxed max-w-md">
                Upload PDFs, run timed exams in any language, and grade multiple-choice and essay answers in one clean
                platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/admin"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-md bg-[#0E172E] hover:bg-indigo-800 text-white font-semibold text-sm transition-colors"
                >
                  Open Admin Studio
                </Link>
                <a
                  href="#capabilities"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-md bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm transition-colors"
                >
                  Know the features
                </a>
              </div>

              {/* Trust Rating Row */}
              <div className="pt-2 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-900 ml-1">4.9</span>
                </div>
                <div className="text-xs text-slate-500">
                  from <span className="underline decoration-slate-300">120+ schools &amp; academies</span>
                </div>
              </div>
            </div>

            {/* Right Visual + Stacked Overlapping Metric Cards */}
            <div className="lg:col-span-6 relative">
              <div className="relative h-[400px] sm:h-[460px] w-full pr-6 sm:pr-12">
                <div className="h-full w-full rounded-sm overflow-hidden bg-slate-100 border border-slate-200 relative">
                  <img
                    src="/images/hero-studio.jpg"
                    alt="Modern online assessment workstation"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* 3 Stacked Signature Cards */}
                <div className="absolute right-0 top-12 flex flex-col items-end space-y-0 shadow-2xl">
                  {/* Top Navy Card */}
                  <div className="w-36 sm:w-44 bg-[#0E172E] text-white p-4 sm:p-5">
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight">{exams.length + 2}</div>
                    <div className="text-[11px] text-slate-300 leading-snug mt-1">
                      assessment &amp; grading modules
                    </div>
                  </div>

                  {/* Middle Periwinkle Card */}
                  <div className="w-44 sm:w-52 bg-[#5B5CEB] text-white p-4 sm:p-5">
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight">11+</div>
                    <div className="text-[11px] text-indigo-100 leading-snug mt-1">
                      exam languages supported
                    </div>
                  </div>

                  {/* Bottom Mint-to-Violet Gradient Card with Trendline */}
                  <div className="w-52 sm:w-64 bg-gradient-to-br from-[#6EE7B7] via-[#38BDF8] to-[#6366F1] text-white p-4 sm:p-5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl sm:text-3xl font-bold tracking-tight">{questions.length}+</span>
                      <span className="text-xs font-semibold text-white/90">Questions</span>
                    </div>
                    <div className="text-[11px] text-white/90">ready &amp; auto-graded</div>

                    <div className="mt-3 flex items-end justify-between">
                      <svg viewBox="0 0 160 44" className="w-40 h-10 overflow-visible">
                        <polyline
                          fill="none"
                          stroke="rgba(255,255,255,0.9)"
                          strokeWidth="2"
                          points="0,38 22,30 42,33 65,20 88,24 114,8 135,14 156,4"
                        />
                      </svg>
                      <span className="text-sm font-bold">↑</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 6-Cell Monochrome Partner / Use-Case Strip */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-slate-200 bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            {[
              "UNIVERSITIES",
              "COACHING HUBS",
              "STEM OLYMPIADS",
              "CIVIL EXAMS",
              "CORP HIRING",
              "K-12 SCHOOLS",
            ].map((label) => (
              <div
                key={label}
                className="h-16 flex items-center justify-center px-4 text-xs font-extrabold tracking-[0.16em] text-slate-400 hover:text-slate-700 transition-colors"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities Strip — What We Do (Clean 6-Point Grid right after Hero) */}
      <section id="capabilities" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">
              PLATFORM CAPABILITIES
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
              What you can do with ExamStation
            </h2>
          </div>
          <Link
            href="/portal"
            className="text-sm font-semibold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1"
          >
            Open Student Portal <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group bg-white rounded-xl border border-slate-200 p-6 hover:border-indigo-400 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono font-bold text-slate-400">{item.num}</span>
                    <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0E172E] group-hover:bg-[#0E172E] group-hover:text-white flex items-center justify-center transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-[#0E172E] group-hover:text-indigo-700 flex items-center justify-between">
                  <span>Open module</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Editorial Company Statement Section (Matching Reference Bottom Band) */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-3">
            <div className="h-56 sm:h-64 rounded-sm overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src="/images/hero-studio.jpg"
                alt="Assessment studio workspace"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-9">
            <p className="text-2xl sm:text-4xl font-medium tracking-tight leading-[1.22] text-slate-950">
              We are an educational technology platform in{" "}
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0E172E] text-white align-middle mx-1">
                <Check className="w-5 h-5 text-emerald-400" />
              </span>{" "}
              online testing and automated grading:{" "}
              <span className="text-slate-400">
                one platform, three divisions, turning syllabi, PDFs, and written responses into reliable, fair, and
                verifiable student results.
              </span>
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/admin?tab=ai" className="text-[#0E172E] underline underline-offset-4 hover:text-indigo-700">
                Upload PDF to create an exam
              </Link>
              <Link href="/results/att-demo-2" className="text-slate-600 hover:text-slate-950">
                Inspect AI Essay Rubric Report →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Pricing */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full scroll-mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
              Simple, transparent plans
            </h2>
            <p className="mt-1 text-sm text-slate-600">Switch between USD ($), EUR (€), and INR (₹) anytime.</p>
          </div>

          <div className="inline-flex rounded-md bg-white border border-slate-200 p-1 self-start">
            {(
              [
                { code: "USD", label: "USD ($)" },
                { code: "EUR", label: "EUR (€)" },
                { code: "INR", label: "INR (₹)" },
              ] as const
            ).map((c) => (
              <button
                key={c.code}
                onClick={() => setCurrency(c.code)}
                className={`px-3.5 py-1.5 rounded text-xs font-bold ${
                  currency === c.code ? "bg-[#0E172E] text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl p-7 flex flex-col justify-between ${
                plan.highlight
                  ? "bg-[#0E172E] text-white shadow-xl"
                  : "bg-white border border-slate-200 text-slate-900"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#5B5CEB] text-white">
                      Popular
                    </span>
                  )}
                </div>
                <p className={`mt-1.5 text-xs ${plan.highlight ? "text-slate-300" : "text-slate-500"}`}>{plan.desc}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-bold">
                    {currency === "USD"
                      ? `$${plan.usd}`
                      : currency === "EUR"
                        ? `€${plan.eur}`
                        : `₹${plan.inr.toLocaleString("en-IN")}`}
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
                  className="mt-8 w-full py-3 rounded-md font-semibold text-sm text-center bg-slate-100 hover:bg-slate-200 text-slate-900 transition-colors"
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
                      eur: plan.eur,
                      tier: plan.tier,
                    })
                  }
                  className={`mt-8 w-full py-3 rounded-md font-semibold text-sm transition-colors ${
                    plan.highlight
                      ? "bg-[#5B5CEB] hover:bg-indigo-500 text-white"
                      : "bg-[#0E172E] hover:bg-indigo-800 text-white"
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
          <div className="font-semibold text-slate-700">OnlineExamStation · Assessment &amp; Grading Platform</div>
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
