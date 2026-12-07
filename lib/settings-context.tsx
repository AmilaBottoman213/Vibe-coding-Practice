"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Types
export interface UserProfile {
  displayName: string;
  username: string;
  email: string;
  plan: "Free" | "Pro" | "Enterprise";
  avatarUrl: string;
  emailVerified?: boolean;
}

export interface ActiveSession {
  id: string;
  os: string;
  browser: string;
  ip: string;
  date: string;
  isCurrent: boolean;
}

export interface ConnectedApp {
  id: string;
  name: string;
  permissions: string[];
  dateConnected: string;
}

export interface LoginHistoryEntry {
  id: string;
  date: string;
  status: "Success" | "Failed";
  ip: string;
  device: string;
}

export interface WorkspaceSettings {
  defaultDashboardView: "recent" | "pinned";
  defaultProjectSort: "modified" | "created" | "name";
  defaultProjectFilter: "all" | "mine" | "shared";
  autoSaveEnabled: boolean;
  trashRetentionDays: number;
  layoutPreset: "default" | "editing" | "culling" | "minimalist";
  canvasBg: "dark" | "medium" | "light";
  sidebarPosition: "left" | "right";
  showLeftPanel: boolean;
  showRightPanel: boolean;
  showFilmstrip: boolean;
  showHistogram: boolean;
}

export interface NotificationPref {
  inApp: boolean;
  email: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  isUnread: boolean;
  type: "security" | "workflow" | "activity" | "system";
}

// Initial Defaults
const DEFAULT_USER: UserProfile = {
  displayName: "John Doe",
  username: "johndoe",
  email: "john@example.com",
  plan: "Free",
  avatarUrl: "",
  emailVerified: true
};

const DEFAULT_SESSIONS: ActiveSession[] = [
  { id: "sess_1", os: "Windows 11", browser: "Google Chrome", ip: "192.168.1.45", date: "Active now", isCurrent: true },
  { id: "sess_2", os: "macOS Sonoma", browser: "Safari", ip: "192.168.1.92", date: "July 9, 2026 04:12 PM", isCurrent: false },
  { id: "sess_3", os: "iOS 17", browser: "Mobile Safari", ip: "172.56.21.8", date: "July 8, 2026 11:45 AM", isCurrent: false }
];

const DEFAULT_APPS: ConnectedApp[] = [
  { id: "app_1", name: "Adobe Lightroom Sync Connector", permissions: ["Read & Write Photos", "Export Presets"], dateConnected: "2026-06-15" },
  { id: "app_2", name: "Figma Look Importer Plugin", permissions: ["Read Projects"], dateConnected: "2026-07-02" }
];

const DEFAULT_HISTORY: LoginHistoryEntry[] = [
  { id: "hist_1", date: "2026-07-10T14:40:00Z", status: "Success", ip: "192.168.1.45", device: "Chrome (Windows)" },
  { id: "hist_2", date: "2026-07-09T18:15:00Z", status: "Success", ip: "192.168.1.45", device: "Chrome (Windows)" },
  { id: "hist_3", date: "2026-07-08T11:40:00Z", status: "Success", ip: "172.56.21.8", device: "Safari (iOS)" },
  { id: "hist_4", date: "2026-07-07T09:22:00Z", status: "Failed", ip: "203.0.113.12", device: "Firefox (Linux)" }
];

const DEFAULT_WORKSPACE: WorkspaceSettings = {
  defaultDashboardView: "recent",
  defaultProjectSort: "modified",
  defaultProjectFilter: "all",
  autoSaveEnabled: true,
  trashRetentionDays: 30,
  layoutPreset: "default",
  canvasBg: "dark",
  sidebarPosition: "left",
  showLeftPanel: true,
  showRightPanel: true,
  showFilmstrip: true,
  showHistogram: true
};

