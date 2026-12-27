"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const params = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isSignup = mode === "signup";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const supabase = createClient();
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;
        if (data.session) {
          fetch("/api/session/start", { method: "POST" }).catch(() => {});
          window.location.href = "/dashboard";
          return;
        } else {
          setSuccess("Account created. Check your email to confirm your address, then log in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        fetch("/api/session/start", { method: "POST" }).catch(() => {});
        const next = params.get("next");
        const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
        window.location.href = target;
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    setError("");
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) throw authError;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in is not available.");
      setBusy(false);
    }
  }

  const googleEnabled = process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true";
  return (
    <div className="w-full max-w-[430px]">
      <div className="mb-7 flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111820] text-white">
          <Sparkles size={19} />
        </span>
        <span className="font-display text-[19px] font-extrabold tracking-[-.04em]">
          LeadClose<span className="text-emerald-600">-AI</span>
        </span>
      </div>
      <div className="mb-7">
        <span className="eyebrow">{isSignup ? "START YOUR WORKSPACE" : "WELCOME BACK"}</span>
        <h1 className="font-display mt-4 text-[34px] font-extrabold leading-[1.08] tracking-[-.055em] text-[#111820]">
          {isSignup ? "Build better conversations." : "Good to see you again."}
        </h1>
        <p className="mt-3 text-[14px] leading-6 text-[#727b85]">
          {isSignup
            ? "Create your account and set up your first AI sales assistant."
            : "Sign in to pick up where your business left off."}
        </p>
      </div>
      {googleEnabled && (
        <>
          <button type="button" onClick={googleSignIn} disabled={busy} className="btn-secondary w-full !py-3">
            <span className="font-extrabold">G</span> Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-[11px] font-semibold text-[#a0a6ad]">
            <span className="h-px flex-1 bg-[#e9ebe7]" />
            OR CONTINUE WITH EMAIL
            <span className="h-px flex-1 bg-[#e9ebe7]" />
          </div>
        </>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignup && (
          <div>
            <label className="label" htmlFor="full-name">Your name</label>
            <input
              id="full-name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
              placeholder="e.g. Alex Morgan"
              required
              minLength={2}
              maxLength={80}
            />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98a0a8]" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field !pl-10"
              placeholder="you@company.com"
              required
            />
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="label !mb-0" htmlFor="password">Password</label>
            {!isSignup && (
              <Link href="/forgot-password" className="text-[11px] font-bold text-emerald-700">
                Forgot password?
              </Link>
            )}
          </div>
          <div className="relative">
            <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98a0a8]" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field !pl-10 !pr-11"
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#87909a]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[12px] text-red-700">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12px] leading-5 text-emerald-800">
            {success}
          </p>
        )}
        <button disabled={busy} className="btn-primary w-full !py-3.5">
          {busy ? <LoaderCircle size={17} className="animate-spin" /> : null}
          {isSignup ? "Create account" : "Log in to workspace"}
          <ArrowRight size={16} />
        </button>
      </form>
      <p className="mt-6 text-center text-[13px] text-[#747c86]">
        {isSignup ? "Already have an account?" : "New to LeadClose-AI?"}{" "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-extrabold text-[#151a20] hover:text-emerald-700">
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
      <p className="mt-7 text-center text-[10px] leading-5 text-[#a0a6ad]">
        By continuing, you agree to use LeadClose-AI responsibly. Keep your password private.
      </p>
    </div>
  );
}
