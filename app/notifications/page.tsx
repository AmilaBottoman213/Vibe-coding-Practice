"use client";

import React, { useState, useEffect } from "react";
import { 
  Bell, Shield, Upload, MessageSquare, Info, Trash2, 
  Check, CheckCheck, AlertCircle, Inbox, X 
} from "lucide-react";
import { useSettings } from "@/lib/settings-context";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Map types to Lucide Icons
const getIcon = (type: "security" | "workflow" | "activity" | "system") => {
  switch (type) {
    case "security":
      return (
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
          <Shield className="h-[18px] w-[18px]" />
        </div>
      );
    case "workflow":
      return (
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <Upload className="h-[18px] w-[18px]" />
        </div>
      );
    case "activity":
      return (
        <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
          <MessageSquare className="h-[18px] w-[18px]" />
        </div>
      );
    case "system":
      return (
        <div className="p-2.5 rounded-xl bg-slate-800 border border-white/5 text-gray-400">
          <Info className="h-[18px] w-[18px]" />
        </div>
      );
    default:
      return (
        <div className="p-2.5 rounded-xl bg-slate-800 border border-white/5 text-gray-400">
          <Bell className="h-[18px] w-[18px]" />
        </div>
      );
  }
};

export default function NotificationsDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const { 
    isAuthenticated,
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    deleteNotification 
  } = useSettings();
  const router = useRouter();
  
  const [activeFilter, setActiveFilter] = useState<"all" | "unread" | "security" | "workflow" | "activity" | "system">("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push("/");
    }
  }, [mounted, isAuthenticated, router]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  if (!mounted || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#07080b] bg-grid-pattern-dark text-slate-100 pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-5xl animate-pulse">
          <div className="h-8 w-48 bg-white/5 rounded mb-2" />
          <div className="h-4 w-72 bg-white/5 rounded mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="h-[200px] bg-white/5 rounded-2xl lg:col-span-1" />
            <div className="h-[400px] bg-white/5 rounded-2xl lg:col-span-3" />
          </div>
        </div>
      </div>
    );
  }

  // Filter lists
  const filteredList = notifications.filter((n) => {
    if (activeFilter === "unread") return n.isUnread;
    if (activeFilter === "all") return true;
    return n.type === activeFilter;
  });

  // Calculate statistics
  const totalCount = notifications.length;
  const unreadCount = notifications.filter((n) => n.isUnread).length;
  const securityCount = notifications.filter((n) => n.type === "security").length;
  const workflowCount = notifications.filter((n) => n.type === "workflow").length;
  const activityCount = notifications.filter((n) => n.type === "activity").length;
  const systemCount = notifications.filter((n) => n.type === "system").length;

  const handleMarkAll = () => {
    markAllNotificationsAsRead();
    triggerToast("All notifications marked as read.");
  };

  const handleClearSingle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNotification(id);
    triggerToast("Notification deleted.");
  };

  return (
    <div className="min-h-screen bg-[#07080b] bg-grid-pattern-dark text-slate-100 pt-32 pb-20 select-none">
      <div className="container mx-auto px-4 max-w-5xl relative">
        {/* Toast popup */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-cyan-950/95 border border-cyan-500/30 text-cyan-300 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold animate-in slide-in-from-bottom duration-200">
            <Check className="h-[18px] w-[18px] text-cyan-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 text-left">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Notification Center</h1>
            <p className="mt-1.5 text-xs text-gray-400 leading-relaxed">
              Manage alerts relating to your RAW engine computations, Lightroom presets, and account security logs.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 bg-white/5 hover:bg-white/10 text-xs font-bold transition active:scale-[0.98]"
            >
              <CheckCheck className="h-4 w-4 text-cyan-400" />
              Mark All Read
            </button>
          )}
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Left Panel: Category Filter List */}
          <div className="glass-card rounded-3xl border border-white/10 p-4 space-y-1 lg:col-span-1 text-left">
            <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-3.5 mb-3">Channels</h3>
            {[
              { id: "all", label: "All Updates", count: totalCount },
              { id: "unread", label: "Unread", count: unreadCount, highlight: unreadCount > 0 },
              { id: "security", label: "Security Logs", count: securityCount },
              { id: "workflow", label: "Workflow Processing", count: workflowCount },
              { id: "activity", label: "Creative Activity", count: activityCount },
              { id: "system", label: "System Alerts", count: systemCount }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeFilter === tab.id
                    ? "bg-white/10 text-white shadow-inner border border-white/5"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono ${
                  activeFilter === tab.id
                    ? "bg-white/10 text-cyan-400"
                    : tab.highlight
                    ? "bg-rose-950/20 text-rose-400 font-bold border border-rose-900/10"
                    : "bg-white/5 text-gray-500"
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Right Panel: Large Scrollable Notifications Stream */}
          <div className="lg:col-span-3 space-y-6">
            
            {filteredList.length > 0 ? (
              <div className="glass-card rounded-3xl border border-white/10 overflow-hidden divide-y divide-white/5 text-left">
                {filteredList.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => markNotificationAsRead(notif.id)}
                    className={`p-5 flex items-start gap-4 hover:bg-white/[0.01] transition group cursor-pointer relative ${
                      notif.isUnread ? "bg-white/[0.01]" : ""
                    }`}
                  >
                    {/* Visual state icon */}
                    <div className="shrink-0">
                      {getIcon(notif.type)}
                    </div>

                    {/* Content text */}
                    <div className="flex-grow pr-10">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <h4 className={`text-xs ${notif.isUnread ? "font-black text-white" : "font-bold text-slate-300"}`}>
                          {notif.title}
                        </h4>
                        <span className="text-[9.5px] text-gray-500 font-bold sm:ml-auto shrink-0 mt-0.5">
                          {notif.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{notif.description}</p>
                      
                      <div className="flex items-center gap-2 mt-3 select-none">
                        <span className={`text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                          notif.type === "security"
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            : notif.type === "workflow"
                            ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                            : notif.type === "activity"
                            ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                            : "bg-white/5 text-gray-400 border-white/5"
                        }`}>
                          {notif.type}
                        </span>
                        {notif.isUnread && (
                          <span className="text-[8.5px] text-cyan-400 font-black uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20 animate-pulse">
                            New Alert
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions panel */}
                    <div className="absolute right-5 top-5 flex items-center gap-2">
                      {notif.isUnread && (
                        <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-glow shrink-0" title="Unread" />
                      )}
                      <button
                        onClick={(e) => handleClearSingle(notif.id, e)}
                        className="p-1.5 text-gray-500 hover:text-white rounded-xl hover:bg-white/5 transition shrink-0"
                        title="Dismiss notification"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card rounded-3xl border border-white/10 p-16 text-center shadow-2xl flex flex-col items-center justify-center">
                <Inbox size={40} className="text-slate-800 mb-4" />
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider">No updates registered</h3>
                <p className="text-[10px] text-gray-500 mt-2 max-w-xs leading-relaxed font-normal">
                  There are no logs found for the <strong>{activeFilter}</strong> channel category at this moment.
                </p>
              </div>
            )}

            {/* Quick Tips panel */}
            <div className="bg-cyan-950/10 border border-cyan-500/10 rounded-3xl p-5 flex gap-3.5 items-start text-left select-none">
              <AlertCircle className="h-[18px] w-[18px] text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-black text-cyan-400 uppercase tracking-wider">Channel Preferences</h4>
                <p className="text-[10.5px] text-gray-400 leading-relaxed mt-1">
                  You can fine-tune which triggers result in email dispatches or in-app popups. Go to the <Link href="/settings/notifications" className="underline font-bold text-cyan-400 hover:text-cyan-300">Notification Settings Page</Link> to adjust specific categories.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
