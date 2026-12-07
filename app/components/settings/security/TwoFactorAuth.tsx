"use client";

import { useState } from "react";
import { ShieldCheck, ShieldOff, QrCode, Lock, Check } from "lucide-react";
import { useSettings } from "@/lib/settings-context";

export function TwoFactorAuth() {
  const { mfaEnabled, toggleMfa } = useSettings();
  const [isEnabling, setIsEnabling] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");

  const handleEnable = () => {
    setIsEnabling(true);
    setError("");
  };

  const handleDisable = () => {
    if (confirm("Are you sure you want to disable two-factor authentication? This reduces your account security score.")) {
      toggleMfa();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode.trim().length < 6) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }
    toggleMfa();
    setIsEnabling(false);
    setVerificationCode("");
  };

  return (
    <div className="glass-card rounded-3xl border border-white/10 relative text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Two-Factor Authentication (2FA)</h2>
        <p className="mt-1 text-xs text-gray-400">
          Enforce multi-factor verification tokens during console access attempts.
        </p>
      </div>

      {isEnabling ? (
        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="font-bold text-xs uppercase text-white tracking-wider">Scan QR Credentials</h3>
            <p className="text-[10.5px] text-gray-400 mt-1.5 leading-normal">
              Scan the visual token below using Google Authenticator, Authy, or compatible parameters.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-white/5 inline-block shrink-0">
              <div className="w-40 h-40 bg-gradient-to-tr from-cyan-950 via-slate-900 to-indigo-950 flex items-center justify-center border border-white/15 rounded-xl">
                <QrCode size={56} className="text-cyan-400 shadow-glow" />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className="block text-[8px] font-black text-gray-500 tracking-widest uppercase">Secret Key String</span>
                <span className="inline-block mt-1 font-mono bg-slate-950 border border-white/10 px-3 py-1.5 rounded-lg text-white font-bold select-all text-xs tracking-wider">
                  QWER TYUI OPAS DFGH
                </span>
              </div>

              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2" htmlFor="verification-code">
                    Verification Code
                  </label>
                  <input
                    id="verification-code"
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000 000"
                    className="w-full max-w-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-center text-xs text-white focus:outline-none focus:border-cyan-500 font-bold tracking-widest"
                    required
                  />
                  {error && <p className="text-[10px] text-rose-450 font-bold mt-2">{error}</p>}
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-xs font-black transition shadow-lg active:scale-98"
                  >
                    Verify & Enable
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEnabling(false)}
                    className="px-4 py-2.5 text-slate-350 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition border border-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : mfaEnabled ? (
        <div className="p-6 sm:p-8 space-y-4 select-none">
          <div className="flex items-center text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-2xl gap-3">
            <div className="p-1 bg-emerald-500 text-slate-950 rounded-full">
              <Check size={14} className="stroke-[3px]" />
            </div>
            <div>
              <span className="block font-black text-xs uppercase tracking-wider text-white">Two-Factor Shield Activated</span>
              <p className="text-[10.5px] text-emerald-300 mt-1 leading-normal">Your accounts is protected. Authentication tokens are active.</p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => alert("Simulated Recovery Codes:\n\n1234-5678\nABCD-EFGH\n9876-5432\nWXYZ-QRSP\n\nStore these in a safe place.")}
              className="px-4 py-2.5 border border-white/10 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 transition"
            >
               View Recovery Codes
            </button>
            <button
              onClick={handleDisable}
              className="px-4 py-2.5 border border-transparent text-xs font-bold rounded-xl text-red-400 bg-red-950/20 hover:bg-red-900/30 transition border-red-500/10"
            >
              Disable 2FA
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center text-amber-400 gap-2">
              <ShieldOff size={18} />
              <span className="font-black text-xs uppercase tracking-wider text-white">2FA Shield Disabled</span>
            </div>
            <p className="mt-2 text-xs text-gray-500 leading-relaxed font-normal">
              Protect your look data library files from potential brute-force exploits.
            </p>
          </div>
          <button
            onClick={handleEnable}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-xs font-black transition shadow-lg active:scale-98 shrink-0"
          >
            Enable 2FA Shield
          </button>
        </div>
      )}
    </div>
  );
}
