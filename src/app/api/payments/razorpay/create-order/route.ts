import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

const COUPONS: Record<string, number> = {
  SCHOLAR50: 50,
  WELCOME20: 20,
  INSTITUTE30: 30,
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const amountInr = Math.max(1, Number(body.amountInr || 499));
    const couponCode = String(body.couponCode || "").trim().toUpperCase();
    const discountPct = COUPONS[couponCode] || 0;
    const finalInr = Math.max(1, Math.round(amountInr * (1 - discountPct / 100)));

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Razorpay keys (NEXT_PUBLIC_RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server yet.",
        },
        { status: 400 }
      );
    }

    const authHeader = "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: finalInr * 100, // paise
        currency: "INR",
        receipt: `oes_${Date.now()}`,
        notes: {
          itemId: String(body.itemId || ""),
          itemType: String(body.itemType || "bundle_purchase"),
          buyerEmail: String(body.buyerEmail || ""),
          couponCode,
        },
      }),
    });

    if (!rzpRes.ok) {
      const txt = await rzpRes.text();
      return NextResponse.json({ error: `Razorpay API error: ${txt}` }, { status: 502 });
    }

    const order = await rzpRes.json();

    const adminSb = getSupabaseAdminClient();
    if (adminSb) {
      await adminSb.from("payment_orders").insert({
        buyer_email: String(body.buyerEmail || "guest@onlineexamstation.app"),
        gateway: "razorpay",
        gateway_order_id: order.id,
        item_type: String(body.itemType || "bundle_purchase"),
        item_id: String(body.itemId || ""),
        amount: finalInr,
        currency: "INR",
        coupon_code: couponCode || null,
        status: "created",
      });
    }

    return NextResponse.json({
      configured: true,
      keyId,
      orderId: order.id,
      amountPaise: order.amount,
      finalInr,
      currency: "INR",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Razorpay order creation failed." },
      { status: 500 }
    );
  }
}
