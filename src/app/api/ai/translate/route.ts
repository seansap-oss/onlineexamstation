import { NextResponse } from "next/server";
import {
  callGeminiNative,
  callOpenAiCompatibleChat,
  extractJsonFromText,
  PROVIDER_PRESETS,
  type AiProviderId,
} from "@/lib/ai/providers";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const provider = (body.provider || "freellmapi") as Exclude<AiProviderId, "offline">;
    const model = String(body.model || PROVIDER_PRESETS[provider]?.defaultModels[0] || "auto:balanced");
    const baseUrl = String(body.baseUrl || PROVIDER_PRESETS[provider]?.defaultBaseUrl || "");
    const targetLanguage = String(body.targetLanguage || "Hindi");
    const items = Array.isArray(body.questions) ? body.questions : [];

    const envKeys: Record<string, string | undefined> = {
      freellmapi: process.env.FREELLMAPI_API_KEY,
      gemini: process.env.GEMINI_API_KEY,
      grok: process.env.GROK_API_KEY,
    };
    const apiKey = String(body.apiKey || envKeys[provider] || "").trim();

    if ((provider === "freellmapi" || provider === "gemini" || provider === "grok") && !apiKey) {
      return NextResponse.json(
        { error: `Missing API key for ${PROVIDER_PRESETS[provider].label}.` },
        { status: 400 }
      );
    }

    const systemPrompt =
      "You are an expert bilingual exam translator. Output ONLY valid JSON array matching the input order.";
    const userPrompt = `Translate each exam question below into natural academic ${targetLanguage}. Preserve mathematical symbols, numbers, SI units, and code identifiers untouched.
Return a JSON array of objects: [{"id":"...", "prompt":"...", "options":["..."], "explanation":"..."}]
Input:
${JSON.stringify(
  items.map((q: { id: string; prompt: string; options?: string[]; explanation?: string }) => ({
    id: q.id,
    prompt: q.prompt,
    options: q.options || [],
    explanation: q.explanation || "",
  }))
)}`;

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
    return NextResponse.json({
      translations: Array.isArray(parsed) ? parsed : [],
      tokensUsed: llmRes.tokensUsed,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Translation failed." },
      { status: 500 }
    );
  }
}
