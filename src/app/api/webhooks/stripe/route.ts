import Stripe from "stripe";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_SECRET_KEY || "";
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
  if (!secret || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook secrets not configured." }, { status: 400 });
  }

  const sig = req.headers.get("stripe-signature") || "";
  const rawBody = await req.text();
  const stripe = new Stripe(secret);

  try {
    const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const adminSb = getSupabaseAdminClient();
      if (adminSb) {
        await adminSb
          .from("payment_orders")
          .update({ status: "paid" })
          .eq("gateway_order_id", session.id);
      }
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook signature verification failed." },
      { status: 400 }
    );
  }
}
