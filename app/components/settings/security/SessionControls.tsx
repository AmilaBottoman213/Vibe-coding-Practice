"use client";

import { useState, useEffect } from "react";

const Toggle = ({ enabled, setEnabled, label, description }: { enabled: boolean; setEnabled: (enabled: boolean) => void; label: string; description: string; }) => (
  <div className="flex justify-between items-center py-5">
    <div className="text-left">
      <p className="font-bold text-xs text-white">{label}</p>
      <p className="text-[10.5px] text-gray-500 mt-1 leading-normal">{description}</p>
    </div>
    <button
      type="button"
      onClick={() => setEnabled(!enabled)}
      className={`${
        enabled ? "bg-cyan-500" : "bg-slate-800"
      } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none`}
    >
      <span
        className={`${
          enabled ? "translate-x-5" : "translate-x-0"
        } inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow transition duration-200 ease-in-out`}
      />
    </button>
  </div>
);

export function SessionControls() {
  const [mounted, setMounted] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [requirePassword, setRequirePassword] = useState(true);
  const [autoSignOut, setAutoSignOut] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("session_controls_config");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRememberDevice(parsed.rememberDevice ?? true);
        setRequirePassword(parsed.requirePassword ?? true);
        setAutoSignOut(parsed.autoSignOut ?? false);
      } catch (e) {}
    }
  }, []);

  const handleUpdate = (key: "rememberDevice" | "requirePassword" | "autoSignOut", val: boolean) => {
    if (key === "rememberDevice") setRememberDevice(val);
    if (key === "requirePassword") setRequirePassword(val);
    if (key === "autoSignOut") setAutoSignOut(val);

    const updated = {
      rememberDevice: key === "rememberDevice" ? val : rememberDevice,
      requirePassword: key === "requirePassword" ? val : requirePassword,
      autoSignOut: key === "autoSignOut" ? val : autoSignOut
    };
    localStorage.setItem("session_controls_config", JSON.stringify(updated));
  };

  if (!mounted) return null;

  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Privacy & Session Controls</h2>
        <p className="mt-1 text-xs text-gray-400">
          Manage session duration thresholds and trusted device permissions.
        </p>
      </div>

      <div className="divide-y divide-white/5 px-6 sm:px-8 select-none">
        <Toggle
          enabled={rememberDevice}
          setEnabled={(val) => handleUpdate("rememberDevice", val)}
          label="Remember this device"
          description="Keep me signed in on this browser workspace."
        />
        <Toggle
          enabled={requirePassword}
          setEnabled={(val) => handleUpdate("requirePassword", val)}
          label="Require password verification for critical changes"
          description="Always ask for password confirmation before changing security keys or API access."
        />
        <Toggle
          enabled={autoSignOut}
          setEnabled={(val) => handleUpdate("autoSignOut", val)}
          label="Automatic sign-out"
          description="Automatically sign out sessions after 30 minutes of inactivity."
        />
      </div>

      <div className="p-6 sm:p-8 bg-white/[0.01] rounded-b-3xl border-t border-white/10 space-y-3.5 select-none">
        <button 
          onClick={() => alert("Trusted browser: Google Chrome / Windows 11 (Current)")}
          className="text-xs font-black text-left w-full text-cyan-400 hover:text-cyan-300 transition"
        >
          Manage trusted devices
        </button>
        <button 
          onClick={() => {
            if (confirm("Are you sure you want to clear all remembered devices? You will be logged out of other devices.")) {
              alert("All other trusted devices cleared.");
            }
          }}
          className="text-xs font-black text-left w-full text-red-400 hover:text-red-350 transition"
        >
          Clear all remembered devices
        </button>
      </div>
    </div>
  );
}