const DEFAULT_NOTIFS: Record<string, NotificationPref> = {
  "New device login": { inApp: true, email: true },
  "Password changed": { inApp: true, email: true },
  "Email changed": { inApp: true, email: true },
  "Security alerts": { inApp: true, email: true },
  "Image analysis completed": { inApp: true, email: false },
  "Preset imported": { inApp: true, email: false },
  "Export finished": { inApp: false, email: false },
  "Comments on your work": { inApp: true, email: true },
  "Likes on your work": { inApp: true, email: false },
  "New followers": { inApp: true, email: false },
  "New features": { inApp: true, email: false },
  "Scheduled maintenance": { inApp: true, email: true },
  "Product announcements": { inApp: false, email: false },
  "Featured creators": { inApp: false, email: false },
  "Newsletters": { inApp: false, email: false }
};

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  { 
    id: "notif_1",
    title: "New device login detected", 
    description: "A new device using Google Chrome on Windows was registered for your account in New York, USA.", 
    time: "5m ago", 
    isUnread: true,
    type: "security"
  },
  { 
    id: "notif_2",
    title: "Export complete", 
    description: "Your photo collection analysis for 'sunset-in-greece.jpg' has successfully compiled Lightroom lookup suggestions.", 
    time: "1h ago", 
    isUnread: true,
    type: "workflow"
  },
  { 
    id: "notif_3",
    title: "Comment on your preset", 
    description: "John Doe commented: 'This is an absolutely stunning shot! Love the tone curve presets.'", 
    time: "Yesterday", 
    isUnread: false,
    type: "activity"
  },
  {
    id: "notif_4",
    title: "Platform Maintenance Scheduled",
    description: "Scheduled maintenance will occur on Sunday at 02:00 UTC. System operations will experience minor latencies.",
    time: "2 days ago",
    isUnread: false,
    type: "system"
  }
];

interface SettingsContextType {
  isAuthenticated: boolean;
  user: UserProfile;
  mfaEnabled: boolean;
  securityScore: number;
  passwordStrength: string;
  activeSessions: ActiveSession[];
  connectedApps: ConnectedApp[];
  loginHistory: LoginHistoryEntry[];
  workspaceSettings: WorkspaceSettings;
  notificationPreferences: Record<string, NotificationPref>;
  notifications: NotificationItem[];
  
  // Actions
  updateProfile: (displayName: string, username: string) => void;
  updateEmail: (email: string) => void;
  updatePlan: (plan: "Free" | "Pro" | "Enterprise") => void;
  toggleMfa: () => void;
  changePassword: () => boolean;
  revokeSession: (id: string) => void;
  revokeApp: (id: string) => void;
  updateWorkspace: (settings: Partial<WorkspaceSettings>) => void;
  updateNotification: (title: string, type: "inApp" | "email", value: boolean) => void;
  signOut: () => void;
  signIn: (email: string) => void;
  deleteAccount: () => void;
  triggerSecurityAlert: (description: string) => void;
  
  // Notification Actions
  addNotification: (title: string, description: string, type: "security" | "workflow" | "activity" | "system") => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [securityScore, setSecurityScore] = useState(75);
  const [passwordStrength, setPasswordStrength] = useState("Strong");
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>(DEFAULT_SESSIONS);
  const [connectedApps, setConnectedApps] = useState<ConnectedApp[]>(DEFAULT_APPS);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>(DEFAULT_HISTORY);
  const [workspaceSettings, setWorkspaceSettings] = useState<WorkspaceSettings>(DEFAULT_WORKSPACE);
  const [notificationPreferences, setNotificationPreferences] = useState<Record<string, NotificationPref>>(DEFAULT_NOTIFS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);

