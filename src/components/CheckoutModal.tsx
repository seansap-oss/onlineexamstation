"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, CreditCard, Globe, IndianRupee, Tag, X } from "lucide-react";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  itemId: string;
  itemType: "bundle_purchase" | "plan_upgrade" | "ai_credits";
  title: string;
  priceInr: number;
  priceUsd: number;
  onSuccess: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export function CheckoutModal({
  open,
  onClose,
  itemId,
  itemType,
  title,
  priceInr,
  priceUsd,
  onSuccess,
}: CheckoutModalProps) {
  const { branding, activeStudentEmail, recordSale } = useExamStationStore();
  const [gateway, setGateway] = useState<"razorpay" | "stripe">("razorpay");
  const [email, setEmail] = useState(activeStudentEmail);
  const [coupon, setCoupon] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const cleanCoupon = coupon.trim().toUpperCase();
  const discountPct = branding.activeCoupons[cleanCoupon] || 0;
  const finalInr = Math.max(1, Math.round(priceInr * (1 - discountPct / 100)));
  const finalUsd = Math.max(1, Math.round(priceUsd * (1 - discountPct / 100)));

  async function handlePay() {
    setLoading(true);
    setNotice(null);

    try {
      if (gateway === "razorpay") {
        const res = await fetch("/api/payments/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId,
            itemType,
            amountInr: priceInr,
            couponCode: cleanCoupon,
            buyerEmail: email,
          }),
        });
        const data = await res.json();

        if (!res.ok || !data.configured) {
          setNotice(
            data.error ||
              "Razorpay keys not set in server env yet. Use Sandbox Test Purchase below to test the unlock flow."
          );
          setLoading(false);
          return;
        }

        // Load Razorpay script dynamically if present
        if (!window.Razorpay) {
          await new Promise<void>((resolve, reject) => {
            const s = document.createElement("script");
            s.src = "https://checkout.razorpay.com/v1/checkout.js";
            s.onload = () => resolve();
            s.onerror = () => reject(new Error("Failed to load Razorpay checkout SDK"));
            document.body.appendChild(s);
          });
        }

        if (window.Razorpay) {
          const rzp = new window.Razorpay({
            key: data.keyId,
            amount: data.amountPaise,
            currency: "INR",
            name: branding.instituteName,
            description: title,
            order_id: data.orderId,
            prefill: { email },
            handler: async (resp: Record<string, string>) => {
              const vRes = await fetch("/api/payments/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(resp),
              });
              const vData = await vRes.json();
              if (vData.verified) {
                recordSale({
                  buyerEmail: email,
                  itemTitle: title,
                  gateway: "razorpay",
                  amount: finalInr,
                  currency: "INR",
                  couponCode: discountPct > 0 ? cleanCoupon : undefined,
                  status: "paid",
                });
                onSuccess();
                onClose();
              } else {
                setNotice("Razorpay signature check failed.");
              }
            },
          });
          rzp.open();
        }
      } else {
        const res = await fetch("/api/payments/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId,
            itemType,
            title,
            amountUsd: priceUsd,
            couponCode: cleanCoupon,
            buyerEmail: email,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.configured || !data.url) {
          setNotice(
            data.error ||
              "Stripe key not set in server env yet. Use Sandbox Test Purchase below to verify unlock flow."
          );
          setLoading(false);
          return;
        }
        window.location.href = data.url;
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Payment initiation error.");
    } finally {
      setLoading(false);
    }
  }

  function handleSandboxConfirm() {
    recordSale({
      buyerEmail: email,
      itemTitle: title,
      gateway: "demo",
      amount: gateway === "razorpay" ? finalInr : finalUsd,
      currency: gateway === "razorpay" ? "INR" : "USD",
      couponCode: discountPct > 0 ? cleanCoupon : undefined,
      status: "sandbox_paid",
    });
    onSuccess();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border border-slate-200">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
              Secure Dual-Gateway Checkout
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{title}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Gateway Picker */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setGateway("razorpay")}
            className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
              gateway === "razorpay" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <IndianRupee className="w-4 h-4 text-indigo-600" />
              <span>Razorpay (India)</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">UPI, RuPay, NetBanking, Cards</div>
            <div className="text-base font-extrabold text-indigo-700 mt-2">₹{finalInr}</div>
          </button>

          <button
            type="button"
            onClick={() => setGateway("stripe")}
            className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
              gateway === "stripe" ? "border-cyan-600 bg-cyan-50" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <Globe className="w-4 h-4 text-cyan-600" />
              <span>Stripe (International)</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Visa/MC, Apple Pay, Global</div>
            <div className="text-base font-extrabold text-cyan-700 mt-2">${finalUsd}</div>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Receipt Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Coupon (SCHOLAR50 / WELCOME20)</label>
            <div className="relative">
              <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Optional code"
                className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs uppercase font-bold"
              />
            </div>
          </div>
        </div>

        {discountPct > 0 && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Coupon {cleanCoupon} active — {discountPct}% discount applied!</span>
          </div>
        )}

        {notice && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 space-y-2">
            <div className="flex items-start gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={handleSandboxConfirm}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs"
            >
              Complete Sandbox Test Purchase (Records Order in Admin Sales)
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handlePay}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-extrabold text-sm shadow-lg hover:opacity-95 flex items-center justify-center gap-2"
        >
          <CreditCard className="w-4 h-4" />
          <span>
            {loading
              ? "Creating Secure Order..."
              : gateway === "razorpay"
                ? `Pay ₹${finalInr} with Razorpay`
                : `Pay $${finalUsd} with Stripe`}
          </span>
        </button>
      </div>
    </div>
  );
}
