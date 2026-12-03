"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  Hand,
  Lock,
  MessageSquare,
  PlayCircle,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Video,
  X,
} from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { CheckoutModal } from "@/components/CheckoutModal";
import { useExamStationStore } from "../store/useExamStationStore";
import type { CourseBundle, CurrencyCode, ExamCategory, LiveClassSession } from "../types";

type PortalTab = "exams" | "store" | "classes" | "results";

const PORTAL_CATEGORIES: Array<{ id: "ALL" | ExamCategory; label: string }> = [
  { id: "ALL", label: "All Exams (Full Access)" },
  { id: "Medical (NEET)", label: "Medical (NEET)" },
  { id: "Engineering (JEE)", label: "Engineering (JEE)" },
  { id: "Civil Services (UPSC)", label: "UPSC / Civil Services" },
  { id: "Banking & SSC", label: "Banking & SSC" },
  { id: "State / Board (MPSC · MBSE)", label: "State / MPSC / MBSE" },
  { id: "Corporate Hiring", label: "Corporate Hiring" },
  { id: "School Olympiad", label: "School & Olympiads" },
];

export function StudentPortal() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams?.get("tab") as PortalTab) || "exams";
  const [activeTab, setActiveTab] = useState<PortalTab>(
    ["exams", "store", "classes", "results"].includes(initialTab) ? initialTab : "exams"
  );

  const {
    branding,
    exams,
    bundles,
    liveClasses,
    attempts,
    activeStudentName,
    activeStudentEmail,
    unlockedBundleIds,
    unlockBundle,
  } = useExamStationStore();

  useEffect(() => {
    const t = searchParams?.get("tab") as PortalTab;
    if (t && ["exams", "store", "classes", "results"].includes(t)) {
      setActiveTab(t);
    }
    const paid = searchParams?.get("paid");
    const item = searchParams?.get("item");
    if (paid === "1" && item) {
      unlockBundle(item);
    }
  }, [searchParams, unlockBundle]);

  const [selectedCategory, setSelectedCategory] = useState<"ALL" | ExamCategory>("ALL");
  const [storeCurrency, setStoreCurrency] = useState<CurrencyCode>(branding.defaultCurrency || "USD");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [checkoutBundle, setCheckoutBundle] = useState<CourseBundle | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (branding.defaultCurrency) setStoreCurrency(branding.defaultCurrency);
  }, [branding.defaultCurrency]);

  const [activeClass, setActiveClass] = useState<LiveClassSession | null>(null);
  const [handRaised, setHandRaised] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [chatLog, setChatLog] = useState([
    { sender: "Instructor", text: "Welcome everyone! Drop your doubts in chat anytime." },
    { sender: "Ananya V.", text: "Could you revisit the parallel axis theorem step?" },
  ]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    const disc = branding.activeCoupons[code];
    if (disc) {
      setAppliedCoupon({ code, discount: disc });
      notify(`Coupon ${code} applied — ${disc}% OFF all test series!`);
    } else {
      notify("Try coupon code SCHOLAR50 or WELCOME20");
    }
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatMsg.trim()) return;
    setChatLog((prev) => [...prev, { sender: activeStudentName, text: chatMsg.trim() }]);
    setChatMsg("");
  }

  const publishedExams = exams.filter(
    (e) => e.published && (selectedCategory === "ALL" || e.category === selectedCategory)
  );
  const filteredBundles = bundles.filter(
    (b) => selectedCategory === "ALL" || b.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-aurora-mesh flex flex-col">
      <BrandHeader whiteLabelMode />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-cyan-400/40 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {checkoutBundle && (
        <CheckoutModal
          open={Boolean(checkoutBundle)}
          onClose={() => setCheckoutBundle(null)}
          itemId={checkoutBundle.id}
          itemType="bundle_purchase"
          title={checkoutBundle.title}
          priceInr={checkoutBundle.priceInr}
          priceUsd={checkoutBundle.priceUsd}
          priceEur={checkoutBundle.priceEur}
          initialCurrency={storeCurrency}
          onSuccess={() => {
            unlockBundle(checkoutBundle.id);
            notify(`Purchased & unlocked "${checkoutBundle.title}"!`);
          }}
        />
      )}

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 flex-1">
        <div className="rounded-3xl bg-hero-vivid text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="relative space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-cyan-200">
              <span>{branding.instituteName}</span> · <span>{branding.customDomain}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Welcome back, {activeStudentName} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">{branding.tagline}</p>
          </div>

          <div className="relative flex flex-wrap gap-2">
            {[
              { id: "exams", label: "My Exams", icon: BookOpen },
              { id: "store", label: "Test Series Store", icon: ShoppingBag },
              { id: "classes", label: "Live Classes", icon: Video },
              { id: "results", label: "Results & Merit", icon: Award },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as PortalTab)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? "bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 shadow-lg"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/15"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exam Goal / Category Selector */}
        {(activeTab === "exams" || activeTab === "store") && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-2">
                Exam Goal:
              </span>
              {PORTAL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-[#0E172E] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 self-start shrink-0">
              {(["USD", "EUR", "INR"] as const).map((cur) => (
                <button
                  key={cur}
                  onClick={() => setStoreCurrency(cur)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    storeCurrency === cur ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "exams" && (
          <div className="grid md:grid-cols-2 gap-6">
            {publishedExams.map((ex) => {
              const isUnlockedByBundle = bundles.some(
                (b) => b.linkedExamIds.includes(ex.id) && unlockedBundleIds.includes(b.id)
              );
              const accessible = ex.isFree || isUnlockedByBundle;

              return (
                <div key={ex.id} className="glass-card rounded-3xl overflow-hidden shadow-sm flex flex-col">
                  <div className={`bg-gradient-to-r ${ex.bannerGradient} p-6 text-white`}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20">{ex.category}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-950/30 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> {ex.proctoringMode}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-extrabold">{ex.title}</h2>
                    <p className="text-xs text-white/90 mt-1">{ex.subtitle}</p>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-indigo-600" /> {ex.durationMinutes} mins
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4 text-cyan-600" /> {ex.questionIds.length} questions
                      </span>
                      <span className="text-emerald-700">{ex.scheduledLabel}</span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      {accessible ? (
                        <Link
                          href={`/exam/${ex.id}`}
                          className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-extrabold text-sm text-center flex items-center justify-center gap-2 shadow-md hover:opacity-95"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>Launch CBT Exam Now</span>
                        </Link>
                      ) : (
                        <button
                          onClick={() => setActiveTab("store")}
                          className="w-full py-3 rounded-2xl bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-amber-400"
                        >
                          <Lock className="w-4 h-4" />
                          <span>Unlock in Test Series Store (₹{ex.priceInr}) →</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "store" && (
          <div className="space-y-6">
            <div className="glass-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Course &amp; Test Series Storefront</h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Accepts <strong>Razorpay (INR)</strong> &amp; <strong>Stripe (International)</strong>. Try{" "}
                  <strong>SCHOLAR50</strong> (50% off) or <strong>WELCOME20</strong>!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (SCHOLAR50)"
                    className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase bg-white"
                  />
                </div>
                <button
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-indigo-600"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {filteredBundles.map((b) => {
                const owned = unlockedBundleIds.includes(b.id);
                const finalInr = appliedCoupon
                  ? Math.round(b.priceInr * (1 - appliedCoupon.discount / 100))
                  : b.priceInr;
                const finalUsd = appliedCoupon
                  ? Math.round(b.priceUsd * (1 - appliedCoupon.discount / 100))
                  : b.priceUsd;
                const finalEur = appliedCoupon
                  ? Math.round(b.priceEur * (1 - appliedCoupon.discount / 100))
                  : b.priceEur;

                const displayPrice =
                  storeCurrency === "EUR"
                    ? `€${finalEur}`
                    : storeCurrency === "INR"
                      ? `₹${finalInr}`
                      : `$${finalUsd}`;

                return (
                  <div key={b.id} className="glass-card rounded-3xl overflow-hidden shadow-sm flex flex-col">
                    <div className={`bg-gradient-to-r ${b.accentGradient} p-6 text-white`}>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/20">{b.category}</span>
                        <span>
                          {b.testsCount} Mocks · {b.videosCount} Videos
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-extrabold">{b.title}</h3>
                      <p className="text-xs text-white/90 mt-1">{b.subtitle}</p>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <ul className="space-y-2 text-xs font-semibold text-slate-700">
                        {b.features.map((f) => (
                          <li key={f} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-2xl font-extrabold text-slate-900">{displayPrice}</span>
                          <span className="ml-2 text-xs text-slate-400">
                            ({storeCurrency})
                          </span>
                        </div>
                        {owned ? (
                          <span className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                            ✓ Enrolled &amp; Active
                          </span>
                        ) : (
                          <button
                            onClick={() => setCheckoutBundle(b)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 shadow"
                          >
                            <CreditCard className="w-4 h-4" /> Buy with Razorpay / Stripe
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "classes" && (
          <div className="grid md:grid-cols-3 gap-6">
            {liveClasses.map((cls) => (
              <div key={cls.id} className="glass-card rounded-3xl overflow-hidden shadow-sm flex flex-col">
                <div className={`bg-gradient-to-r ${cls.accentColor} p-5 text-white`}>
                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-950/35">{cls.status}</span>
                    <span>{cls.durationMin} mins</span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold">{cls.title}</h3>
                  <div className="text-xs text-white/90 mt-1">{cls.instructor}</div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-indigo-700">{cls.timeLabel}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{cls.summary}</p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveClass(cls);
                      setHandRaised(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-indigo-600 flex items-center justify-center gap-1.5"
                  >
                    <Video className="w-4 h-4" />
                    <span>{cls.status === "RECORDED" ? "Watch Recording" : "Open Interactive Classroom"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "results" && (
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Your Exam Scorecards &amp; Rank History</h2>
            <div className="space-y-3">
              {attempts.map((att) => (
                <div
                  key={att.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-extrabold text-slate-900">{att.examTitle}</div>
                    <div className="text-xs text-slate-500">
                      Candidate: {att.studentName} · Submitted: {att.submittedAt}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-500">Score:</span>{" "}
                      <strong className="text-indigo-700 text-sm">
                        {att.scoreObtained}/{att.maxScore} ({att.percentage}%)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Rank:</span>{" "}
                      <strong className="text-emerald-700">#{att.estimatedRank}</strong>
                    </div>
                    <Link
                      href={`/results/${att.id}`}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-extrabold"
                    >
                      View Analytics &amp; PDF →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {activeClass && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl grid md:grid-cols-12">
            <div className="md:col-span-8 bg-slate-900 text-white p-6 flex flex-col justify-between min-h-[360px]">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-rose-500/25 border border-rose-400/40 text-rose-200 text-xs font-bold">
                  ● {activeClass.status} · {activeClass.attendeesCount} Attending
                </span>
                <button
                  onClick={() => setActiveClass(null)}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeClass.videoUrl ? (
                <div className="my-4 aspect-video rounded-2xl overflow-hidden border border-white/15 bg-black">
                  <iframe
                    src={activeClass.videoUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={activeClass.title}
                  />
                </div>
              ) : (
                <div className="my-6 rounded-2xl bg-gradient-to-br from-indigo-900/80 to-slate-800 border border-white/15 p-6 text-center space-y-2">
                  <Sparkles className="w-8 h-8 text-cyan-300 mx-auto" />
                  <div className="text-lg font-extrabold">{activeClass.title}</div>
                  <div className="text-xs text-cyan-200">{activeClass.instructor}</div>
                  <p className="text-xs text-slate-300 max-w-md mx-auto pt-2">{activeClass.summary}</p>
                  <p className="text-[11px] text-amber-300 pt-1">
                    Add a YouTube Live / Zoom embed URL in Admin Studio to stream live video directly here.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="text-xs text-emerald-300 font-semibold">
                  Attendance Logged: {activeStudentEmail}
                </div>
                <button
                  onClick={() => setHandRaised((h) => !h)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold ${
                    handRaised ? "bg-amber-400 text-slate-950" : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  <Hand className="w-4 h-4" />
                  <span>{handRaised ? "Hand Raised ✋" : "Raise Hand"}</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col justify-between p-4 bg-slate-50">
              <div className="space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-600" /> Classroom Chat
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {chatLog.map((c, idx) => (
                    <div key={idx} className="bg-white rounded-xl p-2.5 border border-slate-200 text-xs">
                      <div className="font-bold text-indigo-700">{c.sender}</div>
                      <div className="text-slate-700 mt-0.5">{c.text}</div>
                    </div>
                  ))}
                </div>
              </div>
              <form onSubmit={handleSendChat} className="flex gap-1.5 pt-3">
                <input
                  value={chatMsg}
                  onChange={(e) => setChatMsg(e.target.value)}
                  placeholder="Ask instructor..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                <button type="submit" className="p-2 rounded-xl bg-indigo-600 text-white">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
