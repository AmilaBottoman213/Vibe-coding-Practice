"use client";

import { useState } from "react";

const Toggle = ({ enabled, setEnabled }: { enabled: boolean; setEnabled: (enabled: boolean) => void }) => (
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
);

const notificationSettings = [
  { id: "new-login", title: "New Login Notifications", description: "Get notified when a login occurs on a new device." },
  { id: "password-change", title: "Password Change Alerts", description: "Receive a notification if your profile password is changed." },
  { id: "2fa-change", title: "2FA Changes", description: "Be alerted when Two-Factor Authentication settings are updated." },
  { id: "recovery-change", title: "Recovery Method Updates", description: "Get notified if your recovery email or phone is changed." },
];

export function SecurityNotifications() {
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    "new-login": true,
    "password-change": true,
    "2fa-change": true,
    "recovery-change": true,
  });

  const handleToggle = (id: string) => {
    setNotifications((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Security Notifications</h2>
        <p className="mt-1 text-xs text-gray-400">
          Configure active security alerts and device monitoring warnings.
        </p>
      </div>

      <ul className="divide-y divide-white/5 select-none">
        {notificationSettings.map((setting) => (
          <li key={setting.id} className="p-6 flex justify-between items-center hover:bg-white/[0.01] transition duration-200">
            <div>
              <p className="font-bold text-xs text-white">{setting.title}</p>
              <p className="text-[10.5px] text-gray-500 mt-1 leading-normal">{setting.description}</p>
            </div>
            <Toggle 
              enabled={notifications[setting.id]}
              setEnabled={() => handleToggle(setting.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
