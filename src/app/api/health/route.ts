import { NextResponse } from "next/server";
import { DEFAULT_SUPABASE_URL } from "@/lib/supabase/client";

export async function GET() {
  return NextResponse.json({
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL,
      anonKeyConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      serviceKeyConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    },
    ai: {
      freellmapiServerKey: Boolean(process.env.FREELLMAPI_API_KEY),
      geminiServerKey: Boolean(process.env.GEMINI_API_KEY),
      grokServerKey: Boolean(process.env.GROK_API_KEY),
    },
    payments: {
      razorpayConfigured: Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    },
  });
}
