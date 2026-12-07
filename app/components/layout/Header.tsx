
'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Home, Settings, Image as ImageIcon, Bell, LogOut } from 'lucide-react';
import AuthModal from '../AuthModal';
import { NotificationCenter } from './NotificationCenter';
import { useSettings } from '@/lib/settings-context';

const navItems = [
  { name: 'Home', icon: Home, href: '/' },
  { name: 'Photos', icon: ImageIcon, href: '/photos' },
  { name: 'Settings', icon: Settings, href: '/settings/account' },
];

export function Header() {
  const pathname = usePathname();
  const { isAuthenticated, user, signOut, notifications } = useSettings();
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  
  const profileButtonRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications ? notifications.filter(n => n.isUnread).length : 0;

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {

      if (
        profileButtonRef.current &&
        !profileButtonRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      <header className="fixed top-4 left-4 right-4 z-40 rounded-2xl glass-card border border-white/10 shadow-lg shadow-black/30 transition-all duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center shadow-md shadow-cyan-500/10 group-hover:scale-105 transition duration-300">
                  <Camera className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-md sm:text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 tracking-tight">
                  Look Analyser<span className="text-cyan-400">.</span>
                </h1>
              </Link>
            </div>
            <nav className="flex items-center gap-6">
              <div className="hidden md:flex md:space-x-1">
                {navItems.map((item) => {
                  const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition duration-200 ${
                        isActive
                          ? "bg-white/10 text-white shadow-inner border border-white/5"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <item.icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : ''}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
              <div className="flex items-center ml-1 sm:ml-2 border-l border-white/10 pl-3 sm:pl-6 gap-2">
                <div 
                  className="relative"
                  onMouseEnter={() => setNotificationsOpen(true)}
                  onMouseLeave={() => setNotificationsOpen(false)}
                >
                    <Link 
                      href="/notifications" 
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Notifications"
                      className="relative p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition block"
                    >
                        <Bell className="h-[18px] w-[18px]" />
                        {unreadCount > 0 && (
                          <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-rose-500 animate-pulse ring-2 ring-gray-950"></span>
                        )}
                    </Link>
                    <NotificationCenter isOpen={isNotificationsOpen} setOpen={setNotificationsOpen} />
                </div>
                
                {isAuthenticated ? (
                  <div className="relative" ref={profileButtonRef}>
                    <button
                      onClick={() => setProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2 focus:outline-none group"
                    >
                      <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-white/20 flex items-center justify-center text-xs font-extrabold text-white transition-all group-hover:scale-105 shadow-md shadow-indigo-500/10">
                        {user.displayName.substring(0, 2).toUpperCase()}
                      </div>
                    </button>
                    
                    {isProfileOpen && (
                      <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-white/10 bg-slate-950 p-2 shadow-2xl text-white animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                        <div className="px-3 py-2 border-b border-white/5">
                          <span className="block text-xs font-black truncate text-white">{user.displayName}</span>
                          <span className="block text-[10px] text-gray-500 truncate mt-0.5">{user.email}</span>
                          <span className="inline-block bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 text-[9px] font-black px-2.5 py-0.5 rounded-full mt-2 border border-indigo-500/30">
                            {user.plan} Plan
                          </span>
                        </div>
                        
                        <div className="mt-1.5 space-y-0.5">
                          <Link
                            href="/settings/account"
                            onClick={() => setProfileOpen(false)}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-300 hover:bg-white/5 hover:text-white transition"
                          >
                            <Settings className="h-4 w-4" />
                            Settings
                          </Link>
                          <button
                            onClick={() => { signOut(); setProfileOpen(false); }}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition text-left"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                      onClick={() => setAuthModalOpen(true)}
                      className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 sm:px-4 py-2 text-xs font-bold text-white hover:opacity-95 shadow-md shadow-cyan-500/10 hover:scale-[1.02] transition duration-200 whitespace-nowrap"
                  >
                      Sign In
                  </button>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>
      {isAuthModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
    </>
  );
}
