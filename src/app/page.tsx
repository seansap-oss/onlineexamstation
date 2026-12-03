"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Globe,
  Palette,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Video,
  Zap,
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
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [bannerToast, setBannerToast] = useState<string | null>(null);

  const exams = useExamStationStore((s) => s.exams);
  const questions = useExamStationStore((s) => s.questions);
  const students = useExamStationStore((s) => s.students);
  const updateAiRouter = useExamStationStore((s) => s.updateAiRouter);

  const pillars = [
    {
      title: "Zero-Lag Competitive CBT Engine",
      desc: "JEE/NEET/UPSC/Lok Sewa/MDCAT CBT interface with sectional tabs, +/- marking, NTA palette & multi-language switcher.",
      icon: Zap,
      gradient: "from-indigo-500 to-cyan-500",
      badge: "CBT Engine",
      href: "/exam/exam-jee-14",
    },
    {
      title: "Browser Proctoring & Webcam Audit",
      desc: "Live webcam snapshots, fullscreen enforcement, tab-switch tracking, copy-paste lock & Integrity Score audit log.",
      icon: Camera,
      gradient: "from-rose-500 to-orange-500",
      badge: "Anti-Cheat",
      href: "/admin?tab=proctoring",
    },
    {
      title: "5-Provider AI Exam & Translator Studio",
      desc: "Connect FreeLLMAPI, Gemini, Grok, Local Ollama or LM Studio with monthly credit caps + 11-language AI exam translation.",
      icon: Sparkles,
      gradient: "from-violet-600 to-fuchsia-500",
      badge: "Global AI",
      href: "/admin?tab=ai",
    },
    {
      title: "Analytics, Rank & PDF Certificates",
      desc: "Section accuracy bars, Topper comparison charts, full solution key review & downloadable PDF Merit Certificates.",
      icon: BarChart3,
      gradient: "from-emerald-500 to-teal-500",
      badge: "Analytics",
      href: "/results/att-demo-1",
    },
    {
      title: "White-Label & Razorpay / Stripe",
      desc: "Rebrand institute name, domain & colors live; sell test series with coupons via Razorpay (India) & Stripe (Global).",
      icon: Palette,
      gradient: "from-amber-500 to-pink-500",
      badge: "Monetize",
      href: "/admin?tab=branding",
    },
    {
      title: "Classroom Hub & Live Embeds",
      desc: "Interactive batch classroom with YouTube Live / lecture embed support, raise-hand toggle, attendance log & chat.",
      icon: Video,
      gradient: "from-sky-500 to-indigo-600",
      badge: "Classrooms",
      href: "/portal?tab=classes",
    },
  ];

  const plans = [
    {
      id: "plan-free",
      tier: "free" as const,
      name: "Starter Free",
      tag: "Instant Self-Serve",
      inr: 0,
      usd: 0,
      period: "/forever",
      students: "Up to 50 Students · Local Ollama $0 AI",
      gradient: "from-slate-800 to-slate-900",
      highlight: false,
      features: [
        "Unlimited CBT Mock Tests",
        "Local Ollama / LM Studio Hook ($0)",
        "Tab-Switch & Copy Protection",
        "Instant Scorecards & PDF Export",
      ],
    },
    {
      id: "plan-growth",
      tier: "growth" as const,
      name: "Coaching Growth",
      tag: "Most Popular",
      inr: 2499,
      usd: 29,
      period: "/month",
      students: "500 Students · 1,500 Monthly Cloud AI Credits",
      gradient: "from-indigo-600 via-violet-600 to-cyan-500",
      highlight: true,
      features: [
        "FreeLLMAPI / Gemini / Grok Cloud AI",
        "11-Language Global Exam Translator",
        "Sell Test Series (Razorpay + Stripe)",
        "Webcam Snapshots & Audit Dashboard",
      ],
    },
    {
      id: "plan-pro",
      tier: "pro" as const,
      name: "Institute Pro",
      tag: "Scale & White-Label",
      inr: 6499,
      usd: 79,
      period: "/month",
      students: "5,000 Students · 5,000 Monthly Cloud AI Credits",
      gradient: "from-emerald-600 to-teal-600",
      highlight: false,
      features: [
        "Full White-Label Portal & Branding",
        "Supabase Cloud Multi-User Auth",
        "Multiple Sub-Admins & Batches",
        "Priority Proctoring & Sales Ledger",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-aurora-mesh flex flex-col">
      <BrandHeader />

      {bannerToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-400/40 text-sm font-semibold flex items-center gap-2">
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
          title={`${selectedPlan.title} Subscription`}
          priceInr={selectedPlan.inr}
          priceUsd={selectedPlan.usd}
          onSuccess={() => {
            const credits = selectedPlan.tier === "pro" ? 5000 : 1500;
            updateAiRouter({ planTier: selectedPlan.tier, monthlyCreditLimit: credits, creditsUsed: 0 });
            setBannerToast(`${selectedPlan.title} activated! Monthly AI credit cap updated to ${credits}.`);
            setTimeout(() => setBannerToast(null), 4000);
          }}
        />
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-hero-vivid text-white">
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-500/30 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute top-12 right-0 w-[28rem] h-[28rem] rounded-full bg-cyan-400/25 blur-3xl animate-float-delayed" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-fuchsia-500/25 blur-3xl animate-float-slow" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs sm:text-sm font-semibold text-cyan-200 backdrop-blur-md">
              <Globe className="w-4 h-4 text-amber-300" />
              <span>India · Nepal · Pakistan · Southeast Asia · Global Multi-Language Exams</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Build &amp; Sell{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                Global AI-Powered Online Exams
              </span>{" "}
              in Minutes
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Generate &amp; translate exams across 11 languages using FreeLLMAPI, Gemini, Grok, or your own free Local Ollama/LM
              Studio GPU. Protect sessions with browser proctoring and collect payments via Razorpay &amp; Stripe.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-xl shadow-cyan-500/25 hover:scale-[1.02] transition-transform"
              >
                <span>Open Institute Admin Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/exam/exam-jee-14"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm sm:text-base backdrop-blur-md transition-all"
              >
                <PlayCircle className="w-5 h-5 text-amber-300" />
                <span>Take Live Proctored Demo</span>
              </Link>

              <Link
                href="/portal"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 font-bold text-sm"
              >
                <span>Student Portal</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 max-w-lg">
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-md">
                <div className="text-xl sm:text-2xl font-extrabold text-cyan-300">{exams.length}</div>
                <div className="text-xs text-slate-300">Live CBT Exams</div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-md">
                <div className="text-xl sm:text-2xl font-extrabold text-amber-300">{questions.length}+</div>
                <div className="text-xs text-slate-300">Question Bank</div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-md">
                <div className="text-xl sm:text-2xl font-extrabold text-emerald-300">{students.length}</div>
                <div className="text-xs text-slate-300">Active Roster</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-dark rounded-3xl p-5 sm:p-6 shadow-2xl border border-white/20 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-mono text-slate-300">ai-router · 5 providers</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Integrity 100%
                </span>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-indigo-600/80 to-cyan-600/80 p-4 border border-white/15">
                <div className="flex items-center justify-between text-xs text-cyan-100 font-semibold">
                  <span>All-India &amp; Global CBT Mock</span>
                  <span className="font-mono bg-slate-950/50 px-2 py-0.5 rounded-md text-amber-300">EN · हि · ने · ไทย</span>
                </div>
                <p className="mt-2 text-sm font-bold text-white">
                  Q1. A projectile is launched at 45° with v₀ = 20 m/s. Find maximum horizontal range.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  {["A. 20 m", "B. 40 m ✓", "C. 60 m", "D. 80 m"].map((opt, idx) => (
                    <div
                      key={opt}
                      className={`px-3 py-2 rounded-xl font-semibold border ${
                        idx === 1
                          ? "bg-emerald-400/25 border-emerald-300 text-white"
                          : "bg-white/10 border-white/15 text-slate-200"
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {["emerald", "emerald", "violet", "rose", "slate"].map((c, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-6 rounded-lg text-white text-[11px] font-bold flex items-center justify-center ${
                        c === "emerald"
                          ? "bg-emerald-500"
                          : c === "violet"
                            ? "bg-violet-500"
                            : c === "rose"
                              ? "bg-rose-500"
                              : "bg-slate-700"
                      }`}
                    >
                      {idx + 1}
                    </span>
                  ))}
                </div>
                <Link
                  href="/admin?tab=ai"
                  className="text-xs font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
                >
                  Connect AI Keys <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs mb-3">
            FULL FEATURE SUITE
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Built for{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-cyan-600 bg-clip-text text-transparent">
              Institutes, Teachers &amp; Global Markets
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.title}
                href={p.href}
                className="group glass-card rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${p.gradient} text-white flex items-center justify-center shadow-lg`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.desc}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                  <span>Open Module</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Pricing Section with Real Checkout Modal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs mb-2">
              INDIA &amp; INTERNATIONAL PRICING
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Start Free — Scale with Monthly AI Credits
            </h2>
          </div>

          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm self-start">
            <button
              onClick={() => setCurrency("INR")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                currency === "INR" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              INR (₹ · Razorpay)
            </button>
            <button
              onClick={() => setCurrency("USD")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                currency === "USD" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              USD ($ · Stripe)
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-7 flex flex-col justify-between transition-all ${
                plan.highlight
                  ? `bg-gradient-to-br ${plan.gradient} text-white shadow-2xl shadow-indigo-500/25 scale-[1.01]`
                  : "bg-white border border-slate-200 text-slate-900 shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-extrabold">{plan.name}</h3>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      plan.highlight ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {plan.tag}
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">
                    {currency === "INR" ? `₹${plan.inr.toLocaleString("en-IN")}` : `$${plan.usd}`}
                  </span>
                  <span className={`text-sm ${plan.highlight ? "text-cyan-100" : "text-slate-500"}`}>{plan.period}</span>
                </div>
                <div className={`mt-1 text-xs font-semibold ${plan.highlight ? "text-amber-200" : "text-indigo-600"}`}>
                  {plan.students}
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? "text-cyan-200" : "text-emerald-500"}`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.inr === 0 ? (
                <Link
                  href="/admin"
                  className="mt-8 w-full py-3 rounded-2xl font-extrabold text-sm text-center bg-slate-900 text-white hover:bg-indigo-600 transition-colors"
                >
                  Start Free in Admin Studio →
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
                  className={`mt-8 w-full py-3 rounded-2xl font-extrabold text-sm text-center transition-transform hover:scale-[1.01] ${
                    plan.highlight ? "bg-white text-indigo-700 shadow-lg" : "bg-slate-900 text-white hover:bg-indigo-600"
                  }`}
                >
                  Buy {plan.name} →
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="font-semibold text-slate-700">
            OnlineExamStation · Supabase · FreeLLMAPI / Gemini / Grok / Ollama · Razorpay &amp; Stripe
          </div>
          <div className="flex items-center gap-5 font-semibold">
            <Link href="/admin" className="hover:text-indigo-600">
              Admin Studio
            </Link>
            <Link href="/portal" className="hover:text-indigo-600">
              Student Portal
            </Link>
            <Link href="/login" className="hover:text-indigo-600">
              Sign In
            </Link>
            <Link href="/admin?tab=integrations" className="hover:text-indigo-600">
              Supabase &amp; Sales Setup
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
