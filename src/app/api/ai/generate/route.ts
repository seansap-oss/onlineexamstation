import { NextResponse } from "next/server";
import {
  buildQuestionGenPrompt,
  callGeminiNative,
  callOpenAiCompatibleChat,
  extractJsonFromText,
  normalizeGeneratedQuestions,
  PROVIDER_PRESETS,
  type AiProviderId,
} from "@/lib/ai/providers";
import { getSupabaseAdminClient } from "@/lib/supabase/client";
import type { DifficultyLevel } from "@/features/exam/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const provider = (body.provider || "freellmapi") as Exclude<AiProviderId, "offline">;
    const model = String(body.model || PROVIDER_PRESETS[provider]?.defaultModels[0] || "auto:balanced");
    const baseUrl = String(body.baseUrl || PROVIDER_PRESETS[provider]?.defaultBaseUrl || "");
    const topicOrNotes = String(body.topicOrNotes || "").trim();
    const subject = String(body.subject || "General").trim();
    const difficulty = (body.difficulty || "Medium") as DifficultyLevel;
    const count = Math.min(15, Math.max(1, Number(body.count || 4)));
    const languageName = String(body.languageName || "English");
    const instituteId = body.instituteId ? String(body.instituteId) : null;

    if (!topicOrNotes) {
      return NextResponse.json({ error: "Please enter notes or a topic." }, { status: 400 });
    }

    // Check server-side credit balance when Supabase Admin is wired + instituteId provided
    const adminSb = getSupabaseAdminClient();
    const creditCost = count * 5;
    if (adminSb && instituteId && provider !== "ollama" && provider !== "lmstudio") {
      const { data: inst } = await adminSb
        .from("institutes")
        .select("ai_monthly_credits, ai_credits_used")
        .eq("id", instituteId)
        .single();
      if (inst && inst.ai_credits_used + creditCost > inst.ai_monthly_credits) {
        return NextResponse.json(
          {
            error: "Monthly AI credits exhausted. Please contact Admin to top up credits or switch to Local Ollama/LM Studio.",
            code: "CREDITS_EXHAUSTED",
          },
          { status: 402 }
        );
      }
    }

    // Pick API key: explicit request key (admin tester) or server environment secret
    const envKeys: Record<string, string | undefined> = {
      freellmapi: process.env.FREELLMAPI_API_KEY,
      gemini: process.env.GEMINI_API_KEY,
      grok: process.env.GROK_API_KEY,
    };
    const apiKey = String(body.apiKey || envKeys[provider] || "").trim();

    if ((provider === "freellmapi" || provider === "gemini" || provider === "grok") && !apiKey) {
      return NextResponse.json(
        {
          error: `No API key configured for ${PROVIDER_PRESETS[provider].label}. Add it in Integrations & AI Keys or server env vars.`,
          code: "MISSING_KEY",
        },
        { status: 400 }
      );
    }

    const { systemPrompt, userPrompt } = buildQuestionGenPrompt({
      topicOrNotes,
      subject,
      difficulty,
      count,
      languageName,
    });

    const llmRes =
      provider === "gemini"
        ? await callGeminiNative({ apiKey, model, systemPrompt, userPrompt })
        : await callOpenAiCompatibleChat({
            baseUrl: provider === "freellmapi" ? process.env.FREELLMAPI_BASE_URL || baseUrl : baseUrl,
            apiKey,
            model,
            systemPrompt,
            userPrompt,
          });

    const parsed = extractJsonFromText(llmRes.text);
    const questions = normalizeGeneratedQuestions(parsed, {
      subject,
      difficulty,
      marks: 4,
      negativeMarks: 1,
      language: languageName,
    });

    // Deduct monthly AI credits in Supabase if configured
    if (adminSb && instituteId && provider !== "ollama" && provider !== "lmstudio") {
      const { data: inst } = await adminSb
        .from("institutes")
        .select("ai_credits_used")
        .eq("id", instituteId)
        .single();
      if (inst) {
        await adminSb
          .from("institutes")
          .update({ ai_credits_used: Number(inst.ai_credits_used || 0) + creditCost })
          .eq("id", instituteId);
      }
      await adminSb.from("ai_credit_ledger").insert({
        institute_id: instituteId,
        provider,
        model,
        action: "generate_questions",
        credits_charged: creditCost,
        tokens_estimated: llmRes.tokensUsed || count * 220,
      });
    }

    return NextResponse.json({
      questions,
      provider,
      model,
      tokensUsed: llmRes.tokensUsed || count * 220,
      creditsCharged: provider === "ollama" || provider === "lmstudio" ? 0 : creditCost,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate questions." },
      { status: 500 }
    );
  }
}
