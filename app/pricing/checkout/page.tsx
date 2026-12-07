"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "@/lib/settings-context";
import { 
  Check, Crown, Shield, CreditCard, Mail, Lock, User, 
  ArrowRight, Sparkles, RefreshCw, CheckCircle, ChevronLeft, MapPin 
} from "lucide-react";
import Link from "next/link";

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, user, signIn, updatePlan } = useSettings();

  // Page States
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Auth Form State (for guest checkout)
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Billing & Stripe Form State
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annually">("monthly");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardZip, setCardZip] = useState("");
  const [billingCountry, setBillingCountry] = useState("United States");
  const [paymentError, setPaymentError] = useState("");

  const pricingVal = billingCycle === "monthly" ? 14.99 : 119.99;

  const features = [
    "Full HSL Color Mixer",
    "AI Editing Workflow",
    "Lightroom Export Presets",
    "Lens Correction Suggestions",
    "Advanced Detail Panel",
    "Unlimited Analyses",
    "Future Updates Included"
  ];

  // Sync authEmail with user email if already logged in
  useEffect(() => {
    if (isAuthenticated && user?.email) {
      setAuthEmail(user.email);
    }
  }, [isAuthenticated, user]);

  // Handle Login/Signup inline
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!authEmail || !authEmail.includes("@")) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (!authPassword || authPassword.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    if (authMode === "signup" && !authName) {
      setAuthError("Please enter your name.");
      return;
    }

    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      signIn(authEmail);
    }, 1000);
  };

  // Handle Checkout submission
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError("");

    if (!cardName) {
      setPaymentError("Please enter the cardholder's name.");
      return;
    }
    if (!cardNumber || cardNumber.replace(/\s/g, "").length < 16) {
      setPaymentError("Please enter a valid 16-digit card number.");
      return;
    }
    if (!cardExpiry || !cardExpiry.includes("/")) {
      setPaymentError("Please enter card expiration date (MM/YY).");
      return;
    }
    if (!cardCvc || cardCvc.length < 3) {
      setPaymentError("Please enter card validation code (CVC).");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      // Update context and database state
      updatePlan("Pro");
      
      // Store checkout metadata
      const stripeData = {
        stripeCustomerId: `cus_${Math.random().toString(36).slice(2, 10)}`,
        stripeSubscriptionId: `sub_${Math.random().toString(36).slice(2, 10)}`,
        planExpiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };
      
      localStorage.setItem("stripe_subscription_metadata", JSON.stringify(stripeData));
    }, 2000);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center py-12 px-4 select-none">
        <div className="relative w-full max-w-md rounded-3xl border border-emerald-500/20 bg-slate-900/40 p-8 text-center shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-300">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent rounded-3xl pointer-events-none" />
          
          <div className="h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10 mx-auto mb-6 animate-bounce">
            <Crown size={32} />
          </div>

          <h3 className="text-2xl font-black text-white">Payment Successful!</h3>
          <p className="text-xs text-gray-400 mt-2.5 max-w-[320px] mx-auto leading-relaxed">
            Welcome to <span className="text-yellow-400 font-bold">Lightroom AI Pro</span>. Your professional color mixers, masking engines, and preset exports are fully unlocked!
          </p>

          <div className="my-6 p-4 rounded-2xl border border-white/5 bg-slate-950/40 text-left text-xs text-gray-300 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-550">Billing Cycle:</span>
              <span className="font-bold text-white capitalize">{billingCycle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-550">Amount Paid:</span>
              <span className="font-bold text-white">${pricingVal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-550">User Account:</span>
              <span className="font-bold text-white truncate max-w-[180px]">{authEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-550">Status:</span>
              <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                ✓ Active subscription
              </span>
            </div>
          </div>

          <button
            onClick={() => router.push("/")}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-lg shadow-yellow-500/10 active:scale-98 transition duration-200"
          >
            Launch Pro Workspace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] py-20 px-4 sm:px-6 lg:px-8">
      {/* Background glow spots */}
      <div className="fixed top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      <div className="container mx-auto max-w-5xl">
        {/* Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition duration-200 mb-8 font-semibold"
        >
          <ChevronLeft size={16} />
          Back to Workspace
        </Link>

        {/* Title */}
        <div className="text-left mb-12">
          <span className="inline-flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3">
            👑 Pro Checkout
          </span>
          <h1 className="text-3xl font-black text-white tracking-tight">Upgrade to Lightroom AI Pro</h1>
          <p className="text-xs text-gray-400 mt-2 max-w-2xl leading-relaxed">
            Unlock advanced Lightroom analysis, masking suggestions, AI editing workflow reports, export presets, and premium editing tools.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Summary & Features (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Features summary card */}
            <div className="p-6 rounded-3xl border border-white/5 bg-slate-900/20 backdrop-blur-xl">
              <h3 className="text-xs font-black uppercase text-white tracking-widest mb-4">Included Features</h3>
              <div className="space-y-3.5">
                {features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs text-slate-200">
                    <div className="h-5 w-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                      <Check size={11} />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Support card */}
            <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/10 flex items-center gap-4 text-xs text-gray-400">
              <Shield className="h-8 w-8 text-cyan-400 shrink-0" />
              <div>
                <h4 className="font-bold text-white text-[11px] uppercase tracking-wider">Secure Payment Assurance</h4>
                <p className="mt-1 leading-normal text-[10px]">Your information is strictly encrypted via secure payment endpoints. Cancel or manage billing settings anytime.</p>
              </div>
            </div>

          </div>

          {/* Right Column: Auth or Payment Form (7 Cols) */}
          <div className="lg:col-span-7">
            
            {!isAuthenticated ? (
              /* --- Step 1: Authentication Gate --- */
              <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-xl">
                <div className="mb-6 flex justify-between items-center">
                  <div>
                    <h3 className="text-md font-black text-white uppercase tracking-wider">
                      {authMode === "signin" ? "Sign In to Continue" : "Create Account"}
                    </h3>
                    <p className="text-[10px] text-gray-500 mt-1">
                      You must authenticate to link your subscription plan.
                    </p>
                  </div>
                  
                  {/* Mode Toggle */}
                  <button
                    onClick={() => {
                      setAuthError("");
                      setAuthMode(authMode === "signin" ? "signup" : "signin");
                    }}
                    className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 transition"
                  >
                    {authMode === "signin" ? "Create an account instead" : "Sign in to existing account"}
                  </button>
                </div>

                {authError && (
                  <div className="mb-4 p-3.5 rounded-xl border border-red-500/20 bg-red-500/5 text-xs text-red-400 flex items-center gap-2">
                    <span className="font-bold">Error:</span> {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authMode === "signup" && (
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-550" />
                        <input
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="John Doe"
                          className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none transition"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-550" />
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-550" />
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full mt-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black shadow-lg shadow-cyan-500/10 active:scale-98 transition duration-200 flex justify-center items-center gap-1.5"
                  >
                    {authLoading ? (
                      <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
                    ) : (
                      <>
                        <span>Continue to Payment</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              /* --- Step 2: Payment Details (Stripe Mock) --- */
              <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-xl space-y-6">
                
                {/* Billing Cycle Picker */}
                <div className="space-y-2">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Choose Subscription Interval</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setBillingCycle("monthly")}
                      className={`p-4 rounded-xl border text-left transition select-none ${
                        billingCycle === "monthly"
                          ? "border-cyan-500 bg-cyan-500/5 shadow-md shadow-cyan-500/5"
                          : "border-white/5 bg-slate-950 hover:bg-slate-900"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white">Monthly Cycle</span>
                        <span className="text-[10px] text-cyan-400 font-extrabold">$14.99/mo</span>
                      </div>
                      <p className="text-[9px] text-gray-500 mt-1">Charged automatically every month.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBillingCycle("annually")}
                      className={`p-4 rounded-xl border text-left transition select-none ${
                        billingCycle === "annually"
                          ? "border-cyan-500 bg-cyan-500/5 shadow-md shadow-cyan-500/5"
                          : "border-white/5 bg-slate-950 hover:bg-slate-900"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white flex items-center gap-1">
                          Annual Cycle <span className="bg-cyan-500/10 text-cyan-400 text-[8px] px-1.5 py-0.5 rounded font-black">Save 33%</span>
                        </span>
                        <span className="text-[10px] text-cyan-400 font-extrabold">$9.99/mo</span>
                      </div>
                      <p className="text-[9px] text-gray-500 mt-1">Billed annually as $119.99/year.</p>
                    </button>
                  </div>
                </div>

                {paymentError && (
                  <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-500/5 text-xs text-red-400">
                    <span className="font-bold">Error:</span> {paymentError}
                  </div>
                )}

                {/* Stripe Form */}
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  
                  {/* Account Information */}
                  <div className="p-4 rounded-2xl border border-white/5 bg-slate-950/40 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-gray-550 block text-[9px] uppercase tracking-wider font-bold">Subscribed Account</span>
                      <span className="text-white font-semibold mt-0.5 block">{authEmail}</span>
                    </div>
                    <span className="bg-cyan-500/10 text-cyan-400 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded">
                      Linked
                    </span>
                  </div>

                  {/* Card Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Cardholder Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-550" />
                      <input
                        type="text"
                        required
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Card Number */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Card Details</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-550" />
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none transition font-mono"
                      />
                    </div>
                  </div>

                  {/* Expiry / CVC / Zip */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Expiration</label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 px-4 text-center text-xs text-white outline-none transition font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">CVC / CVV</label>
                      <input
                        type="text"
                        required
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="123"
                        maxLength={4}
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 px-4 text-center text-xs text-white outline-none transition font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">ZIP / Postal</label>
                      <input
                        type="text"
                        required
                        value={cardZip}
                        onChange={(e) => setCardZip(e.target.value)}
                        placeholder="90210"
                        maxLength={10}
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 px-4 text-center text-xs text-white outline-none transition font-mono"
                      />
                    </div>
                  </div>

                  {/* Country Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Country</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-550" />
                      <select
                        value={billingCountry}
                        onChange={(e) => setBillingCountry(e.target.value)}
                        className="w-full bg-slate-950 border border-white/5 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none transition appearance-none cursor-pointer"
                      >
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                        <option value="Germany">Germany</option>
                        <option value="France">France</option>
                        <option value="Australia">Australia</option>
                        <option value="South Africa">South Africa</option>
                      </select>
                    </div>
                  </div>

                  {/* Total & Submit */}
                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-550 block">Amount due:</span>
                      <span className="text-xl font-black text-white">${pricingVal}</span>
                    </div>
                    
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:shadow-[0_0_25px_rgba(245,158,11,0.25)] hover:-translate-y-0.5 active:scale-98 transition duration-200 flex items-center gap-2"
                    >
                      {loading ? (
                        <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
                      ) : (
                        <>
                          <Crown size={14} />
                          <span>Pay & Upgrade</span>
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
