"use client";

import React, { useState, useEffect } from "react";
import {
  Cpu, Settings, Zap, Sliders, Sparkles, Play, RotateCcw, 
  Check, Info, Clock, Shield, Loader2, Image as ImageIcon
} from "lucide-react";

const SAMPLE_PHOTOS = [
  {
    id: "img_landscape",
    name: "Golden Hour Mountain",
    category: "Landscape",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b"
  },
  {
    id: "img_portrait",
    name: "Neon Studio Portrait",
    category: "Portrait",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb"
  },
  {
    id: "img_street",
    name: "Tokyo Alleyway (Night)",
    category: "Street",
    url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26"
  }
];

export default function AiSettingsPage() {
  const [activeTab, setActiveTab] = useState<"general" | "analysis" | "performance">("general");

  const [model, setModel] = useState("ultra");
  const [processingMode, setProcessingMode] = useState("balanced");
  const [accuracy, setAccuracy] = useState(80);
  const [confidence, setConfidence] = useState(75);
  const [detectSubjects, setDetectSubjects] = useState(true);
  const [detectScenes, setDetectScenes] = useState(true);
  const [detectColors, setDetectColors] = useState(true);
  const [creativity, setCreativity] = useState(60);
  const [autoSuggest, setAutoSuggest] = useState(true);
  const [smartCrop, setSmartCrop] = useState(false);

  const [clientResize, setClientResize] = useState(true);
  const [localCaching, setLocalCaching] = useState(true);
  const [maxThreads, setMaxThreads] = useState(3);

  const [selectedPhoto, setSelectedPhoto] = useState(SAMPLE_PHOTOS[0].id);
  const [simulating, setSimulating] = useState(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [simResult, setSimResult] = useState<any>(null);

  useEffect(() => {
    const cached = localStorage.getItem("ai_settings_config");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.model) setModel(parsed.model);
        if (parsed.processingMode) setProcessingMode(parsed.processingMode);
        if (parsed.accuracy !== undefined) setAccuracy(parsed.accuracy);
        if (parsed.confidence !== undefined) setConfidence(parsed.confidence);
        if (parsed.detectSubjects !== undefined) setDetectSubjects(parsed.detectSubjects);
        if (parsed.detectScenes !== undefined) setDetectScenes(parsed.detectScenes);
        if (parsed.detectColors !== undefined) setDetectColors(parsed.detectColors);
        if (parsed.creativity !== undefined) setCreativity(parsed.creativity);
        if (parsed.autoSuggest !== undefined) setAutoSuggest(parsed.autoSuggest);
        if (parsed.smartCrop !== undefined) setSmartCrop(parsed.smartCrop);
        if (parsed.clientResize !== undefined) setClientResize(parsed.clientResize);
        if (parsed.localCaching !== undefined) setLocalCaching(parsed.localCaching);
        if (parsed.maxThreads !== undefined) setMaxThreads(parsed.maxThreads);
      } catch (e) {
        console.error("Error reading AI settings from cache", e);
      }
    }
  }, []);

  const saveSettings = (updatedFields: Record<string, any>) => {
    const current = {
      model, processingMode, accuracy, confidence, detectSubjects, detectScenes,
      detectColors, creativity, autoSuggest, smartCrop, clientResize, localCaching, maxThreads,
      ...updatedFields
    };
    localStorage.setItem("ai_settings_config", JSON.stringify(current));
  };

  const handleModeChange = (modeValue: string) => {
    setProcessingMode(modeValue);
    let newAcc = accuracy;
    let newConf = confidence;
    
    if (modeValue === "speed") {
      newAcc = 50;
      newConf = 65;
    } else if (modeValue === "quality") {
      newAcc = 95;
      newConf = 85;
    } else {
      newAcc = 75;
      newConf = 75;
    }

    setAccuracy(newAcc);
    setConfidence(newConf);
    
    saveSettings({
      processingMode: modeValue,
      accuracy: newAcc,
      confidence: newConf
    });
  };

  const calculateCredits = () => {
    let base = 1.0;
    if (model === "ultra") base = 2.5;
    if (model === "creative") base = 1.8;
    if (processingMode === "quality") base += 1.0;
    if (processingMode === "speed") base -= 0.3;
    if (accuracy > 85) base += 0.5;
    if (detectSubjects && detectScenes && detectColors) base += 0.5;
    return parseFloat(Math.max(1.0, base).toFixed(1));
  };

  const getEstTime = () => {
    let baseMs = 800;
    if (model === "ultra") baseMs = 1500;
    if (model === "creative") baseMs = 1100;
    if (processingMode === "quality") baseMs += 1000;
    if (processingMode === "speed") baseMs -= 500;
    if (accuracy > 80) baseMs += 400;
    if (!clientResize) baseMs += 1200;
    return (baseMs / 1000).toFixed(1);
  };

  const runSimulation = () => {
    setSimulating(true);
    setSimLogs([]);
    setSimResult(null);

    const activePhotoObj = SAMPLE_PHOTOS.find((p) => p.id === selectedPhoto) || SAMPLE_PHOTOS[0];
    const steps = [
      { delay: 0, text: "⚡ [1/6] Initializing pre-processing pipelines..." },
      {
        delay: 250,
        text: clientResize
          ? "📸 [2/6] Scale optimizer: Resized raw layout payload to 1080px WebP."
          : "⚠️ [2/6] Resizer bypassed. Compiling raw file (36.4MB RAW)..."
      },
      { delay: 600, text: `📡 [3/6] Uploading. Active Model: [${model === "ultra" ? "Ultra-Look Engine Pro" : model === "creative" ? "Artistic Preset beta" : "Standard Engine"}].` },
      {
        delay: 1000,
        text: `🧠 [4/6] Running network metrics: [${detectColors ? "HSL balance" : ""}${detectSubjects ? ", Face Masking" : ""}${detectScenes ? ", Scene Classifier" : ""}].`
      },
      {
        delay: 1400,
        text: `🎛️ [5/6] Tuning adjustments in ${processingMode.toUpperCase()} mode (Confidence: ${confidence}%).`
      },
      {
        delay: 1750,
        text: localCaching
          ? "💾 [6/6] Saved look metrics to browser cache DB."
          : "💾 [6/6] Look report compiled successfully. Caching bypassed."
      }
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setSimLogs((prev) => [...prev, step.text]);
      }, step.delay);
    });

    setTimeout(() => {
      let mockPreset: any = {};
      if (activePhotoObj.category === "Landscape") {
        mockPreset = {
          exposure: -0.15, contrast: +18, highlights: -25, shadows: +20, clarity: +10, vibrance: +8, saturation: -5,
          colorGrading: { shadows: "Teal (210°/12%)", highlights: "Gold (45°/8%)" }
        };
      } else if (activePhotoObj.category === "Portrait") {
        mockPreset = {
          exposure: +0.20, contrast: -5, highlights: -15, shadows: +10, texture: -10, clarity: 0, vibrance: +5,
          colorGrading: { shadows: "Blue (230°/5%)", highlights: "Peach (35°/10%)" }
        };
      } else {
        mockPreset = {
          exposure: -0.30, contrast: +35, highlights: -35, shadows: +25, whites: +15, blacks: -10, vibrance: +15,
          colorGrading: { shadows: "Dark Cyan (190°/18%)", highlights: "Orange (28°/15%)" }
        };
      }

      if (creativity > 70) {
        mockPreset.contrast += 10;
        mockPreset.vibrance += 8;
      }

      setSimResult({
        photoName: activePhotoObj.name,
        category: activePhotoObj.category,
        modelEngine: model === "ultra" ? "Ultra-Look Engine Pro" : model === "creative" ? "Artistic Preset Beta" : "Standard Look Engine v1.4",
        creditsUsed: calculateCredits(),
        latencySeconds: getEstTime(),
        sliderValues: mockPreset,
        suggestedCrop: smartCrop ? "Center Portrait (4:5 Ratio)" : "Bypassed"
      });
      setSimulating(false);
    }, 2100);
  };

  return (
    <div className="space-y-8 text-slate-100 max-w-5xl w-full">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-5 text-left">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">AI & Analysis Settings</h1>
          <p className="mt-2 text-xs text-gray-400">
            Tune the neural networks, modify processing accuracy limits, and optimize client-side compression settings.
          </p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full">
        
        {/* Left Side: Settings Panel Form */}
        <div className="lg:col-span-2 w-full space-y-6">
          
          {/* Tab buttons */}
          <div className="flex border-b border-white/5 space-x-6 text-xs select-none">
            <button
              onClick={() => setActiveTab("general")}
              className={`pb-4 font-bold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "general"
                  ? "border-cyan-400 text-white"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              }`}
            >
              <Cpu className="h-4 w-4 text-cyan-400" />
              General & Model
            </button>
            <button
              onClick={() => setActiveTab("analysis")}
              className={`pb-4 font-bold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "analysis"
                  ? "border-cyan-400 text-white"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              }`}
            >
              <Sliders className="h-4 w-4 text-cyan-400" />
              Analysis Tuning
            </button>
            <button
              onClick={() => setActiveTab("performance")}
              className={`pb-4 font-bold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "performance"
                  ? "border-cyan-400 text-white"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              }`}
            >
              <Zap className="h-4 w-4 text-cyan-400" />
              Performance & Cache
            </button>
          </div>

          <div className="space-y-6">
            
            {/* GENERAL & MODEL TAB */}
            {activeTab === "general" && (
              <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-6 text-left shadow-2xl">
                
                {/* AI Model Selection */}
                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase text-white tracking-widest">
                    AI Model Engine
                  </label>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Choose the neural network that interprets your photography. Advanced models identify custom HSL curves and tone mapping but take longer to process.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                    {/* Standard Model */}
                    <div
                      onClick={() => { setModel("standard"); saveSettings({ model: "standard" }); }}
                      className={`cursor-pointer border rounded-2xl p-4 transition-all duration-300 relative ${
                        model === "standard"
                          ? "border-cyan-500 bg-cyan-950/10 shadow-glow-cyan shadow-cyan-500/5"
                          : "border-white/5 bg-slate-900/10 hover:border-white/10 hover:bg-slate-900/20"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-xs text-white">Standard Engine</span>
                        {model === "standard" && <Check className="h-4 w-4 text-cyan-400" />}
                      </div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">
                        Balanced network. Reverse-engineers overall exposure, shadows, highlights, and white balances.
                      </p>
                      <div className="text-[9px] font-black text-slate-400 tracking-wider mt-4">1.0 credit / photo</div>
                    </div>

                    {/* Creative Model */}
                    <div
                      onClick={() => { setModel("creative"); saveSettings({ model: "creative" }); }}
                      className={`cursor-pointer border rounded-2xl p-4 transition-all duration-300 relative ${
                        model === "creative"
                          ? "border-indigo-500 bg-indigo-950/10 shadow-glow-indigo shadow-indigo-500/5"
                          : "border-white/5 bg-slate-900/10 hover:border-white/10 hover:bg-slate-900/20"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-white">Artistic Preset</span>
                          <span className="bg-indigo-500/20 text-indigo-300 text-[8.5px] font-black px-1.5 py-0.5 rounded">Beta</span>
                        </div>
                        {model === "creative" && <Check className="h-4 w-4 text-indigo-400" />}
                      </div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">
                        Beta build. Proposes vintage color templates, lookup tables (LUTs), and film aesthetic grades.
                      </p>
                      <div className="text-[9px] font-black text-indigo-400 tracking-wider mt-4">1.8 credits / photo</div>
                    </div>

                    {/* Ultra Model */}
                    <div
                      onClick={() => { setModel("ultra"); saveSettings({ model: "ultra" }); }}
                      className={`cursor-pointer border rounded-2xl p-4 transition-all duration-300 relative ${
                        model === "ultra"
                          ? "border-cyan-500 bg-cyan-950/15 shadow-glow-cyan shadow-cyan-500/5"
                          : "border-white/5 bg-slate-900/10 hover:border-white/10 hover:bg-slate-900/20"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-white">Ultra-Look Pro</span>
                          <span className="bg-cyan-500/20 text-cyan-300 text-[8.5px] font-black px-1.5 py-0.5 rounded">Pro</span>
                        </div>
                        {model === "ultra" && <Check className="h-4 w-4 text-cyan-400" />}
                      </div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">
                        Deep neural network. Extracts comprehensive HSL scales, exact parametric tone curves, and grading wheels.
                      </p>
                      <div className="text-[9px] font-black text-cyan-400 tracking-wider mt-4">2.5 credits / photo</div>
                    </div>
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Processing Mode Toggles */}
                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase text-white tracking-widest">
                    Processing Mode
                  </label>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Select the priority mode. Shifting priorities automatically tunes accuracy thresholds.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                    {["speed", "balanced", "quality"].map((modeValue) => (
                      <label
                        key={modeValue}
                        onClick={() => handleModeChange(modeValue)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition duration-200 select-none ${
                          processingMode === modeValue
                            ? "border-cyan-500 bg-cyan-950/10 text-white"
                            : "border-white/5 bg-slate-900/20 hover:bg-slate-900/35"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="processingMode"
                            checked={processingMode === modeValue}
                            onChange={() => {}}
                            className="text-cyan-500 focus:ring-cyan-500 h-3.5 w-3.5 border-white/10 bg-slate-950"
                          />
                          <span className="text-xs font-bold capitalize">
                            {modeValue === "balanced" ? "Balanced Mode" : modeValue === "speed" ? "Speed Profile" : "Quality Profile"}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-cyan-500 font-bold">
                          {modeValue === "speed" ? "-0.3 crd" : modeValue === "quality" ? "+1.0 crd" : "std"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* ANALYSIS TUNING TAB */}
            {activeTab === "analysis" && (
              <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-6 text-left shadow-2xl">
                
                {/* Accuracy slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-black uppercase text-white tracking-widest">
                      Analysis Depth (Accuracy)
                    </label>
                    <span className="text-xs font-black text-cyan-400 font-mono">{accuracy}%</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Controls slider detail precision. Higher percentages run multi-layer tone histogram analyses but increase loading delay.
                  </p>
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={accuracy}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setAccuracy(val);
                      saveSettings({ accuracy: val });
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-2"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500 font-bold font-mono">
                    <span>COARSE (FAST)</span>
                    <span>BALANCED</span>
                    <span>FINE-GRAINED (SLOW)</span>
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Confidence slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-black uppercase text-white tracking-widest">
                      Confidence Recommendation Threshold
                    </label>
                    <span className="text-xs font-black text-cyan-400 font-mono">{confidence}%</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    The minimum confidence level the Look Engine must verify before outputting slider values. High thresholds prevent edit errors.
                  </p>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={confidence}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setConfidence(val);
                      saveSettings({ confidence: val });
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-2"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500 font-bold font-mono">
                    <span>LENIENT (50%)</span>
                    <span>RECOMMENDED (75%)</span>
                    <span>STRICT (95%)</span>
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Creativity vs precision slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-black uppercase text-white tracking-widest">
                      Creativity Variance vs Precision
                    </label>
                    <span className="text-xs font-black text-cyan-400 font-mono">{creativity}%</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Allows the AI to propose artistic adjustments (like cinematic color wheels) instead of strictly tracing color cast variables.
                  </p>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={creativity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setCreativity(val);
                      saveSettings({ creativity: val });
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-2"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500 font-bold font-mono">
                    <span>RIGID PRECISION</span>
                    <span>ARTISTIC INFLUENCE</span>
                    <span>CREATIVE EXPERIMENTATION</span>
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* AI Feature detectors toggles */}
                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase text-white tracking-widest">
                    Computer Vision Analyzers
                  </label>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Toggle active image diagnostic modules. Disabling modules speeds up operations.
                  </p>

                  <div className="space-y-2.5 mt-2 select-none">
                    {/* Subjects */}
                    <label className="flex items-center gap-3 p-3.5 rounded-xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={detectSubjects}
                        onChange={(e) => {
                          setDetectSubjects(e.target.checked);
                          saveSettings({ detectSubjects: e.target.checked });
                        }}
                        className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4.5 w-4.5 bg-slate-950"
                      />
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">Subject Mask & Selective Contrast</div>
                        <div className="text-[10px] text-gray-500">Identifies human subjects, optimizing skin tones and selective focus filters separately.</div>
                      </div>
                    </label>

                    {/* Scenes */}
                    <label className="flex items-center gap-3 p-3.5 rounded-xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={detectScenes}
                        onChange={(e) => {
                          setDetectScenes(e.target.checked);
                          saveSettings({ detectScenes: e.target.checked });
                        }}
                        className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4.5 w-4.5 bg-slate-950"
                      />
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">Scene & Composition Classifier</div>
                        <div className="text-[10px] text-gray-500">Classifies photo compositions (Landscape, Architecture, Night, Portrait) to align ranges.</div>
                      </div>
                    </label>

                    {/* HSL channels */}
                    <label className="flex items-center gap-3 p-3.5 rounded-xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={detectColors}
                        onChange={(e) => {
                          setDetectColors(e.target.checked);
                          saveSettings({ detectColors: e.target.checked });
                        }}
                        className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4.5 w-4.5 bg-slate-950"
                      />
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">Granular HSL Color Analyzer</div>
                        <div className="text-[10px] text-gray-500">Performs color spectrum breakdowns to extract specific saturation & hue modifications.</div>
                      </div>
                    </label>
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Additional recommendation tools */}
                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase text-white tracking-widest">
                    Recommendations Options
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2 select-none">
                    <label className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={autoSuggest}
                        onChange={(e) => {
                          setAutoSuggest(e.target.checked);
                          saveSettings({ autoSuggest: e.target.checked });
                        }}
                        className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4 w-4 bg-slate-950"
                      />
                      <div>
                        <div className="text-xs font-bold text-white">AI Preset Suggestion</div>
                        <div className="text-[9.5px] text-gray-500 leading-normal">Automatically name and match closest library presets.</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={smartCrop}
                        onChange={(e) => {
                          setSmartCrop(e.target.checked);
                          saveSettings({ smartCrop: e.target.checked });
                        }}
                        className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-4 w-4 bg-slate-950"
                      />
                      <div>
                        <div className="text-xs font-bold text-white">Smart Composition Crop</div>
                        <div className="text-[9.5px] text-gray-500 leading-normal">Suggest crop overlays based on classic composition rules.</div>
                      </div>
                    </label>
                  </div>
                </div>

              </div>
            )}

            {/* PERFORMANCE & CACHE TAB */}
            {activeTab === "performance" && (
              <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-6 text-left shadow-2xl">
                
                {/* Upload resizing */}
                <label className="flex items-start gap-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition select-none">
                  <input
                    type="checkbox"
                    checked={clientResize}
                    onChange={(e) => {
                      setClientResize(e.target.checked);
                      saveSettings({ clientResize: e.target.checked });
                    }}
                    className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-5 w-5 mt-0.5 bg-slate-950"
                  />
                  <div className="space-y-1">
                    <div className="text-xs font-black text-white uppercase tracking-wider">Scale Large Uploads (Client-side)</div>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-normal">
                      Downscales raw photo files in-browser to a fast 1080p width format before upload. This dramatically reduces network delay, saves data, and prevents upload errors.
                    </p>
                  </div>
                </label>

                {/* Local results caching */}
                <label className="flex items-start gap-4 p-4 rounded-2xl border border-white/5 bg-slate-900/10 hover:bg-slate-900/20 cursor-pointer transition select-none">
                  <input
                    type="checkbox"
                    checked={localCaching}
                    onChange={(e) => {
                      setLocalCaching(e.target.checked);
                      saveSettings({ localCaching: e.target.checked });
                    }}
                    className="rounded border-white/10 text-cyan-500 focus:ring-cyan-500 h-5 w-5 mt-0.5 bg-slate-950"
                  />
                  <div className="space-y-1">
                    <div className="text-xs font-black text-white uppercase tracking-wider">Cache Analysis Reports Locally</div>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-normal">
                      Saves past reports inside the browser&apos;s IndexedDB database. Reloading a previously analyzed image will display immediately and consume 0 credits.
                    </p>
                  </div>
                </label>

                <hr className="border-white/5" />

                {/* Max thread configuration */}
                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase text-white tracking-widest">
                    Max Parallel Queues (Concurrency Limit)
                  </label>
                  <p className="text-[11px] text-gray-500 font-normal">
                    Limit how many uploads are processed concurrently in the client thread.
                  </p>
                  
                  <div className="flex items-center gap-4 mt-2">
                    <select
                      value={maxThreads}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setMaxThreads(val);
                        saveSettings({ maxThreads: val });
                      }}
                      className="bg-slate-950 border border-white/10 text-white rounded-xl p-3 w-28 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 font-bold"
                    >
                      {[1, 2, 3, 4, 5].map((t) => (
                        <option key={t} value={t}>{t} threads</option>
                      ))}
                    </select>
                    <span className="text-[10px] text-gray-500 font-normal">
                      Recommended: 3 threads. Lower to 1 if experiencing browser CPU slowdowns.
                    </span>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

        {/* Right Side: Calculator Sidebar & Simulation Console */}
        <div className="lg:col-span-1 w-full space-y-6">
          
          {/* Credit & Time Estimation Card */}
          <div className="glass-card rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4 text-left">
            <h3 className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">Analysis Cost Estimate</h3>
            
            <div className="flex items-baseline justify-between border-b border-white/5 pb-3">
              <span className="text-xs font-bold text-gray-400">Estimated Cost</span>
              <div className="text-right">
                <span className="text-3xl font-black text-white tracking-tight">{calculateCredits()}</span>
                <span className="text-[10px] text-gray-500 font-bold ml-1">credits</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-b border-white/5 pb-3">
              <span className="text-xs font-bold text-gray-400">Estimated Latency</span>
              <div className="text-right">
                <span className="text-3xl font-black text-white tracking-tight">~{getEstTime()}</span>
                <span className="text-[10px] text-gray-500 font-bold ml-1">seconds</span>
              </div>
            </div>

            <div className="flex gap-2.5 items-start bg-cyan-950/20 text-cyan-400 p-3.5 rounded-2xl border border-cyan-500/20 text-[10.5px] leading-relaxed">
              <Info className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
              <span>
                Usage calculations adjust dynamically based on target neural engines and photo specs.
              </span>
            </div>
          </div>

          {/* Test Configuration Simulator */}
          <div className="glass-card rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4 text-left">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase text-white tracking-wider">Test Configuration</h3>
              <div className="flex items-center gap-1 text-[9px] text-emerald-400 font-black bg-emerald-950/30 border border-emerald-900/40 px-2 py-0.5 rounded-full">
                <Shield className="h-3 w-3" /> Simulator
              </div>
            </div>

            <p className="text-[10.5px] text-gray-500 leading-normal font-normal">
              Select a sample photo below to test your current accuracy, speed, and concurrency adjustments.
            </p>

            {/* Photo Selector */}
            <div className="grid grid-cols-3 gap-2 select-none">
              {SAMPLE_PHOTOS.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPhoto(p.id)}
                  className={`cursor-pointer rounded-xl border overflow-hidden p-1 transition-all duration-300 ${
                    selectedPhoto === p.id
                      ? "border-cyan-500 bg-cyan-950/15"
                      : "border-white/5 bg-slate-900/40 hover:border-white/10"
                  }`}
                >
                  <div className="relative h-12 bg-slate-950 rounded mb-1 bg-cover bg-center" style={{ backgroundImage: `url(${p.url}?auto=format&fit=crop&w=150&q=80)` }} />
                  <div className="text-[9px] font-bold text-center truncate text-gray-400">{p.name.split(" ")[0]}</div>
                </div>
              ))}
            </div>

            {/* Trigger simulation */}
            <button
              onClick={runSimulation}
              disabled={simulating}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-50 text-white py-3 rounded-xl text-xs font-black transition shadow-lg active:scale-98"
            >
              {simulating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Running Look AI Pipeline...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run Test Analysis
                </>
              )}
            </button>

            {/* Terminal Logging console */}
            {simLogs.length > 0 && (
              <div className="bg-slate-950 rounded-xl border border-white/5 p-3.5 font-mono text-[9px] text-gray-300 space-y-1.5 max-h-[140px] overflow-y-auto select-text leading-4">
                {simLogs.map((log, index) => (
                  <div key={index} className="animate-in fade-in duration-200 font-medium">
                    {log}
                  </div>
                ))}
              </div>
            )}

            {/* Result summary panel */}
            {simResult && !simulating && (
              <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/5 space-y-3.5 text-xs animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="font-black text-white text-[11px] uppercase tracking-wider">Analysis Report</span>
                  <span className="text-[9px] text-cyan-400 font-black uppercase tracking-wider">{simResult.category}</span>
                </div>

                <div className="space-y-1 text-[10.5px] text-slate-400">
                  <div className="flex justify-between"><span className="font-semibold">Engine Used:</span> <span className="font-bold text-white font-mono">{simResult.modelEngine}</span></div>
                  <div className="flex justify-between"><span className="font-semibold">Latencies:</span> <span className="font-bold text-white">{simResult.latencySeconds}s</span></div>
                  <div className="flex justify-between"><span className="font-semibold">Credits Charged:</span> <span className="font-bold text-white">{simResult.creditsUsed} credits</span></div>
                  <div className="flex justify-between"><span className="font-semibold">Crop Overlay:</span> <span className="font-bold text-white">{simResult.suggestedCrop}</span></div>
                </div>

                <div className="border-t border-white/5 pt-2.5">
                  <span className="block font-black text-[9px] uppercase text-gray-500 mb-1.5 tracking-wider">Suggested Presets Sliders</span>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[9.5px] font-mono leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-white/5">
                    <div>Exposure: <span className="font-bold text-cyan-400">{simResult.sliderValues.exposure > 0 ? `+${simResult.sliderValues.exposure}` : simResult.sliderValues.exposure}</span></div>
                    <div>Contrast: <span className="font-bold text-cyan-400">+{simResult.sliderValues.contrast}</span></div>
                    <div>Highlights: <span className="font-bold text-cyan-400">{simResult.sliderValues.highlights}</span></div>
                    <div>Shadows: <span className="font-bold text-cyan-400">+{simResult.sliderValues.shadows}</span></div>
                    <div className="col-span-2 border-t border-white/5 mt-1 pt-1">
                      Split shadows: <span className="font-bold text-indigo-400">{simResult.sliderValues.colorGrading.shadows}</span>
                    </div>
                    <div className="col-span-2">
                      Split highlights: <span className="font-bold text-indigo-400">{simResult.sliderValues.colorGrading.highlights}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
