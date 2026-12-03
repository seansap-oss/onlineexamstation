"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

const ACCENT_CLASSES: Record<string, string> = {
  "indigo-cyan": "bg-indigo-700 text-white",
  "violet-rose": "bg-violet-700 text-white",
  "emerald-teal": "bg-emerald-700 text-white",
  "amber-orange": "bg-amber-600 text-white",
};

function HumanBrandMark({ initials, whiteLabelMode }: { initials: string; whiteLabelMode: boolean }) {
  if (whiteLabelMode) {
    return (
      <div className="w-9 h-9 rounded-lg bg-slate-900 text-white font-bold text-xs tracking-wider flex items-center justify-center">
        {initials}
      </div>
    );
  }
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="OnlineExamStation mark"
    >
      <rect width="36" height="36" rx="9" fill="#0F172A" />
      <rect x="8" y="8" width="20" height="20" rx="4" stroke="#E2E8F0" strokeWidth="1.75" />
      <path d="M13 14.5H23" stroke="#94A3B8" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M13 18.5H19" stroke="#94A3B8" strokeWidth="1.75" strokeLinecap="round" />
      <path
        d="M14.5 22.5L17 24.5L22.5 19"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandHeader({ whiteLabelMode = false }: { whiteLabelMode?: boolean }) {
  const pathname = usePathname();
  const branding = useExamStationStore((s) => s.branding);
  const activeStyle = ACCENT_CLASSES[branding.themePreset] || ACCENT_CLASSES["indigo-cyan"];

  const title = whiteLabelMode ? branding.instituteName : "OnlineExamStation";
  const sub = whiteLabelMode ? branding.customDomain : "Online Testing & Grading";

  const navItems = [
    { href: "/", label: "Overview" },
    { href: "/admin", label: "Institute Admin" },
    { href: "/portal", label: "Student Portal" },
    { href: "/exam/exam-jee-14", label: "Demo Exam" },
    { href: "/login", label: "Sign In" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <HumanBrandMark initials={branding.logoInitials} whiteLabelMode={whiteLabelMode} />
          <div>
            <div className="font-bold text-slate-900 tracking-tight text-sm sm:text-base leading-none">
              {title}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1 hidden sm:block">{sub}</div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active ? activeStyle : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
