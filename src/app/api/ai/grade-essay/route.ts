import { NextResponse } from "next/server";
import {
  callGeminiNative,
  callOpenAiCompatibleChat,
  extractJsonFromText,
  PROVIDER_PRESETS,
  type AiProviderId,
} from "@/lib/ai/providers";

function gradeWithDeterministicRubric(params: {
  studentAnswer: string;
  rubric: string;
  maxScore: number;
}) {
  const ans = params.studentAnswer.trim();
  if (!ans) {
    return {
      score: 0,
      maxScore: params.maxScore,
      feedback: "No essay or short-answer response was submitted.",
      strengths: [],
      improvements: ["Provide a clear explanation covering the core concepts."],
      gradedBy: "rubric_fallback",
    };
  }

  const keywords = params.rubric
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  const uniqueKeywords = Array.from(new Set(keywords));
  const ansLower = ans.toLowerCase();
  const matched = uniqueKeywords.filter((kw) => ansLower.includes(kw));
  const missing = uniqueKeywords.filter((kw) => !ansLower.includes(kw)).slice(0, 4);

  const keywordRatio = uniqueKeywords.length > 0 ? matched.length / uniqueKeywords.length : 0.6;
  const wordCount = ans.split(/\s+/).filter(Boolean).length;
  const depthFactor = Math.min(1, wordCount / 30);

  const rawScore = params.maxScore * (keywordRatio * 0.65 + depthFactor * 0.35);
  const score = Math.min(params.maxScore, Math.max(0, Math.round(rawScore * 10) / 10));

  return {
    score,
    maxScore: params.maxScore,
    feedback: `Evaluated against rubric (${matched.length}/${uniqueKeywords.length || 1} key concepts matched, ${wordCount} words written).`,
    strengths: matched.length > 0 ? [`Covered key concepts: ${matched.slice(0, 4).join(", ")}`] : ["Attempted written explanation."],
    improvements: missing.length > 0 ? [`Address missing concepts: ${missing.join(", ")}`] : ["Add concrete examples or edge cases for full marks."],
    gradedBy: "rubric_fallback",
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body.prompt || "");
    const rubric = String(body.rubric || "");
    const studentAnswer = String(body.studentAnswer || "");
    const maxScore = Math.max(1, Number(body.maxScore || 10));
    const provider = (body.provider || "freellmapi") as Exclude<AiProviderId, "offline">;
    const model = String(body.model || PROVIDER_PRESETS[provider]?.defaultModels[0] || "auto:balanced");
    const baseUrl = String(body.baseUrl || PROVIDER_PRESETS[provider]?.defaultBaseUrl || "");

    const envKeys: Record<string, string | undefined> = {
      freellmapi: process.env.FREELLMAPI_API_KEY,
      gemini: process.env.GEMINI_API_KEY,
      grok: process.env.GROK_API_KEY,
    };
    const apiKey = String(body.apiKey || envKeys[provider] || "").trim();

    if (!studentAnswer.trim()) {
      return NextResponse.json(gradeWithDeterministicRubric({ studentAnswer, rubric, maxScore }));
    }

    if (!apiKey || provider === ("offline" as string)) {
      return NextResponse.json(gradeWithDeterministicRubric({ studentAnswer, rubric, maxScore }));
    }

    const systemPrompt =
      "You are an academic exam grader. Grade the student's essay/short answer strictly against the rubric. Output ONLY valid JSON.";
    const userPrompt = `Question: ${prompt}
Model Answer / Rubric: ${rubric}
Maximum Marks: ${maxScore}
Student Essay / Answer:
"""
${studentAnswer}
"""
Return JSON: {"score": number, "feedback": "2-sentence summary", "strengths": ["..."], "improvements": ["..."]}`;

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

    const parsed = extractJsonFromText(llmRes.text) as {
      score?: number;
      feedback?: string;
      strengths?: string[];
      improvements?: string[];
    };

    const score = Math.min(maxScore, Math.max(0, Math.round(Number(parsed.score ?? 0) * 10) / 10));

    return NextResponse.json({
      score,
      maxScore,
      feedback: String(parsed.feedback || "Graded by AI rubric."),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
      gradedBy: provider,
    });
  } catch {
    return NextResponse.json({
      score: 0,
      maxScore: 10,
      feedback: "Could not reach LLM; please use rubric grading.",
      strengths: [],
      improvements: [],
      gradedBy: "rubric_fallback",
    });
  }
}
