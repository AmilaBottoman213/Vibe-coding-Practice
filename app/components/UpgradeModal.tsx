"use client";

import React from "react";
import { X, Check, Crown, Sparkles, ShieldCheck } from "lucide-react";
import { useSettings } from "@/lib/settings-context";
import { useRouter } from "next/navigation";

interface UpgradeModalProps {
  onClose: () => void;
}

export default function UpgradeModal({ onClose }: UpgradeModalProps) {
  const { user } = useSettings();
  const router = useRouter();

  const handleUpgradeClick = () => {
    onClose();
    router.push("/pricing/checkout");
  };

  const freeFeatures = [
    "Basic AI Analysis",
    "Histogram & Tone Curve",
    "Basic Metadata Parsing",
    "Camera Profile Extraction"
  ];

  const proFeatures = [
    "Full HSL Color Mixer",
    "AI Editing Workflow",
    "Lightroom Export Presets",
    "Lens Correction Suggestions",
    "Advanced Detail Panel",
    "Unlimited Analyses",
    "Future Updates Included"
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-4xl rounded-3xl border border-white/10 bg-slate-900/60 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl animate-in zoom-in-95 duration-300 max-h-[95vh] overflow-y-auto text-left">
        
        {/* Dismiss Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition"
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-2.5">
            👑 Choose Your Plan
          </span>
          <h2 className="text-2xl font-black text-white">Find Your Perfect Assistant</h2>
          <p className="text-xs text-gray-400 mt-1 max-w-[420px] mx-auto leading-normal">
            Choose the helper level that fits your workflow. Unlock advanced HSL values, presets, and noise detail suggestions.
          </p>
        </div>

        {/* Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch mt-4">
          
          {/* Card 1: Free Card (Left) */}
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-950/30 flex flex-col justify-between relative transition-all duration-300">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">Free Plan</h3>
                  <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                    Explore raw parameters and diagnostic curves.
                  </p>
                </div>
              </div>

              {/* Price display */}
              <div className="my-6">
                <span className="text-3xl font-black text-white">$0</span>
                <span className="text-xs text-gray-500 font-bold ml-1">/ month</span>
              </div>

              {/* Feature list */}
              <div className="space-y-3 my-6">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-2">Features Included:</span>
                {freeFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[11px] text-gray-300">
                    <Check className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
                {proFeatures.slice(0, 3).map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[11px] text-gray-500 opacity-50">
                    <span className="text-gray-500 shrink-0 font-bold text-xs leading-none select-none">—</span>
                    <span className="line-through">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom button area */}
            <div className="mt-8 pt-4 border-t border-white/5">
              {user.plan === "Free" ? (
                <button
                  disabled
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-white/10 bg-white/5 text-gray-300 font-bold text-xs select-none cursor-default"
                  aria-label="Current free plan active"
                >
                  <Check className="h-4 w-4 text-cyan-400" />
                  <span>Current Plan</span>
                </button>
              ) : (
                <button
                  disabled
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-white/5 bg-slate-900/40 text-gray-500 font-bold text-xs select-none cursor-default"
                  aria-label="Free plan"
                >
                  <span>Free Plan</span>
                </button>
              )}
            </div>
          </div>

          {/* Card 2: Pro Card (Right) */}
          <div className="p-6 rounded-2xl border border-cyan-500/20 bg-cyan-950/5 flex flex-col justify-between relative transition-all duration-300 shadow-[0_0_30px_rgba(6,182,212,0.05)]">
            
            {user.plan === "Pro" && (
              <span className="absolute -top-3 right-6 bg-emerald-500 text-slate-950 px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase flex items-center gap-1 shadow-md shadow-emerald-500/10">
                ✓ Active
              </span>
            )}

            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                    Pro Assistant <Sparkles size={12} className="text-yellow-400" />
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                    Advanced Lightroom Reverse-Engineering Engine.
                  </p>
                </div>
              </div>

              {/* Price display */}
              <div className="my-6">
                <span className="text-3xl font-black text-white">$14.99</span>
                <span className="text-xs text-gray-500 font-bold ml-1">/ month</span>
              </div>

              {/* Feature list */}
              <div className="space-y-3 my-6">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-2">Everything in Free plus:</span>
                {proFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[11px] text-gray-200">
                    <Check className="h-3.5 w-3.5 text-yellow-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom button area */}
            <div className="mt-8 pt-4 border-t border-white/5">
              {user.plan === "Pro" ? (
                <button
                  disabled
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-white/10 bg-white/5 text-gray-300 font-bold text-xs select-none cursor-default"
                  aria-label="Active Pro Plan"
                >
                  <Check className="h-4 w-4 text-cyan-400" />
                  <span>Current Plan</span>
                </button>
              ) : (
                <button
                  onClick={handleUpgradeClick}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 ease-out text-white font-bold text-xs shadow-md shadow-cyan-500/10 cursor-pointer"
                  aria-label="Upgrade to Pro Plan"
                >
                  <Crown className="h-4 w-4 text-white" />
                  <span>Upgrade to Pro - $14.99/mo</span>
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Footer badges */}
        <div className="mt-8 flex justify-center items-center gap-6 text-[10px] text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-cyan-500" />
            <span>Secure SSL Encrypted Checkout</span>
          </div>
          <span>•</span>
          <span>Cancel or switch anytime</span>
        </div>

      </div>
    </div>
  );
}
