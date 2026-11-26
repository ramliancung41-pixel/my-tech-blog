"use client";

import { useActionState, useState } from "react";
import { login, type FormResult } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormResult, FormData>(login, {});
  const [show, setShow] = useState(false);

  return (
    <section className="relative isolate flex min-h-[70vh] items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-[#07080f] px-4 py-16">
      <div className="glass-orb -left-20 top-6 h-64 w-64 bg-violet-500/70" aria-hidden="true" />
      <div className="glass-orb -right-16 bottom-4 h-72 w-72 bg-cyan-400/60" style={{ animationDelay: "-4s" }} aria-hidden="true" />
      <div className="glass-orb left-1/2 top-1/2 h-40 w-40 bg-amber-400/40" style={{ animationDelay: "-7s" }} aria-hidden="true" />

      <form
        action={action}
        className="relative w-full max-w-sm overflow-hidden rounded-[1.75rem] border border-white/25 bg-white/10 p-7 shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:p-8"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_0%,rgba(255,255,255,0.25),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-black/30">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-cyan-100" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" strokeLinecap="round" />
              <circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-100">Private · Owner only</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-200">
            Sign in to write posts and see how many people read them. This page is hidden from search engines and visitors.
          </p>

          <label className="mt-7 block text-sm font-medium text-white">
            Password
            <span className="mt-2 flex gap-2">
              <input
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                autoFocus
                className="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-200/70 focus:ring-2 focus:ring-cyan-200/30"
              />
              <button
                type="button"
                aria-pressed={show}
                onClick={() => setShow((value) => !value)}
                className="shrink-0 rounded-xl border border-white/20 px-3 text-xs font-medium text-white transition hover:bg-white/10"
              >
                {show ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          {state.error ? (
            <p className="mt-4 rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-sm text-amber-100" role="alert">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-violet-200 via-white to-cyan-200 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "Checking…" : "Sign in"}
          </button>
          <p className="mt-4 text-center text-xs leading-5 text-zinc-300">
            After 5 wrong tries, sign-in locks for 15 minutes.
          </p>
        </div>
      </form>
    </section>
  );
}
