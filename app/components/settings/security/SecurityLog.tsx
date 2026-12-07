"use client";

import { Shield, LogIn, Key, Mail } from 'lucide-react';

const securityLogData = [
  {
    icon: LogIn,
    event: 'Successful Login',
    timestamp: '2026-07-14 10:30 AM',
    details: 'Chrome on Windows 11, New York, USA'
  },
  {
    icon: Key,
    event: 'Password Changed',
    timestamp: '2026-06-01 09:00 AM',
    details: 'Chrome on Windows 11, New York, USA'
  },
  {
    icon: Shield,
    event: '2FA Enabled',
    timestamp: '2026-05-15 03:45 PM',
    details: 'iPhone 15 Pro, San Francisco, USA'
  },
  {
    icon: Mail,
    event: 'Recovery Email Added',
    timestamp: '2026-05-15 03:40 PM',
    details: 'iPhone 15 Pro, San Francisco, USA'
  },
];

export function SecurityLog() {
  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Security Log</h2>
        <p className="mt-1 text-xs text-gray-400">
          A detailed timeline of security-related events on your account.
        </p>
      </div>

      <ul className="divide-y divide-white/5 select-none">
        {securityLogData.map((log, index) => {
          const Icon = log.icon;
          return (
            <li key={index} className="p-5 flex items-center space-x-4 hover:bg-white/[0.01] transition duration-200">
              <div className="p-2.5 bg-slate-900/40 border border-white/5 rounded-xl text-cyan-400">
                <Icon size={16} />
              </div>
              <div className="flex-grow">
                <p className="font-bold text-xs text-white">{log.event}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{log.details}</p>
              </div>
              <p className="text-[9px] text-gray-450 font-bold font-mono text-right">{log.timestamp}</p>
            </li>
          );
        })}
      </ul>

      <div className="p-4 bg-white/[0.01] rounded-b-3xl border-t border-white/10 text-center select-none">
        <button className="text-xs font-black text-cyan-400 hover:text-cyan-300 transition">
          Load more activity
        </button>
      </div>
    </div>
  );
}
