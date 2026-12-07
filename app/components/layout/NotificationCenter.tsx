"use client";

import { useState, useEffect } from "react";
import { Bell, Settings, Shield, Upload, MessageSquare, Info, Trash2, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/lib/settings-context";

// Map types to Lucide Icons
const getNotificationIcon = (type: "security" | "workflow" | "activity" | "system") => {
  switch (type) {
    case "security":
      return <Shield className="h-5 w-5 text-rose-500" />;
    case "workflow":
      return <Upload className="h-5 w-5 text-indigo-500" />;
    case "activity":
      return <MessageSquare className="h-5 w-5 text-sky-500" />;
    case "system":
      return <Info className="h-5 w-5 text-slate-400" />;
    default:
      return <Bell className="h-5 w-5 text-gray-400" />;
  }
};

export function NotificationCenter({ isOpen, setOpen }: { isOpen: boolean; setOpen: (isOpen: boolean) => void }) {
  const { notifications, markAllNotificationsAsRead, markNotificationAsRead, deleteNotification } = useSettings();
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    } else {
      const timer = setTimeout(() => {
        setIsRendered(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isRendered) {
    return null;
  }

  const unreadCount = notifications.filter((n) => n.isUnread).length;

  return (
    <>
      {/* Mobile backdrop */}
      <div 
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />

      {/* Pop-up Panel */}
      <div 
        id="notification-panel"
        onClick={(e) => e.stopPropagation()}
        className={`
          fixed bottom-4 left-4 right-4
          lg:absolute lg:top-12 lg:right-0 lg:left-auto lg:bottom-auto
          flex flex-col bg-white dark:bg-gray-900 
          rounded-xl shadow-2xl border border-gray-150 dark:border-gray-800 
          z-50 origin-bottom lg:origin-top-right
          transition-all duration-200 ease-out
          w-auto lg:w-[380px]
          max-h-[70vh] lg:max-h-[500px]
          ${isOpen ? "opacity-100 translate-y-0 lg:scale-100" : "opacity-0 translate-y-full lg:translate-y-0 lg:scale-95"}
        `}
      >
        {/* Sticky Header */}
        <div className="flex-shrink-0 p-4 border-b border-gray-100 dark:border-gray-850 flex justify-between items-center">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
            Notifications 
            {unreadCount > 0 && (
              <span className="text-[10px] font-mono font-bold text-white bg-indigo-600 rounded-full px-2 py-0.5">
                {unreadCount} new
              </span>
            )}
          </h3>
          <Link 
            href="/settings/notifications" 
            onClick={() => setOpen(false)}
            className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
            title="Notification Settings"
          >
            <Settings size={16} />
          </Link>
        </div>
        
        {/* Scrollable List */}
        <div className="flex-grow overflow-y-auto min-h-[220px]">
          {notifications.length > 0 ? (
            <ul className="divide-y divide-gray-100 dark:divide-gray-850">
              {notifications.map((n) => (
                <li 
                  key={n.id} 
                  className={`relative p-4 flex items-start gap-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition group cursor-pointer ${
                    n.isUnread ? "bg-indigo-50/10 dark:bg-indigo-950/10" : ""
                  }`}
                  onClick={() => markNotificationAsRead(n.id)}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className="flex-grow">
                    <p className={`text-xs ${n.isUnread ? "font-bold text-gray-950 dark:text-white" : "font-semibold text-gray-700 dark:text-gray-300"}`}>
                      {n.title}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-405 mt-0.5 leading-relaxed pr-6">{n.description}</p>
                    <span className="text-[10px] text-gray-400 mt-1 block font-medium">{n.time}</span>
                  </div>

                  {/* Actions (Dismiss / Read Dot) */}
                  <div className="absolute right-3 top-4 flex items-center gap-1.5">
                    {n.isUnread && (
                      <span className="h-2 w-2 rounded-full bg-indigo-650 bg-indigo-600 block shrink-0" />
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(n.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition"
                      title="Delete notification"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-8 mt-4 select-none">
              <Bell size={40} className="text-gray-300 dark:text-gray-750 mb-3" />
              <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">All caught up!</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-[200px]">You have no new updates or critical alert events.</p>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex-shrink-0 p-3 bg-gray-50 dark:bg-gray-800/20 border-t border-gray-100 dark:border-gray-850 flex justify-between">
          <button 
            onClick={markAllNotificationsAsRead}
            disabled={unreadCount === 0}
            className="text-[11px] font-bold text-indigo-650 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1 hover:underline transition"
          >
            <CheckCheck size={12} />
            Mark all as read
          </button>
          <Link 
            href="/notifications" 
            onClick={() => setOpen(false)}
            className="text-[11px] font-bold text-indigo-650 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 hover:underline transition"
          >
            View All
          </Link>
        </div>
      </div>
    </>
  );
}
