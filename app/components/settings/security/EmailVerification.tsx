"use client";

import { useState } from "react";
import { MailCheck, MailWarning, Send } from "lucide-react";

export function EmailVerification() {
  const [isVerified, setIsVerified] = useState(true);
  const [isChanging, setIsChanging] = useState(false);
  const [email, setEmail] = useState("user@example.com");

  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Email Address</h2>
        <p className="mt-1 text-xs text-gray-400">
          Manage the email address associated with your look engine profile.
        </p>
      </div>
      
      <div className="p-6 sm:p-8">
        <div className="flex justify-between items-center mb-4 select-none">
          <div>
            <p className="font-mono text-xs font-bold text-white bg-slate-950 px-3 py-1.5 rounded-lg border border-white/5 inline-block">{email}</p>
            {isVerified ? (
              <div className="flex items-center text-emerald-400 text-[10.5px] mt-2 font-bold">
                <MailCheck size={14} className="mr-1.5" />
                Verified Profile Email
              </div>
            ) : (
              <div className="flex items-center text-amber-400 text-[10.5px] mt-2 font-bold">
                <MailWarning size={14} className="mr-1.5" />
                Unverified Profile Email
              </div>
            )}
          </div>
          {!isVerified && (
            <button className="flex items-center text-xs font-black text-cyan-400 hover:text-cyan-300">
              <Send size={14} className="mr-1.5" />
              Resend Verification
            </button>
          )}
        </div>

        {isChanging ? (
          <form className="mt-6 border-t border-white/10 pt-6 space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2" htmlFor="new-email">
                New Email Address
              </label>
              <input
                id="new-email"
                type="email"
                defaultValue={email}
                className="w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2" htmlFor="confirm-password-email">
                Confirm with Password
              </label>
              <input
                id="confirm-password-email"
                type="password"
                className="w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
            
            <div className="flex items-center space-x-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-xs font-black transition shadow-lg active:scale-98"
              >
                Update Email
              </button>
              <button
                type="button"
                onClick={() => setIsChanging(false)}
                className="px-4 py-2.5 text-slate-350 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition border border-white/10"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 pt-4 border-t border-white/5 select-none">
            <button 
              onClick={() => setIsChanging(true)} 
              className="text-xs font-black text-cyan-400 hover:text-cyan-300 hover:underline"
            >
              Change Email Address
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
