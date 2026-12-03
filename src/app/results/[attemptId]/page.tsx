import React from "react";
import { ResultAnalyticsView } from "@/features/exam/components/ResultAnalyticsView";

export default function ResultsPage({ params }: { params: { attemptId: string } }) {
  return <ResultAnalyticsView attemptId={params.attemptId} />;
}
