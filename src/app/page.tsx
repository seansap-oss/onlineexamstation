"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Camera,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  Globe,
  Layers,
  Palette,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

export default function HomePage() {
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const exams = useExamStationStore((s) => s.exams);
  const questions = useExamStationStore((s) => s.questions);
  const students = useExamStationStore((s) => s.students);

  const pillars = [
    {
      title: "Zero-Lag Competitive CBT Engine",
      desc: "Exact JEE/NEET/UPSC & Corporate assessment runner with sectional tabs, +/- negative marking, Mark-for-Review palette & EN/HI language toggle.",
      icon: Zap,
      gradient: "from-indigo-500 to-cyan-500",
      badge: "CBT Engine",
      href: "/exam/exam-jee-14",
    },
    {
      title: "AI & Browser Proctoring Shield",
      desc: "Live webcam snapshots, fullscreen lock, tab-switch tracking, copy-paste block & automated Integrity Score audit logs.",
      icon: Camera,
      gradient: "from-rose-500 to-orange-500",
      badge: "Anti-Cheat",
      href: "/admin?tab=proctoring",
    },
    {
      title: "AI Question Bank & Excel Import",
      desc: "Paste study notes or topics to auto-generate MCQs with explanations, or bulk-paste CSV/Excel rows in 3 seconds.",
      icon: Sparkles,
      gradient: "from-violet-600 to-fuchsia-500",
      badge: "AI Studio",
      href: "/admin?tab=ai",
    },
    {
      title: "Topper Analytics & PDF Certificates",
      desc: "Instant rank, percentile, section-wise accuracy bars vs. topper benchmarks, plus 1-click PDF Scorecards & Merit Certificates.",
      icon: BarChart3,
      gradient: "from-emerald-500 to-teal-500",
      badge: "Analytics",
      href: "/results/att-demo-1",
    },
    {
      title: "White-Label Portal & Storefront",
      desc: "Customize institute name, brand gradient & domain, bundle test series + video courses, and accept coupon codes cleanly.",
      icon: Palette,
      gradient: "from-amber-500 to-pink-500",
      badge: "White-Label",
      href: "/admin?tab=branding",
    },
    {
      title: "Live Classes & Recorded Lectures",
      desc: "Interactive classroom hub with raise-hand, live batch chat, attendance tracking & recorded HD lecture playback.",
      icon: Video,
      gradient: "from-sky-500 to-indigo-600",
      badge: "Virtual Class",
      href: "/portal?tab=classes",
    },
  ];

  const plans = [
    {
      name: "Starter Free",
      tag: "Instant Self-Serve",
      inr: "₹0",
      usd: "$0",
      period: "/forever",
      students: "Up to 50 Students",
      gradient: "from-slate-800 to-slate-900",
      highlight: false,
      features: [
        "Unlimited CBT Mock Tests",
        "AI Question Generator (Starter)",
        "Tab-Switch & Copy Protection",
        "Instant Scorecards & PDF Export",
      ],
    },
    {
      name: "Coaching Growth",
      tag: "Most Popular",
      inr: "₹2,499",
      usd: "$29",
      period: "/month",
      students: "Up to 500 Students",
      gradient: "from-indigo-600 via-violet-600 to-cyan-500",
      highlight: true,
      features: [
        "Everything in Starter + Custom Branding",
        "Webcam Snapshots & Strict Proctoring",
        "Sell Test Series with Coupon Codes",
        "Bulk Excel/CSV Import + Bilingual EN/HI",
      ],
    },
    {
      name: "Institute Pro",
      tag: "Scale & White-Label",
      inr: "₹6,499",
      usd: "$79",
      period: "/month",
      students: "Up to 5,000 Students",
      gradient: "from-emerald-600 to-teal-600",
      highlight: false,
      features: [
        "Full White-Label Custom Domain",
        "Live Classroom + Attendance Tracking",
        "Multiple Sub-Admins & Batches",
        "Priority Proctoring Audit Dashboard",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-aurora-mesh flex flex-col">
      <BrandHeader />

      {/* Vivid Hero Section */}
      <section className="relative overflow-hidden bg-hero-vivid text-white">
        {/* Animated floating aura orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-500/30 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute top-12 right-0 w-[28rem] h-[28rem] rounded-full bg-cyan-400/25 blur-3xl animate-float-delayed" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-fuchsia-500/25 blur-3xl animate-float-slow" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs sm:text-sm font-semibold text-cyan-200 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Modern Replacement for Legacy Exam Portals · Live Interactive Demo</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Build &amp; Conduct{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                AI-Powered Online Exams
              </span>{" "}
              Your Institute Will Love
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Create tests from notes with AI, protect exams with live webcam &amp; tab-lock proctoring, teach live classes,
              and sell branded test series — all inside one ultra-fast, colorful platform built for teachers, coaching owners,
              and modern schools.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-xl shadow-cyan-500/25 hover:scale-[1.02] transition-transform"
              >
                <span>Launch Institute Admin Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/exam/exam-jee-14"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm sm:text-base backdrop-blur-md transition-all"
              >
                <PlayCircle className="w-5 h-5 text-amber-300" />
                <span>Take Live Proctored Demo Exam</span>
              </Link>

              <Link
                href="/portal"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 font-bold text-sm"
              >
                <span>Open Student Portal</span>
              </Link>
            </div>

            {/* Quick live workspace stats */}
            <div className="grid grid-cols-3 gap-3 pt-3 max-w-lg">
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-md">
                <div className="text-xl sm:text-2xl font-extrabold text-cyan-300">{exams.length}</div>
                <div className="text-xs text-slate-300">Live CBT Exams</div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-md">
                <div className="text-xl sm:text-2xl font-extrabold text-amber-300">{questions.length}+</div>
                <div className="text-xs text-slate-300">Seeded Questions</div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-md">
                <div className="text-xl sm:text-2xl font-extrabold text-emerald-300">{students.length}</div>
                <div className="text-xs text-slate-300">Active Batch Roster</div>
              </div>
            </div>
          </div>

          {/* Interactive Live Preview Mockup Card */}
          <div className="lg:col-span-5">
            <div className="glass-dark rounded-3xl p-5 sm:p-6 shadow-2xl border border-white/20 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-mono text-slate-300">cbt-runner · live-proctored</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Integrity 100%
                </span>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-indigo-600/80 to-cyan-600/80 p-4 border border-white/15">
                <div className="flex items-center justify-between text-xs text-cyan-100 font-semibold">
                  <span>All-India JEE Main CBT Mock #14</span>
                  <span className="font-mono bg-slate-950/50 px-2 py-0.5 rounded-md text-amber-300">44:58</span>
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

              {/* Palette preview */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <span className="w-6 h-6 rounded-lg bg-violet-500 text-white text-[11px] font-bold flex items-center justify-center">
                    3
                  </span>
                  <span className="w-6 h-6 rounded-lg bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center">
                    4
                  </span>
                  <span className="w-6 h-6 rounded-lg bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center justify-center">
                    5
                  </span>
                </div>
                <Link
                  href="/exam/exam-jee-14"
                  className="text-xs font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
                >
                  Try Interactive Runner <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Colorful Platform Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs mb-3">
            EVERYTHING BUILT &amp; WORKING LIVE
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            One Colorful Platform for{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-cyan-600 bg-clip-text text-transparent">
              Owners, Teachers &amp; Students
            </span>
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Click any module below to explore it live — no waiting for sales calls, no broken placeholder templates.
          </p>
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

      {/* Why OnlineExamStation Beats Legacy Exam Portals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 w-full">
        <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs mb-2">
                2026 BENCHMARK COMPARISON
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Built to Outperform Legacy WordPress &amp; AngularJS Exam Panels
              </h2>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-indigo-700 transition-colors"
            >
              <span>Inspect Admin Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                  <th className="py-3 pr-4">Capability</th>
                  <th className="py-3 px-4 text-indigo-700 font-extrabold">OnlineExamStation (This Build)</th>
                  <th className="py-3 pl-4">Legacy PHP / WordPress Exam Sites</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  [
                    "Architecture & Speed",
                    "Next.js App Router + React 18 + Instant State",
                    "WordPress + PHP CodeIgniter + End-of-Life AngularJS",
                  ],
                  [
                    "Onboarding & Demo",
                    "Instant 1-Click Live Studio, Portal & CBT Runner",
                    "Lead-capture form gate + broken template bindings",
                  ],
                  [
                    "AI Question Creation",
                    "Paste Notes/Topics → Instant MCQs + Solutions + CSV Bulk",
                    "Manual upload or Excel spreadsheets only",
                  ],
                  [
                    "Proctoring Transparency",
                    "Live Webcam Preview + Tab/Fullscreen/Copy Integrity Audit",
                    "Charged +50% extra on legacy tiers",
                  ],
                  [
                    "Scorecards & Merit",
                    "Sectional Charts, Topper Compare & 1-Click PDF Certificate",
                    "Basic HTML score table",
                  ],
                  [
                    "White-Label Preview",
                    "Real-Time Institute Name, Domain & Colorful Theme Switcher",
                    "Wait weeks for custom agency setup",
                  ],
                ].map(([cap, ours, legacy]) => (
                  <tr key={cap} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-4 font-bold text-slate-900">{cap}</td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-700">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        {ours}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 text-slate-500">{legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Transparent Self-Serve Pricing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs mb-2">
              TRANSPARENT PRICING
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Start Free Today — No Hidden Proctoring Surcharges
            </h2>
          </div>

          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm self-start">
            <button
              onClick={() => setCurrency("INR")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                currency === "INR" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              INR (₹)
            </button>
            <button
              onClick={() => setCurrency("USD")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                currency === "USD" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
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
                  <span className="text-4xl font-extrabold">{currency === "INR" ? plan.inr : plan.usd}</span>
                  <span className={`text-sm ${plan.highlight ? "text-cyan-100" : "text-slate-500"}`}>{plan.period}</span>
                </div>
                <div
                  className={`mt-1 text-xs font-semibold ${plan.highlight ? "text-amber-200" : "text-indigo-600"}`}
                >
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

              <Link
                href="/admin"
                className={`mt-8 w-full py-3 rounded-2xl font-extrabold text-sm text-center transition-transform hover:scale-[1.01] ${
                  plan.highlight
                    ? "bg-white text-indigo-700 shadow-lg"
                    : "bg-slate-900 text-white hover:bg-indigo-600"
                }`}
              >
                Launch Workspace →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="font-semibold text-slate-700">
            OnlineExamStation · Next-Generation Assessment, AI Proctoring &amp; Coaching Suite
          </div>
          <div className="flex items-center gap-5 font-semibold">
            <Link href="/admin" className="hover:text-indigo-600">
              Admin Studio
            </Link>
            <Link href="/portal" className="hover:text-indigo-600">
              Student Portal
            </Link>
            <Link href="/exam/exam-jee-14" className="hover:text-indigo-600">
              Demo CBT Exam
            </Link>
            <Link href="/results/att-demo-1" className="hover:text-indigo-600">
              Sample Analytics
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
