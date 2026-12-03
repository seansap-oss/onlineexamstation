import type { DifficultyLevel, Question } from "@/features/exam/types";

export type AiProviderId = "freellmapi" | "gemini" | "grok" | "ollama" | "lmstudio" | "offline";

export interface AiProviderConfig {
  provider: AiProviderId;
  model: string;
  baseUrl?: string;
  apiKey?: string;
}

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "ne", label: "Nepali", native: "नेपाली" },
  { code: "ur", label: "Urdu", native: "اردو" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "th", label: "Thai", native: "ไทย" },
  { code: "ja", label: "Japanese", native: "日本語" },
  { code: "id", label: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ar", label: "Arabic", native: "العربية" },
  { code: "ru", label: "Russian", native: "Русский" },
  { code: "es", label: "Spanish", native: "Español" },
] as const;

export const PROVIDER_PRESETS: Record<
  Exclude<AiProviderId, "offline">,
  { label: string; defaultBaseUrl: string; defaultModels: string[]; badge: string }
> = {
  freellmapi: {
    label: "FreeLLMAPI Unified Router",
    defaultBaseUrl: "https://api.freellmapi.com/v1",
    defaultModels: ["auto:balanced", "gemini-2.5-flash", "gemma-4-31b-it", "gemma-4-26b-it", "gemini-3-flash-preview"],
    badge: "96M+ Pool · OpenAI Compatible",
  },
  gemini: {
    label: "Google Gemini API",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    defaultModels: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
    badge: "Direct Google AI",
  },
  grok: {
    label: "xAI Grok API",
    defaultBaseUrl: "https://api.x.ai/v1",
    defaultModels: ["grok-3-mini", "grok-3", "grok-2-latest"],
    badge: "xAI Cloud",
  },
  ollama: {
    label: "Local Ollama (Your PC GPU)",
    defaultBaseUrl: "http://localhost:11434/v1",
    defaultModels: ["qwen2.5:14b", "llama3.1:8b", "gemma2:9b", "mistral"],
    badge: "$0 Unlimited Local",
  },
  lmstudio: {
    label: "Local LM Studio (Your PC GPU)",
    defaultBaseUrl: "http://localhost:1234/v1",
    defaultModels: ["local-model", "qwen2.5-14b-instruct", "llama-3.1-8b-instruct"],
    badge: "$0 Unlimited Local",
  },
};

export function extractJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const arrStart = candidate.indexOf("[");
    const arrEnd = candidate.lastIndexOf("]");
    if (arrStart !== -1 && arrEnd > arrStart) {
      return JSON.parse(candidate.slice(arrStart, arrEnd + 1));
    }
    const objStart = candidate.indexOf("{");
    const objEnd = candidate.lastIndexOf("}");
    if (objStart !== -1 && objEnd > objStart) {
      return JSON.parse(candidate.slice(objStart, objEnd + 1));
    }
    throw new Error("LLM did not return valid JSON.");
  }
}

export async function callOpenAiCompatibleChat(params: {
  baseUrl: string;
  apiKey?: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<{ text: string; tokensUsed: number }> {
  const cleanBase = params.baseUrl.replace(/\/+$/, "");
  const endpoint = cleanBase.endsWith("/chat/completions")
    ? cleanBase
    : `${cleanBase}/chat/completions`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (params.apiKey?.trim()) {
    headers["Authorization"] = `Bearer ${params.apiKey.trim()}`;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: params.model,
      temperature: 0.4,
      messages: [
        { role: "system", content: params.systemPrompt },
        { role: "user", content: params.userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Provider HTTP ${res.status}: ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "";
  const tokensUsed = Number(data?.usage?.total_tokens || 0);
  if (!text) throw new Error("Provider returned an empty response.");
  return { text, tokensUsed };
}

export async function callGeminiNative(params: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<{ text: string; tokensUsed: number }> {
  const modelId = params.model || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelId
  )}:generateContent?key=${encodeURIComponent(params.apiKey.trim())}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: params.systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const tokensUsed = Number(data?.usageMetadata?.totalTokenCount || 0);
  if (!text) throw new Error("Gemini returned an empty response.");
  return { text, tokensUsed };
}

export function buildQuestionGenPrompt(params: {
  topicOrNotes: string;
  subject: string;
  difficulty: DifficultyLevel;
  count: number;
  languageName: string;
}) {
  return {
    systemPrompt:
      "You are an expert competitive exam author. Output ONLY a valid JSON array of exam question objects with no extra prose.",
    userPrompt: `Create exactly ${params.count} ${params.difficulty}-difficulty MCQ questions in ${params.languageName} for subject "${params.subject}" based on the notes/topic below.
Each object MUST follow this exact JSON schema:
{
  "subject": "${params.subject}",
  "topic": "short 2-4 word topic",
  "prompt": "clear exam question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctIndex": 0,
  "explanation": "concise step-by-step solution"
}
Notes / Topic:
"""
${params.topicOrNotes}
"""`,
  };
}

export function normalizeGeneratedQuestions(
  rawParsed: unknown,
  meta: { subject: string; difficulty: DifficultyLevel; marks: number; negativeMarks: number; language?: string }
): Question[] {
  const arr = Array.isArray(rawParsed)
    ? rawParsed
    : (rawParsed as { questions?: unknown[] })?.questions || [];
  const now = Date.now();
  return arr.slice(0, 25).map((item, idx) => {
    const q = item as {
      subject?: string;
      topic?: string;
      prompt?: string;
      options?: string[];
      correctIndex?: number | string;
      explanation?: string;
    };
    const opts = Array.isArray(q.options) && q.options.length >= 2 ? q.options.slice(0, 4).map(String) : ["A", "B", "C", "D"];
    const cIdx = Math.min(opts.length - 1, Math.max(0, Number(q.correctIndex ?? 0) || 0));
    return {
      id: `q-llm-${now}-${idx}`,
      subject: q.subject || meta.subject || "General",
      topic: q.topic || "AI Generated",
      type: "mcq",
      difficulty: meta.difficulty,
      prompt: String(q.prompt || `Question ${idx + 1}`),
      options: opts,
      correctAnswer: String(cIdx),
      marks: meta.marks,
      negativeMarks: meta.negativeMarks,
      explanation: String(q.explanation || "Verified by AI solution builder."),
      createdBy: "ai",
    };
  });
}
