"use client";

import React, { useState, useEffect } from "react";
import { SettingsCard } from "../../components/settings/SettingsCard";
import { 
  Terminal, Key, Link as LinkIcon, RefreshCw, Copy, Check, 
  Trash, Play, Globe, Code, Cpu, ShieldAlert, Plus, CheckCircle, Clock, X
} from "lucide-react";

interface ApiKey {
  id: string;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
}

interface Webhook {
  id: string;
  url: string;
  events: string[];
  active: boolean;
}

interface WebhookLog {
  id: string;
  timestamp: string;
  event: string;
  url: string;
  statusCode: number;
  latencyMs: number;
}

export default function DeveloperSettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"keys" | "webhooks" | "snippets" | "sandbox">("keys");
  
  // API Keys state
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    { id: "1", name: "Production Web Look Engine", key: "agy_live_72kdx8a023kndjhs9a81", created: "2026-05-12", lastUsed: "2026-07-14 12:44" },
    { id: "2", name: "Local Sandbox Testing", key: "agy_test_12jdla8923hjas89a1", created: "2026-07-10", lastUsed: "2026-07-14 15:10" }
  ]);
  const [newKeyName, setNewKeyName] = useState("");
  
  // Webhooks state
  const [webhooks, setWebhooks] = useState<Webhook[]>([
    { id: "1", url: "https://api.doephotography.com/webhooks/looks", events: ["analysis.completed", "preset.created"], active: true }
  ]);
  const [newWebhookUrl, setNewWebhookUrl] = useState("");
  const [newWebhookEvents, setNewWebhookEvents] = useState<string[]>(["analysis.completed"]);

  // Webhook log history
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([
    { id: "log_1", timestamp: "2026-07-14 15:10:24", event: "analysis.completed", url: "https://api.doephotography.com/webhooks/looks", statusCode: 200, latencyMs: 142 },
    { id: "log_2", timestamp: "2026-07-14 14:02:11", event: "preset.created", url: "https://api.doephotography.com/webhooks/looks", statusCode: 200, latencyMs: 98 },
    { id: "log_3", timestamp: "2026-07-13 18:44:50", event: "analysis.completed", url: "https://api.doephotography.com/webhooks/looks", statusCode: 502, latencyMs: 3100 }
  ]);

  // Code snippets tab
  const [activeSnippetTab, setActiveSnippetTab] = useState<"curl" | "node" | "python">("curl");

  // Sandbox state
  const [sandboxImage, setSandboxImage] = useState("https://images.unsplash.com/photo-1544005313-94ddf0286df2");
  const [sandboxResponse, setSandboxResponse] = useState<string | null>(null);
  const [sandboxRunning, setSandboxRunning] = useState(false);

  // General state
  const [clientId] = useState("cli_9823485712");
  const [clientSecret, setClientSecret] = useState("sec_••••••••••••••••••••••••••••••••");
  const [showSecret, setShowSecret] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  useEffect(() => {
    setMounted(true);
    const savedKeys = localStorage.getItem("agy_developer_api_keys");
    const savedWebhooks = localStorage.getItem("agy_developer_webhooks");
    
    if (savedKeys) {
      try { setApiKeys(JSON.parse(savedKeys)); } catch(e) {}
    }
    if (savedWebhooks) {
      try { setWebhooks(JSON.parse(savedWebhooks)); } catch(e) {}
    }
  }, []);

  const saveToStorage = (keys: ApiKey[], hooks: Webhook[]) => {
    localStorage.setItem("agy_developer_api_keys", JSON.stringify(keys));
    localStorage.setItem("agy_developer_webhooks", JSON.stringify(hooks));
  };

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const generateApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let keyString = "agy_live_";
    for (let i = 0; i < 20; i++) {
      keyString += chars[Math.floor(Math.random() * chars.length)];
    }

    const newKey: ApiKey = {
      id: Date.now().toString(),
      name: newKeyName,
      key: keyString,
      created: new Date().toISOString().split("T")[0],
      lastUsed: "Never"
    };

    const updated = [...apiKeys, newKey];
    setApiKeys(updated);
    saveToStorage(updated, webhooks);
    setNewKeyName("");
    showToast("API secret key created successfully!");
  };

  const deleteApiKey = (id: string) => {
    const updated = apiKeys.filter((k) => k.id !== id);
    setApiKeys(updated);
    saveToStorage(updated, webhooks);
    showToast("API key revoked.", "info");
  };

  const handleCopyKey = (id: string, keyValue: string) => {
    navigator.clipboard.writeText(keyValue);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2500);
  };

  const handleAddWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookUrl.trim()) return;

    const newHook: Webhook = {
      id: Date.now().toString(),
      url: newWebhookUrl,
      events: newWebhookEvents,
      active: true
    };

    const updated = [...webhooks, newHook];
    setWebhooks(updated);
    saveToStorage(apiKeys, updated);
    setNewWebhookUrl("");
    showToast("Webhook endpoint registered successfully!");
  };

  const deleteWebhook = (id: string) => {
    const updated = webhooks.filter((w) => w.id !== id);
    setWebhooks(updated);
    saveToStorage(apiKeys, updated);
    showToast("Webhook removed.", "info");
  };

  const handleToggleWebhook = (id: string) => {
    const updated = webhooks.map((w) => {
      if (w.id === id) {
        const nextActive = !w.active;
        showToast(nextActive ? "Webhook active." : "Webhook disabled.", "info");
        return { ...w, active: nextActive };
      }
      return w;
    });
    setWebhooks(updated);
    saveToStorage(apiKeys, updated);
  };

  const runSandboxTest = () => {
    setSandboxRunning(true);
    setSandboxResponse(null);

    setTimeout(() => {
      setSandboxResponse(JSON.stringify({
        ok: true,
        requestId: "req_look_72kdx8a",
        latencyMs: 842,
        metrics: {
          brightness: 0.442,
          contrast: 0.518,
          saturation: 0.385,
          warmthCast: "Cool Amber"
        },
        suggestedPreset: {
          name: "Cinematic Low Key",
          adjustments: {
            exposure: "+0.15",
            contrast: "+18",
            highlights: "-25",
            shadows: "+20",
            vibrance: "+10",
            temperature: "-1.5 cool"
          }
        }
      }, null, 2));
      setSandboxRunning(false);
      
      // Log hook if webhook registered
      if (webhooks.some((w) => w.active)) {
        const newLog: WebhookLog = {
          id: "log_" + Date.now(),
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          event: "analysis.completed",
          url: webhooks[0].url,
          statusCode: 200,
          latencyMs: 110
        };
        setWebhookLogs((prev) => [newLog, ...prev]);
      }
    }, 1500);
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

  // Codes definitions
  const codeSnippets = {
    curl: `curl -X POST https://lookanalyser.ai/api/analyze \\
  -H "Authorization: Bearer ${apiKeys[0]?.key || "lla_live_your_key_here"}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "imageUrl": "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
    "accuracy": "high"
  }'`,
    node: `const axios = require('axios');

axios.post('https://lookanalyser.ai/api/analyze', {
  imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2',
  accuracy: 'high'
}, {
  headers: {
    'Authorization': 'Bearer ${apiKeys[0]?.key || "lla_live_your_key_here"}',
    'Content-Type': 'application/json'
  }
})
.then(res => console.log('Look Preset:', res.data.suggestedPreset))
.catch(err => console.error(err));`,
    python: `import requests

url = "https://lookanalyser.ai/api/analyze"
headers = {
    "Authorization": "Bearer ${apiKeys[0]?.key || "lla_live_your_key_here"}",
    "Content-Type": "application/json"
}
payload = {
    "imageUrl": "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
    "accuracy": "high"
}

response = requests.post(url, json=payload, headers=headers)
print("Look Preset:", response.json()["suggestedPreset"])`
  };

  return (
    <div className="space-y-8 pb-12 max-w-5xl text-slate-100 relative">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold transition-all duration-300 transform translate-y-0 scale-100 ${
          toast.type === "success" 
            ? "bg-emerald-950/95 text-emerald-300 border-emerald-500/30" 
            : "bg-cyan-950/95 text-cyan-300 border-cyan-500/30"
        }`}>
          {toast.type === "success" ? <CheckCircle className="h-4.5 w-4.5 text-emerald-400" /> : <Clock className="h-4.5 w-4.5 text-cyan-400" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="text-left">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Developer SDK & Keys</h1>
        <p className="mt-1 text-xs text-gray-400">
          Access the Look Engine API, register webhooks, download coding SDK integrations, and run sandbox testers.
        </p>
      </div>

      {/* Tab selectors */}
      <div className="flex border border-white/5 bg-slate-950 p-1 rounded-xl text-xs select-none">
        {[
          { id: "keys", label: "API Credentials", icon: Key },
          { id: "webhooks", label: "Webhooks Config", icon: LinkIcon },
          { id: "snippets", label: "Code Snippets", icon: Code },
          { id: "sandbox", label: "API Sandbox Playground", icon: Terminal }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold transition duration-200 ${
              activeTab === tab.id
                ? "bg-white/10 text-cyan-400 border border-white/5 shadow-inner"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <tab.icon className="h-4 w-4 shrink-0" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Contents */}
      <div className="space-y-6">

        {/* Tab 1: API Credentials */}
        {activeTab === "keys" && (
          <div className="space-y-6 text-left">
            
            {/* OAuth secrets */}
            <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-white tracking-widest">OAuth Client Keys</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 mb-1">CLIENT ID</span>
                  <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-white/10">
                    <span className="font-mono text-xs font-bold text-white flex-1">{clientId}</span>
                    <button 
                      onClick={() => { navigator.clipboard.writeText(clientId); showToast("Client ID copied."); }}
                      className="text-gray-500 hover:text-white"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-[10px] font-bold text-gray-400 mb-1">CLIENT SECRET</span>
                  <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-white/10">
                    <span className="font-mono text-xs font-bold text-white flex-1 truncate">
                      {showSecret ? "sec_72kdx8a023kndjhs9a81jndas9010aa" : clientSecret}
                    </span>
                    <button 
                      onClick={() => setShowSecret(!showSecret)}
                      className="text-xs text-cyan-400 font-bold hover:underline px-2"
                    >
                      {showSecret ? "Hide" : "Show"}
                    </button>
                    <button 
                      onClick={() => { navigator.clipboard.writeText("sec_72kdx8a023kndjhs9a81jndas9010aa"); showToast("Client secret copied."); }}
                      className="text-gray-500 hover:text-white"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Secret key lists */}
            <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black uppercase text-white tracking-widest">Secret API Keys</h3>
                <span className="text-[10px] text-gray-500 font-bold">Use Bearer authorization token on requests header.</span>
              </div>

              <div className="space-y-3">
                {apiKeys.map((k) => (
                  <div key={k.id} className="p-4 rounded-xl border border-white/5 bg-slate-900/10 hover:border-white/10 transition flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-white">{k.name}</span>
                      <span className="block text-[10px] text-gray-500 mt-1 font-mono">
                        {k.key.substring(0, 12)}••••••••••••••••
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[9px] text-gray-500 font-bold">
                        Created: {k.created} • Last used: {k.lastUsed}
                      </span>
                      <button
                        onClick={() => handleCopyKey(k.id, k.key)}
                        className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
                      >
                        {copiedKeyId === k.id ? <Check className="h-4 w-4 text-emerald-450" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => deleteApiKey(k.id)}
                        className="p-1.5 rounded-lg border border-transparent bg-red-950/20 text-red-400 hover:bg-red-950/40 transition"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Generate Key Form */}
              <form onSubmit={generateApiKey} className="pt-4 border-t border-white/5 flex gap-3">
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Key name: e.g. iOS Production App"
                  className="flex-grow rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                  required
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-cyan-500 hover:opacity-95 text-slate-950 font-black px-5 rounded-xl text-xs transition active:scale-98"
                >
                  <Plus className="h-4.5 w-4.5" /> Generate Secret Key
                </button>
              </form>
            </div>

          </div>
        )}

        {/* Tab 2: Webhooks */}
        {activeTab === "webhooks" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left items-start">
            
            {/* Configure panel */}
            <div className="md:col-span-2 space-y-6">
              
              {/* Active endpoints list */}
              <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4">
                <h3 className="text-xs font-black uppercase text-white tracking-widest">Active Endpoints</h3>
                
                {webhooks.length === 0 ? (
                  <p className="text-xs text-gray-550">No webhook endpoints configured.</p>
                ) : (
                  <div className="space-y-4">
                    {webhooks.map((w) => (
                      <div key={w.id} className="p-4 border border-white/5 rounded-2xl bg-slate-900/10 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-white truncate max-w-[280px]">{w.url}</span>
                          <div className="flex items-center gap-3 select-none">
                            <button
                              onClick={() => handleToggleWebhook(w.id)}
                              className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${
                                w.active 
                                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 text-emerald-400" 
                                  : "bg-slate-800 text-gray-500 border border-white/5"
                              }`}
                            >
                              {w.active ? "Active" : "Paused"}
                            </button>
                            <button onClick={() => deleteWebhook(w.id)} className="text-gray-500 hover:text-red-400 transition">
                              <Trash className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
                          {w.events.map((evt) => (
                            <span key={evt} className="bg-white/5 px-2 py-0.5 rounded text-[8.5px] font-black text-slate-400 font-mono">
                              {evt}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Webhook Form */}
              <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl">
                <h3 className="text-xs font-black uppercase text-white tracking-widest mb-4">Add Webhook Endpoint</h3>
                <form onSubmit={handleAddWebhook} className="space-y-4">
                  <div>
                    <label htmlFor="webhook-url" className="block text-[10px] font-bold text-gray-400 mb-1">ENDPOINT URL</label>
                    <input
                      type="url"
                      id="webhook-url"
                      value={newWebhookUrl}
                      onChange={(e) => setNewWebhookUrl(e.target.value)}
                      placeholder="https://yourdomain.com/webhooks/look-events"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 mb-2">TRIGGER EVENTS</span>
                    <div className="grid grid-cols-2 gap-3 select-none">
                      {[
                        { id: "analysis.completed", label: "analysis.completed", desc: "Fires when photo analysis ends." },
                        { id: "preset.created", label: "preset.created", desc: "Fires when an XMP preset is generated." },
                        { id: "billing.limit_reached", label: "billing.limit_reached", desc: "Fires when credits balance reaches 0." }
                      ].map((evt) => {
                        const checked = newWebhookEvents.includes(evt.id);
                        return (
                          <label
                            key={evt.id}
                            className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                              checked ? "border-cyan-500 bg-cyan-950/10" : "border-white/5 bg-slate-900/10"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNewWebhookEvents([...newWebhookEvents, evt.id]);
                                } else {
                                  setNewWebhookEvents(newWebhookEvents.filter((item) => item !== evt.id));
                                }
                              }}
                              className="mt-0.5 rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4 w-4 bg-slate-950"
                            />
                            <div>
                              <div className="text-[10.5px] font-bold text-white font-mono">{evt.label}</div>
                              <div className="text-[8.5px] text-gray-500 leading-normal mt-0.5">{evt.desc}</div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 text-white font-black py-3 rounded-xl text-xs transition shadow-lg active:scale-98"
                  >
                    Register Webhook
                  </button>
                </form>
              </div>

            </div>

            {/* Logs panel */}
            <div className="md:col-span-1 glass-card rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-white tracking-widest flex items-center gap-1.5">
                <Globe className="h-4.5 w-4.5 text-cyan-400" /> Webhook Deliveries
              </h3>
              
              <p className="text-[10px] text-gray-500 leading-relaxed font-normal">
                Real-time delivery attempts of generated payloads.
              </p>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {webhookLogs.map((log) => (
                  <div key={log.id} className="p-3 border border-white/5 rounded-xl bg-white/[0.01] space-y-2 text-[10.5px]">
                    <div className="flex justify-between items-center font-mono">
                      <span className="font-bold text-white">{log.event.split(".")[1].toUpperCase()}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-black ${
                        log.statusCode === 200 
                          ? "bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 text-emerald-450 text-emerald-400" 
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      }`}>
                        HTTP {log.statusCode}
                      </span>
                    </div>

                    <p className="text-[9px] text-gray-500 truncate font-mono">{log.url}</p>
                    
                    <div className="flex justify-between text-[8px] font-mono text-gray-600 font-bold border-t border-white/5 pt-1.5">
                      <span>Latency: {log.latencyMs}ms</span>
                      <span>{log.timestamp.split(" ")[1]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 3: Code Snippets */}
        {activeTab === "snippets" && (
          <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl text-left">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xs font-black uppercase text-white tracking-widest">SDK Code Snippets</h3>
                <p className="text-[10px] text-gray-500 mt-1">Copy and integrate Look analysis API commands in your application.</p>
              </div>

              {/* Languages tabs */}
              <div className="flex rounded-xl border border-white/10 p-1 bg-slate-950 text-[10px] font-bold select-none">
                {[
                  { id: "curl", label: "cURL" },
                  { id: "node", label: "Node.js" },
                  { id: "python", label: "Python" }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSnippetTab(item.id as any)}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      activeSnippetTab === item.id ? "bg-white/10 text-cyan-400" : "text-gray-500 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Display snippet code block */}
            <div className="relative">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(codeSnippets[activeSnippetTab]);
                  showToast(`${activeSnippetTab.toUpperCase()} snippet copied to clipboard.`);
                }}
                className="absolute right-3 top-3 p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition"
                title="Copy code"
              >
                <Copy className="h-4 w-4" />
              </button>

              <pre className="bg-slate-950 rounded-2xl border border-white/5 p-5 overflow-x-auto font-mono text-xs text-cyan-400/90 leading-6 max-h-[360px]">
                <code>{codeSnippets[activeSnippetTab]}</code>
              </pre>
            </div>
          </div>
        )}

        {/* Tab 4: Sandbox Playground */}
        {activeTab === "sandbox" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left items-start">
            
            {/* Left Column: Input triggers */}
            <div className="md:col-span-5 space-y-6">
              <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4">
                <h3 className="text-xs font-black uppercase text-white tracking-widest flex items-center gap-1.5">
                  <Cpu className="h-4.5 w-4.5 text-cyan-400" /> API Sandbox Request
                </h3>
                
                <p className="text-[10px] text-gray-500 leading-normal font-normal">
                  Submit an image URL to test the API request schema. Running sandbox tasks updates live HTTP log streams.
                </p>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="sandbox-image-url" className="block text-[10px] font-bold text-gray-400 mb-1">IMAGE URL TARGET</label>
                    <input
                      type="url"
                      id="sandbox-image-url"
                      value={sandboxImage}
                      onChange={(e) => setSandboxImage(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    onClick={runSandboxTest}
                    disabled={sandboxRunning}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-50 text-slate-950 font-black py-3 rounded-xl text-xs transition shadow-lg active:scale-98"
                  >
                    {sandboxRunning ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        Executing POST request...
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Execute Sandbox API
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: JSON Response block */}
            <div className="md:col-span-7 space-y-4">
              <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl flex flex-col min-h-[320px] justify-between">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-xs font-black text-white uppercase tracking-wider">HTTP Response Payload</span>
                  <span className="text-[9px] text-cyan-400 font-mono uppercase tracking-wider">Content-Type: JSON</span>
                </div>

                <div className="flex-1 mt-4 overflow-auto">
                  {sandboxResponse ? (
                    <pre className="bg-slate-950 rounded-2xl border border-white/5 p-4 overflow-x-auto font-mono text-[10.5px] text-emerald-450 text-emerald-400 leading-5 select-text">
                      <code>{sandboxResponse}</code>
                    </pre>
                  ) : (
                    <div className="h-44 flex flex-col items-center justify-center text-center text-gray-500">
                      <Code className="h-8 w-8 text-gray-700 mb-2 animate-pulse" />
                      <p className="text-[10px] font-bold">Awaiting sandbox trigger...</p>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
