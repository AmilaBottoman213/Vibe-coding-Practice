"use client";

import { useSettings } from "@/lib/settings-context";

interface CheckboxProps {
  label: string;
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

const Checkbox = ({ label, enabled, setEnabled }: CheckboxProps) => (
  <label className="flex items-center select-none cursor-pointer">
    <input
      type="checkbox"
      checked={enabled}
      onChange={() => setEnabled(!enabled)}
      className="h-4.5 w-4.5 text-cyan-500 rounded border-white/10 bg-slate-950 focus:ring-cyan-500 cursor-pointer"
    />
    <span className="ml-2 text-xs font-bold text-gray-400 hover:text-white transition">{label}</span>
  </label>
);

interface NotificationToggleProps {
  title: string;
  description: string;
  initiallyEnabled?: boolean;
}

export function NotificationToggle({ title, description, initiallyEnabled = true }: NotificationToggleProps) {
  const { notificationPreferences, updateNotification } = useSettings();

  // Load state from global context
  const pref = notificationPreferences[title] || { inApp: initiallyEnabled, email: initiallyEnabled };
  const inApp = pref.inApp;
  const email = pref.email;

  const setInApp = (val: boolean) => updateNotification(title, "inApp", val);
  const setEmail = (val: boolean) => updateNotification(title, "email", val);

  const isCritical = title.toLowerCase().includes("security") || title.toLowerCase().includes("password") || title.toLowerCase().includes("email changed");

  return (
    <div className="py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
      <div className="flex-grow pr-4">
        <p className="font-bold text-xs text-white">{title}</p>
        <p className="text-[10.5px] text-gray-500 mt-1 leading-normal max-w-lg">{description}</p>
      </div>
      
      <div className="flex items-center space-x-6 shrink-0">
        {isCritical ? (
          <span className="text-[9px] font-black uppercase tracking-widest text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20">
            Mandatory System Alert
          </span>
        ) : (
          <>
            <Checkbox label="In-App View" enabled={inApp} setEnabled={setInApp} />
            <Checkbox label="Email Dispatch" enabled={email} setEnabled={setEmail} />
          </>
        )}
      </div>
    </div>
  );
}
