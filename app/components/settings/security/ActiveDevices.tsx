"use client";

import { Monitor, Smartphone, Tablet, Trash2 } from "lucide-react";
import { useSettings } from "@/lib/settings-context";

const DeviceIcon = ({ os }: { os: string }) => {
  const osLower = os.toLowerCase();
  if (osLower.includes("windows")) return <Monitor size={20} className="text-cyan-400" />;
  if (osLower.includes("ios") || osLower.includes("iphone")) return <Smartphone size={20} className="text-cyan-400" />;
  if (osLower.includes("android")) return <Tablet size={20} className="text-cyan-400" />;
  if (osLower.includes("mac")) return <Monitor size={20} className="text-cyan-400" />;
  return <Monitor size={20} className="text-cyan-400" />;
};

export function ActiveDevices() {
  const { activeSessions, revokeSession } = useSettings();

  const handleRevoke = (id: string, isCurrent: boolean) => {
    if (isCurrent) {
      alert("Cannot revoke your current session directly. Use 'Sign Out' in the header to log out.");
      return;
    }
    if (confirm("Are you sure you want to log this device out?")) {
      revokeSession(id);
    }
  };

  const handleSignOutOthers = () => {
    if (confirm("Are you sure you want to log out of all other devices?")) {
      activeSessions.forEach((session) => {
        if (!session.isCurrent) {
          revokeSession(session.id);
        }
      });
      alert("Sign-out requests dispatched to all other devices.");
    }
  };

  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Active Devices</h2>
        <p className="mt-1 text-xs text-gray-400">
          Revoke console sessions on foreign terminal models.
        </p>
      </div>

      <div className="space-y-4 p-6 sm:p-8 select-none">
        {activeSessions.length === 0 ? (
          <p className="text-xs text-gray-500">No active sessions found.</p>
        ) : (
          activeSessions.map((session) => (
            <div key={session.id} className="flex justify-between items-center p-4 border border-white/5 rounded-2xl bg-slate-900/10 hover:border-white/10 transition">
              <div className="flex items-center space-x-4">
                <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900/40">
                  <DeviceIcon os={session.os} />
                </div>
                <div>
                  <p className="font-bold text-xs text-white flex items-center gap-2">
                    {session.os}
                    {session.isCurrent && (
                      <span className="text-[9px] font-black uppercase tracking-wider bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-lg">
                        Current Session
                      </span>
                    )}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-1">
                    {session.browser} • IP: {session.ip}
                  </p>
                  <p className="text-[9px] text-gray-650 text-gray-450 mt-1 font-bold">{session.date}</p>
                </div>
              </div>
              {!session.isCurrent && (
                <button
                  onClick={() => handleRevoke(session.id, session.isCurrent)}
                  className="p-2 text-red-400 hover:text-red-300 hover:bg-white/5 rounded-xl transition"
                  title="Revoke Session"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {activeSessions.length > 1 && (
        <div className="p-4 bg-white/[0.01] rounded-b-3xl border-t border-white/15 text-center">
          <button
            onClick={handleSignOutOthers}
            className="text-xs font-black text-cyan-400 hover:text-cyan-300 transition"
          >
            Sign out of all other devices
          </button>
        </div>
      )}
    </div>
  );
}
