"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "@/lib/settings-context";
import { X, Sparkles, Crown, Sun, Sliders, Bell, ArrowRight, Shield } from "lucide-react";

const PROMOTIONS = [
  {
    id: "unlock_ai",
    tag: "Unlock AI Pro",
    title: "Unlock Advanced Lightroom AI Analysis",
    description: "Gain access to Color Grading, Masking Suggestions, Detail Panel, Lens Corrections, Tone Curves, and advanced editing recommendations.",
    cta: "Upgrade to Pro"
  },
  {
    id: "save_time",
    tag: "Save More Time",
    title: "Edit Smarter, Not Harder",
    description: "Receive advanced Lightroom-inspired editing recommendations and save hours of manual adjustments.",
    cta: "See Pro Features"
  },
  {
    id: "color_tools",
    tag: "Advanced Color Tools",
    title: "Unlock Professional Color Control",
    description: "Access advanced HSL analysis, Color Mixer recommendations, Tone Curves, and AI-generated color grading suggestions.",
    cta: "Go Pro"
  },
  {
    id: "ai_masking",
    tag: "AI Masking",
    title: "Reveal Intelligent Masking Suggestions",
    description: "Receive AI recommendations for Subject Masks, Sky Masks, Background Masks, and local adjustments.",
    cta: "Unlock Pro"
  },
  {
    id: "full_workflow",
    tag: "Full Lightroom-Inspired Workflow",
    title: "Experience the Complete Editing Workflow",
    description: "Unlock advanced reports, editing insights, downloadable presets guidance, and more.",
    cta: "Upgrade Now"
  }
];

