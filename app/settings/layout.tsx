"use client";

import { useSettings } from "@/lib/settings-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SettingsNav } from "@/app/components/settings/SettingsNav";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useSettings();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] bg-grid-pattern-dark text-slate-100 flex flex-col md:flex-row pt-20">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-950/60 backdrop-blur-md p-6 border-b md:border-b-0 md:border-r border-white/5 flex-shrink-0">
        <h2 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 uppercase tracking-widest mb-6">
          System Preferences
        </h2>
        <SettingsNav />
      </aside>
      
      {/* Settings Panel Content */}
      <main className="flex-1 p-6 sm:p-10 max-w-5xl overflow-y-auto">
        <div className="animate-in fade-in duration-300">
          {children}
        </div>
      </main>
    </div>
  );
}
