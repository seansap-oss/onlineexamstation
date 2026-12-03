import React from "react";
import { CbtExamRunner } from "@/features/exam/components/CbtExamRunner";

export default function ExamPage({ params }: { params: { id: string } }) {
  return <CbtExamRunner examId={params.id} />;
}
