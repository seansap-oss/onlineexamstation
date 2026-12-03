import React, { Suspense } from "react";
import { StudentPortal } from "@/features/exam/components/StudentPortal";

export default function PortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-aurora-mesh flex items-center justify-center text-sm font-bold text-indigo-700">Loading Student Portal...</div>}>
      <StudentPortal />
    </Suspense>
  );
}
