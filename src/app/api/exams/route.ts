import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

export async function GET() {
  const adminSb = getSupabaseAdminClient();
  if (!adminSb) {
    return NextResponse.json({ persisted: false, exams: [], questions: [] });
  }

  const [{ data: exams, error: exErr }, { data: questions, error: qErr }] = await Promise.all([
    adminSb.from("exams").select("*").order("created_at", { ascending: false }).limit(50),
    adminSb
      .from("questions")
      .select("id, subject, topic, q_type, difficulty, prompt, options, translations, marks, negative_marks, created_by")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  if (exErr || qErr) {
    return NextResponse.json({
      persisted: false,
      error: exErr?.message || qErr?.message,
      exams: [],
      questions: [],
    });
  }

  return NextResponse.json({
    persisted: true,
    exams: exams || [],
    questions: questions || [],
  });
}

export async function POST(req: Request) {
  try {
    const adminSb = getSupabaseAdminClient();
    if (!adminSb) {
      return NextResponse.json({ persisted: false, reason: "SUPABASE_SERVICE_ROLE_KEY not configured" });
    }

    const body = await req.json();
    const exam = body.exam;
    const questions = Array.isArray(body.questions) ? body.questions : [];

    if (questions.length > 0) {
      const qRows = questions.map((q: Record<string, unknown>) => ({
        id: String(q.id),
        subject: String(q.subject || "General"),
        topic: String(q.topic || "General"),
        q_type: String(q.type || "mcq"),
        difficulty: String(q.difficulty || "Medium"),
        prompt: String(q.prompt || ""),
        options: q.options || null,
        translations: q.translations || {},
        correct_answer: String(q.correctAnswer || "0"),
        marks: Number(q.marks || 4),
        negative_marks: Number(q.negativeMarks || 1),
        explanation: String(q.explanation || ""),
        created_by: String(q.createdBy || "manual"),
      }));
      await adminSb.from("questions").upsert(qRows, { onConflict: "id" });
    }

    if (exam) {
      const { error } = await adminSb.from("exams").upsert(
        {
          id: String(exam.id),
          title: String(exam.title),
          subtitle: String(exam.subtitle || ""),
          category: String(exam.category || "Custom"),
          duration_minutes: Number(exam.durationMinutes || 30),
          passing_percent: Number(exam.passingPercent || 50),
          proctoring_mode: String(exam.proctoringMode || "Standard"),
          allow_language_switch: Boolean(exam.allowLanguageSwitch),
          shuffle_questions: Boolean(exam.shuffleQuestions),
          published: Boolean(exam.published),
          is_free: Boolean(exam.isFree),
          price_inr: Number(exam.priceInr || 0),
          price_usd: Number(exam.priceUsd || 0),
          banner_gradient: String(exam.bannerGradient || ""),
          question_ids: exam.questionIds || [],
        },
        { onConflict: "id" }
      );
      if (error) {
        return NextResponse.json({ persisted: false, error: error.message }, { status: 400 });
      }
    }

    return NextResponse.json({ persisted: true });
  } catch (err) {
    return NextResponse.json(
      { persisted: false, error: err instanceof Error ? err.message : "Failed to save exam." },
      { status: 500 }
    );
  }
}
