"use client";

import { useState, type FormEvent, type PointerEvent } from "react";

type Tilt = { x: number; y: number };

export function GlassLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [tilt, setTilt] = useState<Tilt>({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 18 });

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({ x: (0.5 - py) * 12, y: (px - 0.5) * 16 });
    setGlare({ x: px * 100, y: py * 100 });
  }

  function onPointerLeave() {
    setTilt({ x: 0, y: 0 });
    setGlare({ x: 50, y: 18 });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      setError("Enter a valid email address.");
      setReady(false);
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters. This demo never sends the password.");
      setReady(false);
      return;
    }
    setPassword("");
    setError("");
    setReady(true);
  }

  return (
    <section className="relative isolate min-h-[42rem] overflow-hidden rounded-[2rem] border border-white/10 bg-[#07080f] px-4 py-16 sm:px-8">
      <div className="glass-orb -left-16 top-10 h-56 w-56 bg-violet-500/80" aria-hidden="true" />
      <div
        className="glass-orb right-[-3rem] top-24 h-64 w-64 bg-cyan-400/70"
        style={{ animationDelay: "-3s" }}
        aria-hidden="true"
      />
      <div
        className="glass-orb bottom-6 left-1/3 h-48 w-48 bg-amber-400/70"
        style={{ animationDelay: "-6s" }}
        aria-hidden="true"
      />
      <div
        className="relative mx-auto grid min-h-[32rem] max-w-lg place-items-center [perspective:1200px]"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div
          className="relative w-full max-w-md transition-transform duration-200 ease-out [transform-style:preserve-3d]"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          <div
            className="pointer-events-none absolute inset-0 rounded-[1.8rem] border border-white/10 bg-white/5 [transform:translate3d(-18px,16px,-48px)_rotateZ(-7deg)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-[1.8rem] border border-cyan-100/20 bg-cyan-200/10 [transform:translate3d(22px,-18px,-28px)_rotateZ(5deg)]"
            aria-hidden="true"
          />
          <div className="relative overflow-hidden rounded-[1.8rem] border border-white/30 bg-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-2xl [transform:translateZ(24px)]">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.38), transparent 42%)`,
              }}
              aria-hidden="true"
            />
            {ready ? (
              <div className="relative px-7 py-10 sm:px-9" role="status">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-100">Welcome</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">You are in.</h2>
                <p className="mt-3 text-sm leading-6 text-zinc-200">
                  This screen accepted <span className="text-white">{email}</span> on this page only. The password was cleared and never left the browser.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReady(false);
                    setEmail("");
                  }}
                  className="mt-8 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-50"
                >
                  Try another email
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="relative px-7 py-8 sm:px-9" noValidate autoComplete="off">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-100">CodeAndBuild</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Sign in</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-200">
                  A glass demo. Move the pointer to tilt the card. Nothing you type is stored or sent.
                </p>
                <label className="mt-7 block text-sm font-medium text-white">
                  Email
                  <input
                    name="demo-email"
                    type="email"
                    inputMode="email"
                    autoComplete="off"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    className="mt-2 w-full rounded-xl border border-white/20 bg-black/35 px-3 py-2.5 text-sm font-normal text-white outline-none transition focus:border-cyan-200/70 focus:ring-2 focus:ring-cyan-200/30"
                  />
                </label>
                <label className="mt-4 block text-sm font-medium text-white">
                  Password
                  <span className="mt-2 flex gap-2">
                    <input
                      name="demo-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="off"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setError("");
                      }}
                      className="w-full rounded-xl border border-white/20 bg-black/35 px-3 py-2.5 text-sm font-normal text-white outline-none transition focus:border-cyan-200/70 focus:ring-2 focus:ring-cyan-200/30"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((current) => !current)}
                      className="shrink-0 rounded-xl border border-white/20 px-3 text-xs font-medium text-white hover:bg-white/10"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </span>
                </label>
                {error ? (
                  <p className="mt-4 text-sm text-amber-200" role="alert">
                    {error}
                  </p>
                ) : null}
                <button
                  type="submit"
                  className="mt-6 w-full rounded-2xl bg-gradient-to-r from-violet-200 via-white to-cyan-200 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
                >
                  Continue
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
