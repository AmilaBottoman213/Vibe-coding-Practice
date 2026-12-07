import React from "react";

interface SettingsCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function SettingsCard({
  title,
  description,
  children,
  footer,
}: SettingsCardProps) {
  return (
    <div className="glass-card rounded-2xl border border-white/10 shadow-xl overflow-hidden text-slate-100 mb-6">
      <div className="p-6 sm:p-8">
        <h3 className="text-sm font-black text-white uppercase tracking-wider">{title}</h3>
        <p className="mt-1 text-xs text-gray-400 leading-relaxed">{description}</p>
        <div className="mt-6">{children}</div>
      </div>
      {footer && (
        <div className="bg-white/[0.02] px-6 py-4 border-t border-white/10 flex items-center justify-between">
          {footer}
        </div>
      )}
    </div>
  );
}
