"use client";

import { useState, useEffect } from "react";
import { SettingsCard } from "../../components/settings/SettingsCard";
import { useSettings } from "@/lib/settings-context";
import { useRouter } from "next/navigation";
import { CheckCircle2, User, Camera, Trash } from "lucide-react";

export default function AccountSettingsPage() {
  const { user, updateProfile, deleteAccount } = useSettings();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  // Sync inputs with user object on mount/update
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setUsername(user.username);
    }
  }, [user]);

  const handleSave = () => {
    updateProfile(displayName, username);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete your account? This will erase all your API keys, webhooks, and local configurations. This action is irreversible.")) {
      deleteAccount();
      router.push("/");
    }
  };

  return (
    <div className="space-y-6 text-slate-100 max-w-2xl text-left">
      {/* Toast Alert */}
      {saved && (
        <div className="fixed bottom-6 right-6 z-55 flex items-center gap-2.5 bg-emerald-950/95 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold animate-in slide-in-from-bottom duration-250">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          <span>Profile settings successfully saved!</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Account Configuration</h1>
        <p className="mt-1 text-xs text-gray-400">
          Modify your active profile credentials and workspace handles.
        </p>
      </div>

      {/* Profile Details Card */}
      <SettingsCard
        title="Profile Details"
        description="Public identification parameters linked to look preset shares."
        footer={
          <div className="flex justify-end w-full">
            <button
              onClick={handleSave}
              className="inline-flex justify-center py-2.5 px-5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-cyan-500 to-blue-600 shadow-md shadow-cyan-500/10 transition active:scale-98"
            >
              Save Profile
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Avatar Upload Mock */}
          <div className="flex items-center gap-4.5">
            <div className="relative group h-16 w-16 rounded-full overflow-hidden bg-slate-900 border border-white/10 flex items-center justify-center select-none">
              <User className="h-7 w-7 text-gray-500" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-200 cursor-pointer">
                <Camera className="h-4 w-4 text-white" />
              </div>
            </div>
            <div>
              <span className="block text-xs font-bold text-white">Avatar Image</span>
              <span className="block text-[10px] text-gray-500 mt-1">Supports PNG, JPG up to 2MB.</span>
            </div>
          </div>

          <div>
            <label htmlFor="display-name" className="block text-[10.5px] font-bold text-gray-400 mb-2">
              Display Name
            </label>
            <input
              type="text"
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="block w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-[10.5px] font-bold text-gray-400 mb-2">
              Workspace Username
            </label>
            <div className="flex rounded-xl border border-white/10 overflow-hidden bg-slate-950">
              <span className="inline-flex items-center px-3 bg-white/5 text-gray-500 text-xs select-none border-r border-white/10 font-medium">
                lookengine.io/
              </span>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-grow block bg-transparent p-3 text-xs text-white focus:outline-none"
              />
            </div>
            <p className="mt-2 text-[10px] text-gray-500">Your unique public identifier on the Look Analyser platform.</p>
          </div>
        </div>
      </SettingsCard>

      {/* Danger Zone Card */}
      <SettingsCard
        title="Danger Zone"
        description="Irreversible account parameters."
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h4 className="font-black text-red-400 text-xs uppercase tracking-wider">Delete Look Engine Workspace</h4>
            <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">
              Permanently clear your developer configurations, active API keys, credit balances, and local caches.
            </p>
          </div>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-950/20 text-red-400 hover:bg-red-955 hover:bg-red-950/40 text-xs font-black transition active:scale-98 shrink-0 border border-red-500/10"
          >
            <Trash className="h-4 w-4" /> Delete Account
          </button>
        </div>
      </SettingsCard>
    </div>
  );
}