export function UpgradeNotificationSystem() {
  const router = useRouter();
  const { isAuthenticated, user } = useSettings();
  
  // Notification states
  const [activeToast, setActiveToast] = useState<typeof PROMOTIONS[0] | null>(null);
  const [activeBanner, setActiveBanner] = useState<typeof PROMOTIONS[0] | null>(null);
  const [toastAnimation, setToastAnimation] = useState<"in" | "out">("in");
  const [bannerAnimation, setBannerAnimation] = useState<"in" | "out">("in");

  // Timer Ref for auto-dismiss
  const dismissTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const timeLeftRef = useRef<number>(8000); // 8 seconds toast timeout

  // Verify requirements: strictly authenticated Free users only (never fires during guest demo browsing)
  const shouldShow = Boolean(isAuthenticated && user?.email && user?.plan === "Free" && user?.emailVerified !== false);

  const clearDismissTimer = useCallback(() => {
    if (dismissTimerRef.current) {
      clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  const handleCloseToast = useCallback(() => {
    setToastAnimation("out");
    sessionStorage.setItem("look_analyzer_toast_dismissed", "true");
    setTimeout(() => {
      setActiveToast(null);
    }, 300); // match animation duration
  }, []);

  const startDismissTimer = useCallback(() => {
    clearDismissTimer();
    startTimeRef.current = Date.now();
    dismissTimerRef.current = setTimeout(() => {
      handleCloseToast();
    }, timeLeftRef.current);
  }, [clearDismissTimer, handleCloseToast]);

  // Initialize notifications after 2-4 seconds after fully loaded
  useEffect(() => {
    if (!shouldShow) return;

    // Wait 3 seconds before showing the first toast alert
    const mountTimer = setTimeout(() => {
      const toastDismissed = sessionStorage.getItem("look_analyzer_toast_dismissed");
      if (toastDismissed) return;

      // Select dynamic notification copy based on user actions
      let selectedPromo = PROMOTIONS[0];
      
      const analysisCount = Number(localStorage.getItem("look_analyzer_analysis_count") || "0");
      const attemptedLockedTab = localStorage.getItem("look_analyzer_attempted_locked_tab") === "true";
      const viewedHistogram = localStorage.getItem("look_analyzer_viewed_histogram") === "true";

      if (attemptedLockedTab) {
        selectedPromo = {
          id: "personalized_locked",
          tag: "Access Unlocked",
          title: "You're one upgrade away!",
          description: "Unlock the Color Mixer, HSL settings, Tone curves, and Detail presets to sync your look cleanly with Adobe Lightroom.",
          cta: "Upgrade to Pro"
        };
      } else if (analysisCount >= 2) {
        selectedPromo = {
          id: "personalized_ai",
          tag: "AI Look Estimates",
          title: "Unlock Advanced AI Suggestions",
          description: "Get precise AI-calculated estimation ranges for texture, clarity, dehaze, and masking overlays.",
          cta: "See Pro Features"
        };
      } else if (viewedHistogram) {
        selectedPromo = {
          id: "personalized_curves",
          tag: "Advanced Tuning",
          title: "Unlock full Tone Curve Analysis",
          description: "Sync your highlights, shadow curves, and RGB parameters directly with Lightroom preset parameters.",
          cta: "Go Pro"
        };
      } else {
        // Fallback to random index rotation
        const randomIndex = Math.floor(Math.random() * PROMOTIONS.length);
        selectedPromo = PROMOTIONS[randomIndex];
      }

      setActiveToast(selectedPromo);
      setToastAnimation("in");
      sessionStorage.setItem("look_analyzer_toast_shown", "true");
      
      // Setup auto dismiss timer
      timeLeftRef.current = 8000;
      startDismissTimer();
    }, 3000);

    return () => {
      clearTimeout(mountTimer);
      clearDismissTimer();
    };
  }, [shouldShow, startDismissTimer, clearDismissTimer]);

  // Secondary Notification Trigger (Banner)
  useEffect(() => {
    if (!shouldShow) return;

    // If the toast is dismissed, wait a bit and show a subtle floating banner at the top of the dashboard
    const bannerTimer = setTimeout(() => {
      const bannerShown = sessionStorage.getItem("look_analyzer_banner_shown");
      const bannerDismissed = sessionStorage.getItem("look_analyzer_banner_dismissed");
      const toastOpen = activeToast !== null;

      if (bannerShown || bannerDismissed || toastOpen) return;

      // Select banner promo
      const bannerPromo = PROMOTIONS[1]; // Edit smarter not harder
      setActiveBanner(bannerPromo);
      setBannerAnimation("in");
      sessionStorage.setItem("look_analyzer_banner_shown", "true");
    }, 15000); // Trigger banner after 15 seconds of session active

    return () => clearTimeout(bannerTimer);
  }, [shouldShow, activeToast]);

  const handleMouseEnterToast = () => {
    clearDismissTimer();
    // Calculate elapsed time and subtract from time left
    const elapsed = Date.now() - startTimeRef.current;
    timeLeftRef.current = Math.max(1000, timeLeftRef.current - elapsed);
  };

  const handleMouseLeaveToast = () => {
    startDismissTimer();
  };

  const handleCloseBanner = useCallback(() => {
    setBannerAnimation("out");
    sessionStorage.setItem("look_analyzer_banner_dismissed", "true");
    setTimeout(() => {
      setActiveBanner(null);
    }, 300);
  }, []);

  const handleUpgradeClick = () => {
    handleCloseToast();
    handleCloseBanner();
    router.push("/pricing/checkout");
  };

  // Keyboard navigation listener (ESC key to dismiss notifications)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeToast) handleCloseToast();
        if (activeBanner) handleCloseBanner();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeToast, activeBanner, handleCloseToast, handleCloseBanner]);

  if (!shouldShow) return null;

  return (
    <>
      {/* 1. TOAST NOTIFICATION (Top-Right) */}
      {activeToast && (
        <div
          role="alert"
          aria-live="polite"
          onMouseEnter={handleMouseEnterToast}
          onMouseLeave={handleMouseLeaveToast}
          className={`fixed top-20 right-4 z-50 w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-5 shadow-2xl text-left text-white select-none transition-all duration-300 ease-out ${
            toastAnimation === "in"
              ? "opacity-100 translate-x-0 scale-100"
              : "opacity-0 translate-x-10 scale-95 pointer-events-none"
          }`}
        >
          {/* Header */}
          <div className="flex justify-between items-start gap-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 flex items-center justify-center">
                <Crown size={14} className="animate-pulse" />
              </div>
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                {activeToast.tag}
              </span>
            </div>
            
            <button
              onClick={handleCloseToast}
              className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>

          {/* Body */}
          <div className="mt-3">
            <h4 className="text-xs font-extrabold text-white leading-normal">
              {activeToast.title}
            </h4>
            <p className="text-[10.5px] text-gray-400 mt-1 leading-relaxed">
              {activeToast.description}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleUpgradeClick}
              className="flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black px-3.5 py-2 rounded-lg shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
            >
              <span>{activeToast.cta}</span>
              <ArrowRight size={10} />
            </button>
            
            <button
              onClick={handleCloseToast}
              className="text-[10px] font-bold text-gray-400 hover:text-white transition"
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}

      {/* 2. FLOATING BANNER (Top of Dashboard - Slides from Top) */}
      {activeBanner && (
        <div
          role="banner"
          className={`fixed top-20 left-4 right-4 z-40 mx-auto max-w-4xl rounded-2xl border border-cyan-500/20 bg-slate-950/90 backdrop-blur-xl p-3 sm:px-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-left text-white select-none transition-all duration-300 ease-out ${
            bannerAnimation === "in"
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 -translate-y-4 scale-95 pointer-events-none"
          }`}
        >
          {/* Content */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 hidden sm:flex">
              <Sparkles size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-cyan-500/10 text-cyan-400 text-[8px] font-black uppercase px-2 py-0.5 rounded">
                  PRO ASSISTANT
                </span>
                <h4 className="text-xs font-black text-white">{activeBanner.title}</h4>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed hidden md:block">
                {activeBanner.description}
              </p>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-end">
            <button
              onClick={handleUpgradeClick}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
            >
              Upgrade to Pro
            </button>
            <button
              onClick={handleCloseBanner}
              className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition"
              aria-label="Dismiss banner"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
