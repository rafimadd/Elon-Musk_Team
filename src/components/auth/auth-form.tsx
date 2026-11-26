"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, ArrowRight, EyeIcon, EyeOffIcon, LoaderIcon, LockIcon, MailIcon, UserIcon } from "@/components/icons";

type Mode = "login" | "register";

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register" ? { name, email, password } : { email, password }
        ),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(role: "admin" | "user") {
    setEmail(role === "admin" ? "admin@rakitin.id" : "user@rakitin.id");
    setPassword(role === "admin" ? "admin123" : "user123");
    setError("");
  }

  const isLogin = mode === "login";

  return (
    <div className="relative w-full max-w-md">
      <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-lime/[0.04] blur-3xl" />
      <div className="card relative overflow-hidden p-6 sm:p-7">
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
        <div className="mb-7">
        <p className="eyebrow">{isLogin ? "Welcome back" : "Create a new account"}</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {isLogin ? (
            <>
              Sign in to <span className="text-gradient">Rakitin</span>
            </>
          ) : (
            <>
              Start <span className="text-gradient">building</span>
            </>
          )}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/45">
          {isLogin
            ? "Continue your saved builds and save new ones to your account."
            : "Free. Save builds, compare components, and track market prices."}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {!isLogin && (
          <div>
            <label htmlFor="name" className="label">
              Name
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="input !pl-10"
                placeholder="Your name"
                autoComplete="name"
                required
                minLength={2}
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input !pl-10"
              placeholder="name@email.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input !pl-10 !pr-11"
              placeholder={isLogin ? "Your password" : "At least 6 characters"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-white/30 transition hover:text-white/70"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-3.5 py-3 text-xs leading-relaxed text-red-200/90">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full shadow-[0_14px_40px_-16px_rgba(201,247,91,0.8)]"
        >
          {loading ? <LoaderIcon className="h-4 w-4" /> : null}
          {loading ? "Processing…" : isLogin ? "Sign in" : "Create account"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      {isLogin && (
        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <p className="text-[0.65rem] font-medium uppercase tracking-wider text-white/35">
            Demo accounts
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button onClick={() => fillDemo("user")} className="btn btn-dark btn-sm">
              Fill user account
            </button>
            <button onClick={() => fillDemo("admin")} className="btn btn-dark btn-sm">
              Fill admin account
            </button>
          </div>
          <p className="mt-2.5 font-mono text-[0.58rem] leading-relaxed text-white/25">
            user@rakitin.id / user123 · admin@rakitin.id / admin123
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-white/40">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-medium text-lime transition hover:text-lime/80"
        >
          {isLogin ? "Sign up now" : "Sign in here"}
        </Link>
      </p>

      <div
        className={cn(
          "mt-6 flex items-center justify-center gap-2 text-[0.65rem] text-white/25",
          !isLogin && "mt-8"
        )}
      >
        <span className="h-px w-8 bg-white/10" />
        By signing in, your builds are stored safely on this device.
        <span className="h-px w-8 bg-white/10" />
        </div>
      </div>
    </div>
  );
}
