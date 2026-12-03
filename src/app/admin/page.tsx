import React, { Suspense } from "react";
import { AdminDashboard } from "@/features/exam/components/AdminDashboard";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-aurora-mesh flex items-center justify-center text-sm font-bold text-indigo-700">Loading Institute Admin Studio...</div>}>
      <AdminDashboard />
    </Suspense>
  );
}
