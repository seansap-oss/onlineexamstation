"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LayoutDashboard, LogIn, PlayCircle, Sparkles, UserCheck } from "lucide-react";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

const THEME_GRADIENTS: Record<string, string> = {
  "indigo-cyan": "from-indigo-600 via-violet-600 to-cyan-500",
  "violet-rose": "from-violet-600 via-fuchsia-600 to-rose-500",
  "emerald-teal": "from-emerald-600 via-teal-500 to-cyan-500",
  "amber-orange": "from-amber-500 via-orange-500 to-rose-500",
};

export function BrandHeader({ whiteLabelMode = false }: { whiteLabelMode?: boolean }) {
  const pathname = usePathname();
  const branding = useExamStationStore((s) => s.branding);
  const grad = THEME_GRADIENTS[branding.themePreset] || THEME_GRADIENTS["indigo-cyan"];

  const title = whiteLabelMode ? branding.instituteName : "OnlineExamStation";
  const sub = whiteLabelMode ? branding.customDomain : "Next-Gen AI Exam & Coaching Cloud";
  const initials = whiteLabelMode ? branding.logoInitials : "OE";

  const navItems = [
    { href: "/", label: "Overview", icon: Sparkles },
    { href: "/admin", label: "Institute Admin", icon: LayoutDashboard },
    { href: "/portal", label: "Student Portal", icon: UserCheck },
    { href: "/exam/exam-jee-14", label: "Live CBT Demo", icon: PlayCircle },
    { href: "/login", label: "Sign In", icon: LogIn },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${grad} text-white font-extrabold text-sm flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform`}
          >
            {whiteLabelMode ? initials : <GraduationCap className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-extrabold text-slate-900 tracking-tight text-sm sm:text-base flex items-center gap-2">
              {title}
              <span className="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/15 to-cyan-500/15 text-indigo-700 border border-indigo-200">
                v2.0 Pro
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium hidden sm:block">{sub}</div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? `bg-gradient-to-r ${grad} text-white shadow-sm`
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
