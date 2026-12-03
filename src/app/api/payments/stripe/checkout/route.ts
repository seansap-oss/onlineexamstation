import Stripe from "stripe";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

const COUPONS: Record<string, number> = {
  SCHOLAR50: 50,
  WELCOME20: 20,
  INSTITUTE30: 30,
};

export async function POST(req: Request) {
  try {
    const secret = process.env.STRIPE_SECRET_KEY || "";
    if (!secret) {
      return NextResponse.json(
        {
          configured: false,
          error: "STRIPE_SECRET_KEY is not configured on the server yet.",
        },
        { status: 400 }
      );
    }

    const body = await req.json();
    const stripe = new Stripe(secret);
    const currency = (["usd", "eur", "inr"].includes(String(body.currency || "").toLowerCase())
      ? String(body.currency).toLowerCase()
      : "usd") as "usd" | "eur" | "inr";
    const baseAmount = Math.max(1, Number(body.amount || body.amountUsd || 19));
    const couponCode = String(body.couponCode || "").trim().toUpperCase();
    const discountPct = COUPONS[couponCode] || 0;
    const finalAmount = Math.max(1, Math.round(baseAmount * (1 - discountPct / 100)));
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://onlineexamstation.vercel.app";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: body.buyerEmail ? String(body.buyerEmail) : undefined,
      line_items: [
        {
          price_data: {
            currency,
            product_data: {
              name: String(body.title || "OnlineExamStation Plan / Test Series"),
              description: couponCode ? `Coupon applied: ${couponCode} (${discountPct}% off)` : undefined,
            },
            unit_amount: finalAmount * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        itemId: String(body.itemId || ""),
        itemType: String(body.itemType || "bundle_purchase"),
      },
      success_url: `${appUrl}/portal?tab=store&paid=1&item=${encodeURIComponent(String(body.itemId || ""))}`,
      cancel_url: `${appUrl}/portal?tab=store&canceled=1`,
    });

    const adminSb = getSupabaseAdminClient();
    if (adminSb) {
      await adminSb.from("payment_orders").insert({
        buyer_email: String(body.buyerEmail || "guest@onlineexamstation.app"),
        gateway: "stripe",
        gateway_order_id: session.id,
        item_type: String(body.itemType || "bundle_purchase"),
        item_id: String(body.itemId || ""),
        amount: finalAmount,
        currency: currency.toUpperCase(),
        coupon_code: couponCode || null,
        status: "created",
      });
    }

    return NextResponse.json({
      configured: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Stripe checkout failed." },
      { status: 500 }
    );
  }
}
