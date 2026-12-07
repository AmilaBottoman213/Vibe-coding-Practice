"use client";

import { Aperture, GitMerge, Trash2 } from "lucide-react";
import { useSettings } from "@/lib/settings-context";

const AppIcon = ({ name }: { name: string }) => {
  const lower = name.toLowerCase();
  if (lower.includes("lightroom")) return <Aperture size={20} className="text-cyan-400" />;
  if (lower.includes("figma")) return <GitMerge size={20} className="text-purple-400" />;
  return <Aperture size={20} className="text-gray-400" />;
};

export function ConnectedApps() {
  const { connectedApps, revokeApp } = useSettings();

  const handleRevoke = (id: string, name: string) => {
    if (confirm(`Are you sure you want to revoke access for ${name}?`)) {
      revokeApp(id);
    }
  };

  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Connected Applications</h2>
        <p className="mt-1 text-xs text-gray-400">
          Manage third-party integrations linked to your look storage files.
        </p>
      </div>

      <div className="space-y-4 p-6 sm:p-8 select-none">
        {connectedApps.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-xs text-gray-500">No applications are connected to your account.</p>
          </div>
        ) : (
          connectedApps.map((app) => (
            <div key={app.id} className="flex justify-between items-start p-4 border border-white/5 rounded-2xl bg-slate-900/10 hover:border-white/10 transition">
              <div className="flex items-center space-x-4">
                <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900/40">
                  <AppIcon name={app.name} />
                </div>
                <div>
                  <p className="font-bold text-xs text-white">{app.name}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {app.permissions.map((perm) => (
                      <span key={perm} className="text-[9px] font-bold bg-white/5 text-gray-400 px-2 py-0.5 rounded border border-white/5 font-mono">
                        {perm}
                      </span>
                    ))}
                  </div>
                  <p className="text-[9px] text-gray-500 mt-2 font-bold">Connected: {new Date(app.dateConnected).toLocaleDateString()}</p>
                </div>
              </div>
              <button
                onClick={() => handleRevoke(app.id, app.name)}
                className="p-2 text-red-400 hover:text-red-300 hover:bg-white/5 rounded-xl transition shrink-0"
                title="Revoke App Access"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
