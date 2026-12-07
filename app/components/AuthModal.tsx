"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Brain,
  FolderKanban,
  Crown,
  ChevronRight,
  AlertCircle
} from "lucide-react";
import { useSettings } from "@/lib/settings-context";

interface AuthModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

type AuthTab = "signin" | "signup" | "forgot";

const socialProviders: Array<{ label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { label: "Google", icon: ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" /></svg> },
  { label: "Microsoft", icon: ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="#0078D4" /></svg> },
  { label: "Apple", icon: ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M16.8 12.2c0-2.2 1.8-3.3 1.9-3.3-1-1.5-2.6-1.7-3.2-1.8-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-2.9.9-3.7 2.3-1.6 2.8-.4 6.9 1.1 9.2.8 1.1 1.7 2.3 2.9 2.3 1.2 0 1.6-.8 3-.8 1.4 0 1.8.8 3 .8 1.2 0 2-.9 2.8-2.1.9-1.3 1.2-2.5 1.2-2.6-.1-.1-2.3-.9-2.3-3.6zM14.7 5.6c.6-.7 1-.9 1.7-1.5-.9-1.1-2.2-1.8-3.4-1.8-.9 0-1.7.5-2.4.5-.8 0-1.6-.5-2.5-.5-1.9 0-3.7 1.1-4.7 2.8-.3.6-.5 1.3-.5 2 .2 1.1.8 2.2 1.8 2.9.7.6 1.4.9 2.1.9.8 0 1.5-.4 2.2-.4.7 0 1.3.4 2.2.4.9 0 1.6-.4 2.2-1 .4-.3.8-.7 1-.9-.8-1.3-.9-3.1-.3-4.7z" /></svg> },
  { label: "GitHub", icon: ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5A12 12 0 0 0 0 12.5c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 .1 2.7-.8 3.3-1.5.2-.4.7-1 .8-1.3-.2-.1-.5-.2-.9-.2-2.7-.4-5.4-1.4-5.4-6.1 0-1.3.5-2.4 1.3-3.3-.2-.4-.6-1.8.1-3.7 0 0 1.1-.3 3.5 1.3 1.1-.3 2.2-.5 3.3-.5s2.2.2 3.3.5c2.4-1.6 3.5-1.3 3.5-1.3.7 1.9.3 3.3.1 3.7.8.9 1.3 2 1.3 3.3 0 4.7-2.7 5.7-5.4 6.1-.4.3-.8.8-.8 1.7v2.6c0 .3.2.7.8.6A12 12 0 0 0 24 12.5 12 12 0 0 0 12 .5z" /></svg> }
];

export default function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const { signIn } = useSettings();
  const [tab, setTab] = useState<AuthTab>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const checkStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const strengthScore = checkStrength(password);
  const strengthLabels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["bg-slate-200 dark:bg-slate-700", "bg-red-500", "bg-amber-500", "bg-cyan-500", "bg-emerald-500"];
  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  useEffect(() => {
    const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && modalRef.current) {
        const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>(focusableSelector));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    const firstFocusable = modalRef.current?.querySelector<HTMLElement>(focusableSelector);
    firstFocusable?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const resetState = () => {
    setError(null);
    setSuccessMessage(null);
    setLoading(false);
  };

  const handleSignIn = (event: React.FormEvent) => {
    event.preventDefault();
    resetState();
    if (!email.trim()) { setError("Please enter your email address."); return; }
    if (!validateEmail(email)) { setError("Please enter a valid email address."); return; }
    if (!password) { setError("Please enter your password."); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (email === "error@example.com") { setError("We couldn’t find an account for that email. Try signing up instead."); return; }
      if (email === "offline@example.com") { setError("Our authentication service is temporarily unavailable. Please try again shortly."); return; }
      setSuccessMessage("Welcome back! You are being redirected to continue your analysis.");
      signIn(email);
      setTimeout(() => { onSuccess?.(); onClose(); }, 900);
    }, 900);
  };

  const handleSignUp = (event: React.FormEvent) => {
    event.preventDefault();
    resetState();
    if (!fullName.trim() || fullName.trim().length < 2) { setError("Please enter your full name."); return; }
    if (!validateEmail(email)) { setError("Please enter a valid email address."); return; }
    if (password.length < 8) { setError("Use at least 8 characters for a stronger password."); return; }
    if (strengthScore < 3) { setError("Choose a stronger password with letters, numbers, and a symbol."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match. Please try again."); return; }
    if (!acceptTerms) { setError("Please accept the terms to continue."); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (email === "taken@example.com") { setError("That email is already in use. Try signing in instead."); return; }
      if (email === "offline@example.com") { setError("Our authentication service is temporarily unavailable. Please try again shortly."); return; }
      setSuccessMessage("Your account is ready. You are being redirected into your workspace.");
      signIn(email);
      setTimeout(() => { onSuccess?.(); onClose(); }, 900);
    }, 900);
  };

  const handleForgotPassword = (event: React.FormEvent) => {
    event.preventDefault();
    resetState();
    if (!validateEmail(email)) { setError("Please enter a valid email address."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); setSuccessMessage("A secure reset link has been sent to your inbox."); }, 800);
  };

  const switchTab = (nextTab: AuthTab) => { resetState(); setTab(nextTab); };
  const benefits = [
    { title: "AI-powered look analysis", description: "Estimate Lightroom-inspired adjustments with confidence", icon: Brain },
    { title: "Saved workflows", description: "Pick up where you left off with one click", icon: FolderKanban },
    { title: "Pro recommendations", description: "Unlock richer editing insights and presets", icon: Crown }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-xl" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[720px] rounded-[20px] border border-slate-200/80 bg-white/95 p-8 shadow-[0_24px_80px_rgba(2,8,23,0.25)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/90 flex max-h-[90vh] flex-col"
      >
        {/* Close button (fixed to top-right of modal) */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 z-50 rounded-full border border-slate-200 bg-white/90 p-2 text-slate-600 transition hover:-translate-y-0.5 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          aria-label="Close authentication panel"
        >
          <X size={18} />
        </button>

        {/* Header (fixed inside modal) */}
        <div className="flex-shrink-0 pr-2">
          <div className="mb-6 flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Sparkles size={22} />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl md:text-3xl font-extrabold leading-tight text-slate-900 dark:text-white">Welcome to Lightroom Look Analyzer</h2>
              <p className="mt-2 text-sm md:text-base text-slate-600 dark:text-slate-400 max-w-[56ch]">Create an account or sign in to unlock AI-powered Lightroom analysis, advanced editing insight, and your saved workflows.</p>
            </div>
          </div>

          {/* Benefits cards */}
          <div className="mb-6">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.title} className="flex h-full min-h-[96px] items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-left dark:border-white/10 dark:bg-white/5">
                    <div className="mt-1"><Icon className="h-5 w-5 text-cyan-600 dark:text-cyan-400" /></div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide">{benefit.title}</div>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{benefit.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-auto pr-1" style={{ WebkitOverflowScrolling: 'touch' }}>
          {/* Tabs */}
          <div className="mb-6">
            <div className="flex w-full items-stretch gap-3 rounded-2xl bg-slate-50 p-1 dark:bg-slate-950/50">
              {[{ id: 'signin', label: 'Sign in' }, { id: 'signup', label: 'Create account' }, { id: 'forgot', label: 'Forgot' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id as AuthTab)}
                  className={`flex-1 h-12 md:h-14 flex items-center justify-center rounded-xl px-4 text-base font-semibold transition ${tab === item.id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-600 hover:text-slate-800 dark:text-slate-300'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              <div className="flex items-start gap-2"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /><div>{error}</div></div>
            </div>
          )}

          {/* Social buttons */}
          <div className="mb-6 grid gap-3">
            {socialProviders.map((provider) => {
              const Icon = provider.icon;
              return (
                <button key={provider.label} type="button" disabled title="Coming soon" className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-lg font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-200">
                  <Icon className="h-5 w-5" />
                  Continue with {provider.label}
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="mb-6 flex items-center text-sm font-semibold text-slate-400">
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            <div className="mx-4">or continue with email</div>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          {/* Forms */}
          <div className="space-y-5">
            {tab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-5">
                <div>
                  <label className="sr-only">Email address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100" autoComplete="email" />
                  </div>
                </div>

                <div>
                  <label className="sr-only">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 pr-16 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100" autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <input type="checkbox" checked={rememberMe} onChange={() => setRememberMe(v => !v)} className="h-5 w-5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500" />
                    Remember me
                  </label>
                  <button type="button" onClick={() => switchTab('forgot')} className="text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400">Forgot password?</button>
                </div>

                <div>
                  <button type="submit" disabled={loading} className="flex w-full h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-lg font-extrabold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-80">{loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <>Sign in <ArrowRight className="h-4 w-4" /></>}</button>
                </div>
              </form>
            )}

            {tab === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-5">
                <div>
                  <label className="sr-only">Full name</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100" autoComplete="name" />
                  </div>
                </div>

                <div>
                  <label className="sr-only">Email address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100" autoComplete="email" />
                  </div>
                </div>

                <div>
                  <label className="sr-only">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 pr-16 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100" autoComplete="new-password" />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                  </div>
                </div>

                {password.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-sm font-semibold text-slate-500"><span>Password strength</span><span>{strengthLabels[strengthScore]}</span></div>
                    <div className="mt-2 grid grid-cols-4 gap-2">{[1,2,3,4].map(step => <div key={step} className={`h-2 rounded-full ${step <= strengthScore ? strengthColors[strengthScore] : 'bg-slate-200 dark:bg-slate-700'}`} />)}</div>
                  </div>
                )}

                <div>
                  <label className="sr-only">Confirm password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 pr-16 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100" autoComplete="new-password" />
                    <button type="button" onClick={() => setShowConfirmPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <label className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <input type="checkbox" checked={acceptTerms} onChange={() => setAcceptTerms(v => !v)} className="mt-1 h-5 w-5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500" />
                    <span>I agree to the <span className="font-semibold text-cyan-600 dark:text-cyan-400">Terms of Service</span> and <span className="font-semibold text-cyan-600 dark:text-cyan-400">Privacy Policy</span>.</span>
                  </label>
                </div>

                <div>
                  <button type="submit" disabled={loading} className="flex w-full h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-lg font-extrabold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-80">{loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <>Create account <ArrowRight className="h-4 w-4" /></>}</button>
                </div>
              </form>
            )}

            {tab === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Enter your email and we’ll send a secure reset link to get you back into your workspace.</div>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-xl border border-slate-200 bg-white px-14 py-4 text-base text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20" autoComplete="email" />
                </div>
                <div className="flex flex-col gap-3">
                  <button type="submit" disabled={loading} className="flex w-full h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-lg font-extrabold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-80">{loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}</button>
                  <button type="button" onClick={() => switchTab('signin')} className="flex items-center gap-2 text-sm font-semibold text-cyan-600 hover:underline">Back to sign in</button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer - fixed (keeps spacing from content) */}
        <div className="mt-6 flex-shrink-0 text-center text-sm text-slate-600 dark:text-slate-400">
          {tab !== 'signup' ? (
            <>
              New here? <button type="button" onClick={() => switchTab('signup')} className="font-semibold text-cyan-600 hover:underline">Create an account</button>
            </>
          ) : (
            <>
              Already have an account? <button type="button" onClick={() => switchTab('signin')} className="font-semibold text-cyan-600 hover:underline">Sign in</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
