'use client';

import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const themes = [
  { id: 'light', name: 'Light Profile', icon: Sun, desc: 'Clean high contrast details' },
  { id: 'dark', name: 'Dark Profile', icon: Moon, desc: 'Distraction-free dark workspace' },
  { id: 'system', name: 'System Default', icon: Monitor, desc: 'Sync with OS parameters' },
];

export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {themes.map((item) => (
          <div key={item.id} className="h-[120px] animate-shimmer-fast rounded-2xl border border-white/5 bg-white/5" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {themes.map((item) => {
        const Icon = item.icon;
        const isActive = theme === item.id;
        return (
          <div
            key={item.id}
            onClick={() => setTheme(item.id)}
            className={`cursor-pointer rounded-2xl p-5 text-left border transition-all duration-300 ${
              isActive
                ? 'border-cyan-500 bg-cyan-950/15 shadow-glow-cyan shadow-cyan-500/5'
                : 'border-white/5 bg-slate-900/20 hover:border-white/10 hover:bg-slate-900/30'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${isActive ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10' : 'bg-white/5 text-gray-400'}`}>
                <Icon className="w-5 h-5" />
              </div>
              {isActive && (
                <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-glow" />
              )}
            </div>
            <p className="text-xs font-black text-white">{item.name}</p>
            <p className="text-[10px] text-gray-500 mt-1 leading-normal">{item.desc}</p>
          </div>
        );
      })}
    </div>
  );
}
