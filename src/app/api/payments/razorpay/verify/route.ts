import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderId = String(body.razorpay_order_id || "");
    const paymentId = String(body.razorpay_payment_id || "");
    const signature = String(body.razorpay_signature || "");
    const secret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!secret) {
      return NextResponse.json({ verified: false, error: "RAZORPAY_KEY_SECRET not set." }, { status: 400 });
    }

    const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
    if (expected !== signature) {
      return NextResponse.json({ verified: false, error: "Invalid payment signature." }, { status: 400 });
    }

    const adminSb = getSupabaseAdminClient();
    if (adminSb) {
      await adminSb
        .from("payment_orders")
        .update({ status: "paid" })
        .eq("gateway_order_id", orderId);
    }

    return NextResponse.json({ verified: true, paymentId });
  } catch (err) {
    return NextResponse.json(
      { verified: false, error: err instanceof Error ? err.message : "Verification error." },
      { status: 500 }
    );
  }
}
