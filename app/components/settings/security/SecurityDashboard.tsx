"use client";

import { Shield, Lock, Smartphone, Mail, Key, Briefcase, Clock, Activity } from "lucide-react";
import { useSettings } from "@/lib/settings-context";

const getStatusColor = (score: number) => {
  if (score >= 90) return "text-emerald-450 text-emerald-400";
  if (score >= 75) return "text-cyan-400";
  if (score >= 50) return "text-amber-400";
  return "text-rose-400";
};

const getStatusBg = (score: number) => {
  if (score >= 90) return "bg-emerald-500/10 border-emerald-500/20";
  if (score >= 75) return "bg-cyan-500/10 border-cyan-500/20";
  if (score >= 50) return "bg-amber-500/10 border-amber-500/20";
  return "bg-rose-500/10 border-rose-500/20";
};

export function SecurityDashboard() {
  const { mfaEnabled, securityScore, activeSessions, loginHistory } = useSettings();
  const scoreColor = getStatusColor(securityScore);
  const scoreBg = getStatusBg(securityScore);

  const lastLogin = loginHistory.find(h => h.status === "Success")?.date
    ? new Date(loginHistory.find(h => h.status === "Success")!.date).toLocaleString()
    : "No recent sessions";
    
  const recentSecurityActivity = loginHistory[0] 
    ? `${loginHistory[0].device} (${loginHistory[0].status})` 
    : "No recent activity";

  return (
    <div className="glass-card rounded-3xl border border-white/10 p-6 sm:p-8 text-slate-100 shadow-2xl text-left mb-6">
      <h2 className="text-sm font-black text-white uppercase tracking-wider mb-6">Security Overview</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Score */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10">
          <div className={`p-3 rounded-xl border ${scoreBg} ${scoreColor}`}>
            <Shield size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Security Score</p>
            <p className={`text-xl font-black mt-0.5 ${scoreColor}`}>{securityScore}%</p>
          </div>
        </div>

        {/* Password Strength */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10">
          <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <Lock size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Password Strength</p>
            <p className="text-xl font-black mt-0.5 text-white">Strong</p>
          </div>
        </div>

        {/* 2FA status */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10">
          <div className={`p-3 rounded-xl border ${
            mfaEnabled 
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-450 text-emerald-450 text-emerald-400" 
              : "border-amber-500/20 bg-amber-500/10 text-amber-400"
          }`}>
            <Smartphone size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">2FA Status</p>
            <p className="text-xl font-black mt-0.5 text-white">
              {mfaEnabled ? "Enabled" : "Disabled"}
            </p>
          </div>
        </div>

        {/* Email verification status */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10">
          <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-450 text-emerald-400">
            <Mail size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Email Status</p>
            <p className="text-xl font-black mt-0.5 text-white">Verified</p>
          </div>
        </div>

        {/* Recovery options */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10">
          <div className="p-3 rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
            <Key size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Recovery Methods</p>
            <p className="text-xl font-black mt-0.5 text-white">2 Active</p>
          </div>
        </div>

        {/* Session count */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10">
          <div className="p-3 rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <Briefcase size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Active Sessions</p>
            <p className="text-xl font-black mt-0.5 text-white">{activeSessions.length}</p>
          </div>
        </div>

      </div>

      {/* Activity logs */}
      <div className="mt-8 border-t border-white/5 pt-6 select-none">
        <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Recent Activity</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center space-x-4 p-3.5 rounded-2xl bg-white/[0.01] border border-white/5">
            <Clock size={16} className="text-gray-500" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Last Login</p>
              <p className="text-xs font-bold text-white mt-1">{lastLogin}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-3.5 rounded-2xl bg-white/[0.01] border border-white/5">
            <Activity size={16} className="text-gray-500" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Recent Security Event</p>
              <p className="text-xs font-bold text-white mt-1 truncate max-w-[200px]">{recentSecurityActivity}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
