'use client';

import React, { useState, useEffect } from "react";
import { SettingsCard } from "../../components/settings/SettingsCard";
import { useSettings } from "@/lib/settings-context";
import { 
  Sliders, Layout, Archive, RotateCcw, Save, CheckCircle, 
  FolderOpen, Clock, Check, X, Plus, Minus, FileText
} from "lucide-react";

interface WorkspaceSettings {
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

const defaultSettings: WorkspaceSettings = {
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
  showHistogram: true,
};

const applyPreset = (preset: "default" | "editing" | "culling" | "minimalist", current: WorkspaceSettings): WorkspaceSettings => {
  switch (preset) {
    case "default":
      return {
        ...current,
        layoutPreset: "default",
        showLeftPanel: true,
        showRightPanel: true,
        showFilmstrip: true,
        showHistogram: true,
      };
    case "editing":
      return {
        ...current,
        layoutPreset: "editing",
        showLeftPanel: false,
        showRightPanel: true,
        showFilmstrip: false,
        showHistogram: true,
      };
    case "culling":
      return {
        ...current,
        layoutPreset: "culling",
        showLeftPanel: false,
        showRightPanel: false,
        showFilmstrip: true,
        showHistogram: false,
      };
    case "minimalist":
      return {
        ...current,
        layoutPreset: "minimalist",
        showLeftPanel: false,
        showRightPanel: false,
        showFilmstrip: false,
        showHistogram: false,
      };
    default:
      return current;
  }
};

export default function WorkspaceSettingsPage() {
  const [mounted, setMounted] = useState(false);
  const { workspaceSettings, updateWorkspace } = useSettings();
  const [settings, setSettings] = useState<WorkspaceSettings>(workspaceSettings || defaultSettings);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [archivedProjects, setArchivedProjects] = useState([
    { id: 1, name: "Summer Portraits - July 2026", photosCount: 24, archivedAt: "2026-07-01" },
    { id: 2, name: "Cape Town Street Style", photosCount: 142, archivedAt: "2026-06-18" },
    { id: 3, name: "Studio Product Session", photosCount: 8, archivedAt: "2026-05-24" }
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (workspaceSettings) {
      setSettings(workspaceSettings);
    }
  }, [workspaceSettings]);

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = () => {
    updateWorkspace(settings);
    showToast("Workspace preferences saved successfully!");
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    updateWorkspace(defaultSettings);
    showToast("Reset workspace settings to default values.", "info");
  };

  const updateSetting = <K extends keyof WorkspaceSettings>(key: K, value: WorkspaceSettings[K]) => {
    setSettings(prev => {
      let updated = { ...prev, [key]: value };
      if (["showLeftPanel", "showRightPanel", "showFilmstrip", "showHistogram"].includes(key)) {
        updated.layoutPreset = "default";
      }
      return updated;
    });
  };

  const handlePresetChange = (preset: "default" | "editing" | "culling" | "minimalist") => {
    setSettings(prev => applyPreset(preset, prev));
  };

  const handleRestoreProject = (id: number, name: string) => {
    setArchivedProjects(prev => prev.filter(p => p.id !== id));
    showToast(`Restored project "${name}" to active workspace!`);
  };

  const handleDeleteProject = (id: number, name: string) => {
    setArchivedProjects(prev => prev.filter(p => p.id !== id));
    showToast(`Permanently deleted project "${name}".`, "info");
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-white/5 rounded" />
        <div className="h-4 w-72 bg-white/5 rounded" />
        <div className="h-[400px] w-full bg-white/5 rounded-lg" />
      </div>
    );
  }

  const canvasBgStyles = {
    dark: "bg-slate-900 border-white/5 text-gray-400",
    medium: "bg-slate-700 border-white/10 text-gray-300",
    light: "bg-slate-200 border-gray-300 text-gray-700",
  };

