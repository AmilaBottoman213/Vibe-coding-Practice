"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, CheckCircle2 } from "lucide-react";
import { useSettings } from "@/lib/settings-context";

const PasswordRequirement = ({ meets, text }: { meets: boolean; text: string }) => (
  <li className={`text-[10.5px] flex items-center gap-1.5 transition duration-200 ${meets ? "text-emerald-400 font-bold" : "text-gray-500"}`}>
    <span className={meets ? "text-emerald-400 font-bold" : "text-gray-600"}>
      {meets ? "✓" : "○"}
    </span>
    {text}
  </li>
);

export function PasswordManagement() {
  const { changePassword } = useSettings();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [success, setSuccess] = useState(false);

  // Validation logic
  const validations = {
    minLength: newPassword.length >= 12,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
    specialChar: /[!@#$%^&*()_+={}\[\]|\\:;"'<>,.?/~`]/.test(newPassword)
  };

  const allValid = Object.values(validations).every(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allValid) return;
    
    changePassword();
    setSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleGenerate = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let generated = "";
    for (let i = 0; i < 16; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(generated);
    setShowNew(true);
  };

  return (
    <div className="glass-card rounded-3xl border border-white/10 relative text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      {success && (
        <div className="absolute top-4 right-4 flex items-center gap-2 bg-emerald-950/95 border border-emerald-500/30 text-emerald-300 px-3 py-2 rounded-xl text-xs font-bold animate-in fade-in duration-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>Password updated successfully!</span>
        </div>
      )}

      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Password Management</h2>
        <p className="mt-1 text-xs text-gray-400">
          Update your account access credentials periodically for security audits.
        </p>
      </div>
      
      <div className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2" htmlFor="current-password">
              Current Password
            </label>
            <div className="relative">
              <input
                id="current-password"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 pr-11 text-xs text-white focus:outline-none focus:border-cyan-500"
                required
              />
              <button 
                type="button" 
                onClick={() => setShowCurrent(!showCurrent)} 
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-white"
              >
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="relative">
            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2" htmlFor="new-password">
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 pr-11 text-xs text-white focus:outline-none focus:border-cyan-500"
                required
              />
              <button 
                type="button" 
                onClick={() => setShowNew(!showNew)} 
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-white"
              >
                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="p-4 bg-white/[0.01] rounded-2xl border border-white/5 select-none">
            <h4 className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-3">Validation Requirements</h4>
            <ul className="space-y-1.5 grid grid-cols-1 sm:grid-cols-2">
              <PasswordRequirement meets={validations.minLength} text="Minimum 12 characters" />
              <PasswordRequirement meets={validations.uppercase} text="Contains uppercase letter" />
              <PasswordRequirement meets={validations.lowercase} text="Contains lowercase letter" />
              <PasswordRequirement meets={validations.number} text="Contains number digit" />
              <PasswordRequirement meets={validations.specialChar} text="Contains special character" />
            </ul>
          </div>

          <div className="flex justify-between items-center pt-2 select-none">
            <button
              type="button"
              onClick={handleGenerate}
              className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 hover:underline transition"
            >
              <KeyRound size={14} />
              Generate Strong Password
            </button>
            <button
              type="submit"
              disabled={!allValid}
              className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-40 text-white rounded-xl text-xs font-black transition shadow-lg active:scale-98"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
