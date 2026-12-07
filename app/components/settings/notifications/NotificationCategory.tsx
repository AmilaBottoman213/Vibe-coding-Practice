import React from "react";

export function NotificationCategory({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">{title}</h2>
        <p className="mt-1 text-xs text-gray-400">
          {description}
        </p>
      </div>
      <div className="divide-y divide-white/5 px-6 sm:px-8">
        {children}
      </div>
    </div>
  );
}
