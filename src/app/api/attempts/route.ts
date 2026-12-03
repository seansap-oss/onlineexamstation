import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

export async function GET() {
  const adminSb = getSupabaseAdminClient();
  if (!adminSb) {
    return NextResponse.json({ persisted: false, attempts: [] });
  }
  const { data, error } = await adminSb
    .from("exam_attempts")
    .select("*")
    .order("submitted_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ persisted: false, error: error.message, attempts: [] });
  }
  return NextResponse.json({ persisted: true, attempts: data || [] });
}

export async function POST(req: Request) {
  try {
    const adminSb = getSupabaseAdminClient();
    if (!adminSb) {
      return NextResponse.json({ persisted: false });
    }

    const attempt = await req.json();
    const { error } = await adminSb.from("exam_attempts").upsert(
      {
        id: String(attempt.id),
        exam_id: String(attempt.examId),
        student_name: String(attempt.studentName || "Candidate"),
        student_email: String(attempt.studentEmail || ""),
        answers: attempt.answers || {},
        score_obtained: Number(attempt.scoreObtained || 0),
        max_score: Number(attempt.maxScore || 0),
        percentage: Number(attempt.percentage || 0),
        accuracy: Number(attempt.accuracy || 0),
        integrity_score: Number(attempt.integrityScore || 100),
        violations: attempt.violations || [],
        snapshot_urls: attempt.snapshots || [],
        passed: Boolean(attempt.passed),
        duration_used_seconds: Number(attempt.durationUsedSeconds || 0),
      },
      { onConflict: "id" }
    );

    if (error) {
      return NextResponse.json({ persisted: false, error: error.message });
    }
    return NextResponse.json({ persisted: true });
  } catch (err) {
    return NextResponse.json(
      { persisted: false, error: err instanceof Error ? err.message : "Failed to persist attempt." },
      { status: 500 }
    );
  }
}
