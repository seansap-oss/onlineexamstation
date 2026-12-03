"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, GraduationCap, KeyRound, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { getSupabaseBrowserClient, getSupabaseConfig } from "@/lib/supabase/client";
import { useExamStationStore } from "@/features/exam/store/useExamStationStore";

export default function LoginPage() {
  const router = useRouter();
  const { setActiveStudent } = useExamStationStore();
  const sbConfig = getSupabaseConfig();

  const [mode, setMode] = useState<"signin" | "signup" | "magic">("signin");
  const [role, setRole] = useState<"student" | "institute_owner">("institute_owner");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const sb = getSupabaseBrowserClient();
    if (!sb) {
      // Supabase Anon key not attached yet — fall back transparently to workspace session
      setActiveStudent(name || email.split("@")[0] || "Demo User", email || "demo@onlineexamstation.app");
      setMessage(
        "Supabase Anon Key is not set in env yet — signed into Local Workspace Mode. Redirecting..."
      );
      setLoading(false);
      setTimeout(() => {
        router.push(role === "institute_owner" ? "/admin" : "/portal");
      }, 900);
      return;
    }

    try {
      if (mode === "magic") {
        const { error: err } = await sb.auth.signInWithOtp({ email });
        if (err) throw err;
        setMessage(`Magic login link sent to ${email}. Check your inbox.`);
      } else if (mode === "signup") {
        const { error: err } = await sb.auth.signUp({
          email,
          password,
          options: { data: { full_name: name || email.split("@")[0], role } },
        });
        if (err) throw err;
        setMessage("Account created! Check your email for confirmation or sign in.");
      } else {
        const { data, error: err } = await sb.auth.signInWithPassword({ email, password });
        if (err) throw err;
        const fullName = (data.user?.user_metadata?.full_name as string) || email.split("@")[0];
        setActiveStudent(fullName, email);
        router.push(role === "institute_owner" ? "/admin" : "/portal");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-aurora-mesh flex flex-col">
      <BrandHeader />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full glass-card rounded-3xl p-7 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center mx-auto shadow-lg">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Sign In to OnlineExamStation</h1>
            <p className="text-xs text-slate-500">
              Supabase Project: <code className="font-mono text-indigo-700">gqaznsackftpqwyxukft</code> ·{" "}
              {sbConfig.configured ? (
                <span className="text-emerald-600 font-bold">Live Auth Connected</span>
              ) : (
                <span className="text-amber-600 font-bold">Local Workspace Fallback (Needs Anon Key)</span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRole("institute_owner")}
              className={`py-2 rounded-xl transition-all ${
                role === "institute_owner" ? "bg-indigo-600 text-white shadow" : "text-slate-600"
              }`}
            >
              Institute Owner / Teacher
            </button>
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`py-2 rounded-xl transition-all ${
                role === "student" ? "bg-cyan-600 text-white shadow" : "text-slate-600"
              }`}
            >
              Student / Candidate
            </button>
          </div>

          <div className="flex justify-center gap-2 text-xs font-bold">
            {(["signin", "signup", "magic"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3 py-1 rounded-xl ${
                  mode === m ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {m === "signin" ? "Password" : m === "signup" ? "Create Account" : "Magic Link"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Vikram / Aarav"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@institute.edu"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>
            </div>
            {mode !== "magic" && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    required={sbConfig.configured}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}
            {message && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-extrabold text-sm shadow-md hover:opacity-95 flex items-center justify-center gap-2"
            >
              <span>
                {loading
                  ? "Connecting..."
                  : mode === "magic"
                    ? "Send Magic Sign-In Link"
                    : mode === "signup"
                      ? "Create Account"
                      : "Sign In & Enter"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
            <Link href="/admin" className="hover:text-indigo-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Skip to Admin Demo
            </Link>
            <Link href="/portal" className="hover:text-indigo-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Student Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