  return (
    <div className="space-y-8 pb-12 max-w-5xl text-slate-100 relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-55 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold transition-all duration-300 transform translate-y-0 scale-100 ${
          toast.type === "success" 
            ? "bg-emerald-950/95 text-emerald-300 border-emerald-500/30" 
            : "bg-cyan-950/95 text-cyan-300 border-cyan-500/30"
        }`}>
          {toast.type === "success" ? <CheckCircle className="h-4.5 w-4.5 text-emerald-450 text-emerald-400" /> : <Clock className="h-4.5 w-4.5 text-cyan-400" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Workspace Preferences</h1>
          <p className="mt-1 text-xs text-gray-400">
            Customize the editor panels, preview layouts, and behavior for your workflow.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-bold rounded-xl border border-white/10 text-slate-350 bg-white/5 hover:bg-white/10 transition active:scale-98"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-bold rounded-xl text-white bg-gradient-to-r from-cyan-500 to-blue-600 shadow-md shadow-cyan-500/10 transition active:scale-98"
          >
            <Save className="mr-2 h-4 w-4" />
            Save Layout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Configurations */}
        <div className="lg:col-span-2 space-y-6">

          {/* Interactive Workspace Presets */}
          <SettingsCard
            title="Workspace Presets"
            description="Select a workflow template. Panels configure automatically."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: "default", name: "Default View", desc: "All modules active for comprehensive style reverse-engineering." },
                { id: "editing", name: "Editing View", desc: "Focus exclusively on adjustments range sliders & visual preview canvas." },
                { id: "culling", name: "Culling View", desc: "Displays bottom filmstrip to quickly review multiple shoots." },
                { id: "minimalist", name: "Minimalist View", desc: "Distraction-free environment with primary diagnostics hidden." }
              ].map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => handlePresetChange(preset.id as any)}
                  className={`cursor-pointer rounded-2xl border-2 p-4 text-left transition duration-300 hover:bg-white/5 ${
                    settings.layoutPreset === preset.id
                      ? "border-cyan-500 bg-cyan-950/15"
                      : "border-white/5 bg-slate-900/10"
                  }`}
                >
                  <p className="text-xs font-black text-white flex items-center justify-between">
                    {preset.name}
                    {settings.layoutPreset === preset.id && (
                      <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-glow" />
                    )}
                  </p>
                  <p className="mt-1.5 text-[10px] text-gray-500 leading-normal">{preset.desc}</p>
                </div>
              ))}
            </div>
          </SettingsCard>

          {/* Canvas & Panel Visibility */}
          <SettingsCard
            title="Module Customizations"
            description="Toggle visibility of individual sidebars and tone meters."
          >
            <div className="space-y-6 text-left">
              {/* Canvas Background shade */}
              <div>
                <label className="block text-xs font-black uppercase text-white tracking-widest mb-3">
                  Canvas Background Shade
                </label>
                <div className="flex gap-4">
                  {[
                    { id: "dark", label: "Dark Gray (85%)" },
                    { id: "medium", label: "Medium Gray (50%)" },
                    { id: "light", label: "Light Gray (20%)" }
                  ].map((shade) => (
                    <button
                      key={shade.id}
                      onClick={() => updateSetting("canvasBg", shade.id as any)}
                      className={`flex-1 py-2.5 rounded-xl border text-xs font-bold transition duration-200 ${
                        settings.canvasBg === shade.id
                          ? "border-cyan-500 bg-cyan-950/15 text-white"
                          : "border-white/5 text-gray-400 bg-slate-900/10 hover:border-white/10"
                      }`}
                    >
                      {shade.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sidebar layout position */}
              <div className="flex items-center justify-between py-4 border-t border-white/5">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Sidebar Position</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Control the side for adjustments sliders</p>
                </div>
                <div className="flex rounded-xl border border-white/10 p-1 bg-slate-950">
                  <button
                    onClick={() => updateSetting("sidebarPosition", "left")}
                    className={`px-3.5 py-1.5 text-[10px] font-black rounded-lg transition ${
                      settings.sidebarPosition === "left"
                        ? "bg-white/10 text-white shadow-inner"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    Left
                  </button>
                  <button
                    onClick={() => updateSetting("sidebarPosition", "right")}
                    className={`px-3.5 py-1.5 text-[10px] font-black rounded-lg transition ${
                      settings.sidebarPosition === "right"
                        ? "bg-white/10 text-white shadow-inner"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    Right
                  </button>
                </div>
              </div>

              {/* Panel toggles */}
              <div className="space-y-4 pt-4 border-t border-white/5 select-none">
                <h4 className="text-xs font-black text-white uppercase tracking-wider">Visible Modules</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: "showLeftPanel", label: "Left Sidebar", desc: "RAW uploads & historical cache library" },
                    { id: "showRightPanel", label: "Right Sidebar", desc: "Tuned basic range adjustments sliders" },
                    { id: "showFilmstrip", label: "Bottom Filmstrip", desc: "Carousel drawer of parsed shoots" },
                    { id: "showHistogram", label: "Histogram analysis", desc: "Tone points and RGB distribution graphs" }
                  ].map((panel) => (
                    <label
                      key={panel.id}
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-white/5 bg-slate-900/10 cursor-pointer hover:bg-slate-900/20 transition"
                    >
                      <input
                        type="checkbox"
                        checked={settings[panel.id as keyof WorkspaceSettings] as boolean}
                        onChange={(e) => updateSetting(panel.id as any, e.target.checked)}
                        className="mt-0.5 rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4.5 w-4.5 bg-slate-950"
                      />
                      <div>
                        <span className="block text-xs font-bold text-white">{panel.label}</span>
                        <span className="block text-[9.5px] text-gray-500 leading-normal mt-0.5">{panel.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </SettingsCard>

          {/* Defaults Preferences */}
          <SettingsCard
            title="Dashboard Defaults"
            description="Manage filtering rules and sorting directories."
          >
            <div className="space-y-6 text-left">
              
              {/* Dashboard view */}
              <div>
                <label className="block text-xs font-black uppercase text-white tracking-widest mb-3">
                  Default Dashboard View
                </label>
                <div className="grid grid-cols-2 gap-4 select-none">
                  {[
                    { id: "recent", label: "Recent Projects" },
                    { id: "pinned", label: "Pinned Projects" }
                  ].map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition duration-200 ${
                        settings.defaultDashboardView === item.id
                          ? "border-cyan-500 bg-cyan-950/15"
                          : "border-white/5 bg-slate-900/10 hover:border-white/10"
                      }`}
                    >
                      <input
                        type="radio"
                        name="defaultDashboardView"
                        checked={settings.defaultDashboardView === item.id}
                        onChange={() => updateSetting("defaultDashboardView", item.id as any)}
                        className="text-cyan-500 focus:ring-cyan-500 bg-slate-950 border-white/10"
                      />
                      <span className="text-xs font-bold text-white">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Sorting selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="defaultProjectSort" className="block text-xs font-bold text-gray-400 mb-2">
                    Default Project Sorting
                  </label>
                  <select
                    id="defaultProjectSort"
                    value={settings.defaultProjectSort}
                    onChange={(e) => updateSetting("defaultProjectSort", e.target.value as any)}
                    className="w-full rounded-xl border-white/10 bg-slate-950 p-3 text-xs font-bold text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                  >
                    <option value="modified">Last Modified</option>
                    <option value="created">Date Created</option>
                    <option value="name">Name Alphabetical</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="defaultProjectFilter" className="block text-xs font-bold text-gray-400 mb-2">
                    Default Project Filtering
                  </label>
                  <select
                    id="defaultProjectFilter"
                    value={settings.defaultProjectFilter}
                    onChange={(e) => updateSetting("defaultProjectFilter", e.target.value as any)}
                    className="w-full rounded-xl border-white/10 bg-slate-950 p-3 text-xs font-bold text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                  >
                    <option value="all">All Projects</option>
                    <option value="mine">My Projects Only</option>
                    <option value="shared">Shared with Me</option>
                  </select>
                </div>
              </div>

            </div>
          </SettingsCard>

          {/* Behavior / Trash Retention */}
          <SettingsCard
            title="Safety & Backups"
            description="Manage auto-save states and files soft delete periods."
          >
            <div className="space-y-6 text-left">
              
              {/* Auto Save Toggle */}
              <div className="flex items-center justify-between select-none">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Cloud Auto-Save</h4>
                  <p className="text-[10px] text-gray-505 text-gray-500 mt-0.5">Automatically upload adjusted values to remote database logs</p>
                </div>
                <button
                  type="button"
                  onClick={() => updateSetting("autoSaveEnabled", !settings.autoSaveEnabled)}
                  className={`${
                    settings.autoSaveEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                  } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none`}
                >
                  <span
                    className={`${
                      settings.autoSaveEnabled ? 'translate-x-5' : 'translate-x-0'
                    } inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow transition duration-200 ease-in-out`}
                  />
                </button>
              </div>

              {/* Trash retention */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-white/5 select-none">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Trash Retention Policy</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Days to keep soft-deleted files before erasing</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateSetting("trashRetentionDays", Math.max(1, settings.trashRetentionDays - 5))}
                    className="p-2 rounded-lg border border-white/10 hover:bg-white/5 transition"
                  >
                    <Minus className="h-4 w-4 text-gray-400" />
                  </button>
                  <input
                    type="number"
                    value={settings.trashRetentionDays}
                    onChange={(e) => updateSetting("trashRetentionDays", Math.max(1, parseInt(e.target.value) || 30))}
                    className="w-16 text-center rounded-xl bg-slate-950 border-white/10 p-2.5 text-xs font-bold text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateSetting("trashRetentionDays", Math.min(365, settings.trashRetentionDays + 5))}
                    className="p-2 rounded-lg border border-white/10 hover:bg-white/5 transition"
                  >
                    <Plus className="h-4 w-4 text-gray-400" />
                  </button>
                  <span className="text-xs text-gray-500 font-bold">days</span>
                </div>
              </div>

              {/* Archive drawer trigger */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Archived Projects</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">View and restore archived collection bundles ({archivedProjects.length})</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsArchiveOpen(true)}
                  className="inline-flex items-center px-4 py-2.5 border border-white/10 rounded-xl text-xs font-bold text-slate-350 bg-white/5 hover:bg-white/10 transition active:scale-98"
                >
                  <Archive className="mr-2 h-4 w-4 text-gray-400" />
                  Open Archive
                </button>
              </div>

            </div>
          </SettingsCard>

        </div>

        {/* Right Column: Sticky Live Layout Preview Mockup */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            
            {/* Real-time Layout Mockup Preview */}
            <div className="glass-card rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layout className="h-4.5 w-4.5 text-cyan-400" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Preview</span>
                </div>
                <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-lg border border-cyan-500/30 font-black uppercase">
                  {settings.layoutPreset}
                </span>
              </div>
              
              <div className="p-4 bg-black/60">
                {/* Visual Representation of App Screen */}
                <div className="w-full aspect-[4/3] border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-inner select-none bg-slate-950">
                  {/* Mock Navbar */}
                  <div className="h-6 bg-slate-950 border-b border-white/5 flex items-center justify-between px-2 text-[6.5px] font-bold text-gray-400">
                    <div className="flex items-center gap-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-glow" />
                      <span>Look Analyser</span>
                    </div>
                  </div>

                  {/* Mock Workspace Body */}
                  <div className={`flex-1 flex relative overflow-hidden transition-all duration-300 ${
                    settings.sidebarPosition === "right" ? "flex-row-reverse" : "flex-row"
                  }`}>
                    
                    {/* Left Panel */}
                    {settings.showLeftPanel && (
                      <div className="w-1/4 bg-slate-900 border-r border-l border-white/5 flex flex-col p-1 gap-1">
                        <div className="h-1.5 bg-slate-800 rounded w-3/4" />
                        <div className="h-1 bg-slate-800/60 rounded w-1/2" />
                        <div className="flex-1 border border-dashed border-white/5 rounded flex flex-col justify-start p-0.5 gap-0.5">
                          <div className="h-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded w-full" />
                        </div>
                      </div>
                    )}

                    {/* Central Canvas */}
                    <div className={`flex-1 flex flex-col p-1 relative justify-center items-center transition-all duration-300 ${canvasBgStyles[settings.canvasBg]}`}>
                      
                      {/* Histogram */}
                      {settings.showHistogram && (
                        <div className="absolute top-1 right-1 bg-slate-950/80 p-0.5 border border-white/10 rounded w-8 h-5 flex items-end justify-between gap-[1px]">
                          <div className="w-0.5 h-2 bg-red-400" />
                          <div className="w-0.5 h-3.5 bg-green-400" />
                          <div className="w-0.5 h-1.5 bg-blue-400" />
                        </div>
                      )}

                      {/* Canvas Image Mock */}
                      <div className="w-4/5 aspect-[3/2] border border-dashed border-white/10 rounded shadow-md relative overflow-hidden bg-black/40 flex items-center justify-center flex-col">
                        <span className="text-[5px] text-white/30 uppercase tracking-wider font-mono">shoot.raw</span>
                      </div>

                      {/* Filmstrip */}
                      {settings.showFilmstrip && (
                        <div className="absolute bottom-1 left-1 right-1 h-5 bg-slate-950/80 border border-white/15 rounded p-0.5 flex gap-0.5 items-center overflow-hidden">
                          <div className="w-3.5 h-full bg-cyan-500/20 border border-cyan-500/30 rounded shrink-0" />
                          <div className="w-3.5 h-full bg-white/5 rounded shrink-0" />
                          <div className="w-3.5 h-full bg-white/5 rounded shrink-0" />
                        </div>
                      )}
                    </div>

                    {/* Right Panel */}
                    {settings.showRightPanel && (
                      <div className="w-1/3 bg-slate-900 border-l border-r border-white/5 flex flex-col p-1 gap-1.5">
                        <div className="h-1.5 bg-slate-800 rounded w-1/2" />
                        <div className="space-y-0.5">
                          <div className="h-1 bg-cyan-500/20 rounded-full w-[60%]" />
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-white/[0.01] border-t border-white/5 text-xs space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-500">Auto-Save state:</span>
                  <span className={`font-semibold ${settings.autoSaveEnabled ? "text-emerald-400" : "text-amber-400"}`}>
                    {settings.autoSaveEnabled ? "Enabled (Cloud)" : "Disabled"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Sort criteria:</span>
                  <span className="font-semibold text-gray-300 capitalize">
                    {settings.defaultProjectSort}
                  </span>
                </div>
              </div>
            </div>

            {/* Pro Tips */}
            <div className="bg-cyan-950/10 rounded-2xl p-4 border border-cyan-500/10 text-left">
              <h4 className="text-xs font-black text-cyan-400 uppercase tracking-wider">
                💡 Workspace Pro-tip
              </h4>
              <p className="mt-2 text-[10.5px] text-gray-400 leading-relaxed">
                By selecting <strong>Editing View</strong> preset and hiding the left panel browser, you can load into your work workspace 1.4s faster.
              </p>
            </div>

          </div>
        </div>

      </div>

      {/* Slide-over Archive Panel (Mock Modal Drawer) */}
      {isArchiveOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden select-none">
          {/* Backdrop */}
          <div 
            onClick={() => setIsArchiveOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in" 
          />
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-slate-950 border-l border-white/10 flex flex-col text-left shadow-2xl animate-in slide-in-from-right duration-300">
              
              {/* Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Archive className="h-4.5 w-4.5 text-cyan-400" />
                    Archived Collection Files
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Restore folders to active project libraries or purge permanent data.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsArchiveOpen(false)}
                  className="p-2 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Main List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {archivedProjects.length === 0 ? (
                  <div className="text-center py-16 space-y-3">
                    <FolderOpen className="h-12 w-12 text-slate-800 mx-auto" />
                    <p className="text-xs font-bold text-gray-500">No archived collections active</p>
                  </div>
                ) : (
                  archivedProjects.map((project) => (
                    <div 
                      key={project.id}
                      className="p-4 border border-white/5 rounded-2xl bg-slate-900/20 hover:border-white/10 transition space-y-3"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
                          {project.name}
                        </h4>
                        <span className="text-[9px] text-gray-500 block mt-1">
                          Archived: {project.archivedAt} • {project.photosCount} photos
                        </span>
                      </div>
                      
                      <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => handleRestoreProject(project.id, project.name)}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/30 hover:bg-cyan-500/30 transition"
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project.id, project.name)}
                          className="px-3 py-1.5 rounded-lg bg-red-950/20 text-red-400 text-[10px] font-bold hover:bg-red-900/30 transition"
                        >
                          Erase
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white/5 bg-slate-900/10 flex justify-between items-center text-[10px] text-gray-500">
                <span>Total files in storage: {archivedProjects.length}</span>
                <button 
                  type="button"
                  onClick={() => {
                    setArchivedProjects([]);
                    showToast("Cleaned up all archived projects.", "info");
                  }}
                  disabled={archivedProjects.length === 0}
                  className="text-red-400 font-bold hover:underline disabled:opacity-50 disabled:no-underline"
                >
                  Clear Archive
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
