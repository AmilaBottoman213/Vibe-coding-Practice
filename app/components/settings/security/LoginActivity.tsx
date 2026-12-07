"use client";

import { Monitor, Smartphone, Tablet, LogOut } from "lucide-react";
import { useSettings } from "@/lib/settings-context";

const DeviceIcon = ({ device }: { device: string }) => {
  const devLower = device.toLowerCase();
  if (devLower.includes("chrome") || devLower.includes("firefox") || devLower.includes("windows") || devLower.includes("linux")) return <Monitor size={20} className="text-cyan-400" />;
  if (devLower.includes("safari") || devLower.includes("ios") || devLower.includes("iphone") || devLower.includes("mobile")) return <Smartphone size={20} className="text-cyan-400" />;
  if (devLower.includes("tablet") || devLower.includes("ipad")) return <Tablet size={20} className="text-cyan-400" />;
  return <Monitor size={20} className="text-cyan-400" />;
};

export function LoginActivity() {
  const { loginHistory, revokeSession } = useSettings();

  const handleSignOutSession = (id: string, device: string) => {
    if (confirm(`Are you sure you want to sign out of session: ${device}?`)) {
      revokeSession(id);
    }
  };

  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Login Activity</h2>
        <p className="mt-1 text-xs text-gray-400">
          History log of browser terminals requesting workspace lookups.
        </p>
      </div>

      <ul className="divide-y divide-white/5 select-none">
        {loginHistory.map((session, index) => (
          <li key={session.id || index} className="p-6 flex justify-between items-center hover:bg-white/[0.01] transition duration-200">
            <div className="flex items-center space-x-4">
              <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900/40">
                <DeviceIcon device={session.device} />
              </div>
              
              <div>
                <p className="font-bold text-xs text-white flex items-center">
                  {session.device}
                  {session.status === "Failed" && (
                    <span className="ml-2 text-[9px] font-black uppercase tracking-wider bg-red-955 bg-red-950/20 text-red-400 px-2 py-0.5 rounded-lg border border-red-500/10">
                      Failed Login
                    </span>
                  )}
                </p>
                <p className="text-[10px] text-gray-500 mt-1 font-mono">IP Address: {session.ip}</p>
                <p className="text-[9px] text-gray-650 text-gray-450 mt-1 font-bold">{new Date(session.date).toLocaleString()}</p>
              </div>
            </div>

            {index === 0 && session.status === "Success" ? (
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                Current session
              </span>
            ) : (
              session.status === "Success" && (
                <button
                  onClick={() => handleSignOutSession(session.id, session.device)}
                  className="flex items-center text-xs font-bold text-red-400 hover:text-red-300 transition"
                >
                  <LogOut size={14} className="mr-1" />
                  Sign out
                </button>
              )
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