  // Load from LocalStorage on mount
  useEffect(() => {
    setMounted(true);

    const safeRead = <T,>(key: string): T | null => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    };

    const cachedAuth = safeRead<boolean>("auth_state");
    const cachedUser = safeRead<UserProfile>("user_profile");
    const cachedMfa = safeRead<boolean>("mfa_enabled");
    const cachedSessions = safeRead<ActiveSession[]>("active_sessions");
    const cachedApps = safeRead<ConnectedApp[]>("connected_apps");
    const cachedHistory = safeRead<LoginHistoryEntry[]>("login_history");
    const cachedWorkspace = safeRead<WorkspaceSettings>("workspace_settings_config");
    const cachedNotifs = safeRead<Record<string, NotificationPref>>("notification_preferences");
    const cachedNotificationsList = safeRead<NotificationItem[]>("user_notifications_list");

    if (cachedAuth !== null) setIsAuthenticated(cachedAuth);
    if (cachedUser) setUser(cachedUser);
    if (cachedMfa !== null) {
      setMfaEnabled(cachedMfa);
      setSecurityScore(cachedMfa ? 95 : 75);
    }
    if (cachedSessions) setActiveSessions(cachedSessions);
    if (cachedApps) setConnectedApps(cachedApps);
    if (cachedHistory) setLoginHistory(cachedHistory);
    if (cachedWorkspace) setWorkspaceSettings(cachedWorkspace);
    if (cachedNotifs) setNotificationPreferences(cachedNotifs);
    if (cachedNotificationsList) setNotifications(cachedNotificationsList);
  }, []);

  // Write changes helper
  const persist = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  };

  // Actions
  const updateProfile = (displayName: string, username: string) => {
    const updated = { ...user, displayName, username };
    setUser(updated);
    persist("user_profile", updated);
  };

  const updateEmail = (email: string) => {
    const updated = { ...user, email };
    setUser(updated);
    persist("user_profile", updated);
  };

  const updatePlan = (plan: "Free" | "Pro" | "Enterprise") => {
    const updated = { ...user, plan };
    setUser(updated);
    persist("user_profile", updated);
  };

  const toggleMfa = () => {
    const newVal = !mfaEnabled;
    setMfaEnabled(newVal);
    setSecurityScore(newVal ? 95 : 75);
    persist("mfa_enabled", newVal);
    
    // Add activity log
    triggerSecurityAlert(newVal ? "Two-factor authentication enabled" : "Two-factor authentication disabled");
    
    // Add notification
    addNotification(
      newVal ? "Two-factor authentication enabled" : "Two-factor authentication disabled",
      `Two-factor authentication was successfully ${newVal ? "enabled" : "disabled"} for your account.`,
      "security"
    );
  };

  const changePassword = () => {
    setPasswordStrength("Strong");
    triggerSecurityAlert("Account password updated successfully");
    addNotification(
      "Password changed successfully",
      "Your account password was updated. If you did not make this change, contact support immediately.",
      "security"
    );
    return true;
  };

  const revokeSession = (id: string) => {
    const session = activeSessions.find(s => s.id === id);
    const updated = activeSessions.filter((s) => s.id !== id);
    setActiveSessions(updated);
    persist("active_sessions", updated);
    triggerSecurityAlert("Revoked login session");
    
    if (session) {
      addNotification(
        "Login session revoked",
        `A login session on ${session.os} (${session.browser}) was successfully revoked.`,
        "security"
      );
    }
  };

  const revokeApp = (id: string) => {
    const app = connectedApps.find(a => a.id === id);
    const updated = connectedApps.filter((a) => a.id !== id);
    setConnectedApps(updated);
    persist("connected_apps", updated);
    triggerSecurityAlert("Revoked connected application access");
    
    if (app) {
      addNotification(
        "Application disconnected",
        `Access to the third-party application "${app.name}" was successfully revoked.`,
        "system"
      );
    }
  };

  const updateWorkspace = (updatedFields: Partial<WorkspaceSettings>) => {
    const updated = { ...workspaceSettings, ...updatedFields };
    setWorkspaceSettings(updated);
    persist("workspace_settings_config", updated);
  };

  const updateNotification = (title: string, type: "inApp" | "email", value: boolean) => {
    const updated = {
      ...notificationPreferences,
      [title]: {
        ...notificationPreferences[title],
        [type]: value
      }
    };
    setNotificationPreferences(updated);
    persist("notification_preferences", updated);
  };

  const signOut = () => {
    setIsAuthenticated(false);
    persist("auth_state", false);
  };

  const signIn = (email: string) => {
    setIsAuthenticated(true);
    persist("auth_state", true);
    
    // Set user details matching email if possible, or use standard
    const namePart = email.split("@")[0] || "User";
    const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
    const updatedUser: UserProfile = {
      displayName,
      username: namePart.toLowerCase().replace(/[^a-z0-9]/g, ""),
      email: email,
      plan: "Free",
      avatarUrl: "",
      emailVerified: true
    };
    setUser(updatedUser);
    persist("user_profile", updatedUser);
    
    // Log login success
    const newLogin: LoginHistoryEntry = {
      id: `hist_${Date.now()}`,
      date: new Date().toISOString(),
      status: "Success",
      ip: "192.168.1.45",
      device: "Chrome (Windows)"
    };
    const updatedHistory = [newLogin, ...loginHistory];
    setLoginHistory(updatedHistory);
    persist("login_history", updatedHistory);

    // Reset notifications on fresh login
    const resetNotifs = [
      { 
        id: `notif_${Date.now()}`,
        title: "New login registered",
        description: `Successfully signed in as ${email}. Welcome back!`,
        time: "Just now",
        isUnread: true,
        type: "security" as const
      },
      ...DEFAULT_NOTIFICATIONS
    ];
    setNotifications(resetNotifs);
    persist("user_notifications_list", resetNotifs);
  };

  const deleteAccount = () => {
    // Clear storage and reset
    localStorage.removeItem("auth_state");
    localStorage.removeItem("user_profile");
    localStorage.removeItem("mfa_enabled");
    localStorage.removeItem("active_sessions");
    localStorage.removeItem("connected_apps");
    localStorage.removeItem("login_history");
    localStorage.removeItem("workspace_settings_config");
    localStorage.removeItem("notification_preferences");
    localStorage.removeItem("user_notifications_list");
    setIsAuthenticated(false);
    setUser(DEFAULT_USER);
    setMfaEnabled(false);
    setSecurityScore(75);
    setActiveSessions(DEFAULT_SESSIONS);
    setConnectedApps(DEFAULT_APPS);
    setLoginHistory(DEFAULT_HISTORY);
    setWorkspaceSettings(DEFAULT_WORKSPACE);
    setNotificationPreferences(DEFAULT_NOTIFS);
    setNotifications(DEFAULT_NOTIFICATIONS);
  };

  const triggerSecurityAlert = (description: string) => {
    const entry: LoginHistoryEntry = {
      id: `hist_${Date.now()}`,
      date: new Date().toISOString(),
      status: "Success",
      ip: "192.168.1.45",
      device: description
    };
    const updated = [entry, ...loginHistory];
    setLoginHistory(updated);
    persist("login_history", updated);
  };

  // Notification engine functions
  const addNotification = (title: string, description: string, type: "security" | "workflow" | "activity" | "system") => {
    const newItem: NotificationItem = {
      id: `notif_${Date.now()}`,
      title,
      description,
      time: "Just now",
      isUnread: true,
      type
    };
    setNotifications((prev) => {
      const updated = [newItem, ...prev];
      persist("user_notifications_list", updated);
      return updated;
    });
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, isUnread: false } : n));
      persist("user_notifications_list", updated);
      return updated;
    });
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, isUnread: false }));
      persist("user_notifications_list", updated);
      return updated;
    });
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      persist("user_notifications_list", updated);
      return updated;
    });
  };

  return (
    <SettingsContext.Provider
      value={{
        isAuthenticated,
        user,
        mfaEnabled,
        securityScore,
        passwordStrength,
        activeSessions,
        connectedApps,
        loginHistory,
        workspaceSettings,
        notificationPreferences,
        notifications,
        updateProfile,
        updateEmail,
        updatePlan,
        toggleMfa,
        changePassword,
        revokeSession,
        revokeApp,
        updateWorkspace,
        updateNotification,
        signOut,
        signIn,
        deleteAccount,
        triggerSecurityAlert,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification
      }}
    >
      {mounted ? children : <div className="min-h-screen bg-background text-foreground" />}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
