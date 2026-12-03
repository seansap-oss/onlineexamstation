"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

function HumanBrandMark({ initials, whiteLabelMode }: { initials: string; whiteLabelMode: boolean }) {
  if (whiteLabelMode) {
    return (
      <div className="w-8 h-8 rounded-md bg-[#0E172E] text-white font-bold text-xs tracking-wider flex items-center justify-center">
        {initials}
      </div>
    );
  }
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="OnlineExamStation mark"
    >
      <rect width="36" height="36" rx="8" fill="#0E172A" />
      <rect x="8.5" y="8.5" width="19" height="19" rx="3.5" stroke="#E2E8F0" strokeWidth="1.75" />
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

  const title = whiteLabelMode ? branding.instituteName : "examstation";

  const divisions = [
    { href: "/admin?tab=ai", prefix: "E", label: "author" },
    { href: "/exam/exam-jee-14", prefix: "E", label: "proctor" },
    { href: "/results/att-demo-2", prefix: "E", label: "grade" },
  ];

  const rightNav = [
    { href: "/#pricing", label: "Pricing" },
    { href: "/admin", label: "Admin Studio" },
    { href: "/portal", label: "Student Portal" },
    { href: "/login", label: "Sign In" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <HumanBrandMark initials={branding.logoInitials} whiteLabelMode={whiteLabelMode} />
            <div className="leading-none">
              <div className="font-extrabold text-slate-900 tracking-tight text-base">{title}</div>
              <div className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
                {whiteLabelMode ? branding.customDomain : "assessments"}
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-slate-700">
            {divisions.map((d) => (
              <Link key={d.label} href={d.href} className="hover:text-slate-950 transition-colors flex items-center">
                <span className="font-extrabold text-[#0E172E] mr-0.5">{d.prefix}</span>
                <span className="text-emerald-500 font-extrabold -ml-0.5 mr-0.5">·</span>
                <span>{d.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-5">
          <nav className="flex items-center gap-1 sm:gap-4">
            {rightNav.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    active ? "text-indigo-700 bg-indigo-50" : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/exam/exam-jee-14"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-md bg-[#0E172E] hover:bg-indigo-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Live Demo
          </Link>
        </div>
      </div>
    </header>
  );
}
