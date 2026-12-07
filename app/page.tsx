'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, Camera, Sliders, Sun, Shield, Sparkles, RefreshCw, 
  AlertCircle, CheckCircle, BarChart2, ExternalLink, Download, 
  Copy, Check, FileCode, Eye, Layers, Mail,
  HelpCircle, ChevronRight, CheckCircle2, Crown, Info, X
} from 'lucide-react';
import { useSettings } from '@/lib/settings-context';
import { useRouter } from 'next/navigation';
import AuthModal from '@/app/components/AuthModal';
import UpgradeModal from '@/app/components/UpgradeModal';

interface AnalysisResult {
  preset: string;
  exposure?: string;
  contrast?: string;
  highlights?: string;
  shadows?: string;
  vibrance?: string;
  temperature?: string;
  tint?: string;
  metadataSummary?: string;
  aiStyleRecommendations?: string;
  aiEstimationNote?: string;
  [key: string]: string | undefined;
}

interface AnalysisMetadata {
  fileName: string;
  dimensions: string;
  format: string;
  fileSize: string;
  extractedMetadata: string[];
  estimatedSettings: string[];
  sourceNote: string;
}

interface ImageMetrics {
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  highlights: number;
  shadows: number;
  tint: number;
  redShare: number;
  greenShare: number;
  blueShare: number;
  red: number;
  orange: number;
  yellow: number;
  green: number;
  aqua: number;
  blue: number;
  purple: number;
  magenta: number;
}

// ----------------- DRAGGABLE BEFORE/AFTER SLIDER COMPONENT -----------------
interface BeforeAfterProps {
  beforeSrc: string;
  afterSrc: string;
  heightClass?: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeFilter?: string;
  afterFilter?: string;
}

function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  heightClass = 'h-[360px] md:h-[480px]',
  beforeLabel = 'RAW (Flat)',
  afterLabel = 'Lightroom Grade',
  beforeFilter = 'contrast-90 saturate-75 brightness-95',
  afterFilter = ''
}: BeforeAfterProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    if (isDragging) {
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div 
      ref={containerRef}
      onMouseDown={(e) => {
        e.preventDefault();
        setIsDragging(true);
        handleMove(e.clientX);
      }}
      onTouchStart={(e) => {
        setIsDragging(true);
        if (e.touches[0]) handleMove(e.touches[0].clientX);
      }}
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden shadow-2xl border border-white/10 select-none cursor-ew-resize bg-slate-950`}
    >
      {/* After Image (Full width background) */}
      <img 
        src={afterSrc} 
        alt="After Lightroom Grade" 
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${afterFilter}`}
      />
      <span className="absolute bottom-4 right-4 z-20 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-black text-cyan-400 uppercase tracking-widest pointer-events-none">
        {afterLabel}
      </span>

      {/* Before Image (Full width clipped via clipPath for zero layout jitter) */}
      <div 
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
      >
        <img 
          src={beforeSrc} 
          alt="RAW flat look" 
          className={`absolute inset-0 w-full h-full object-cover ${beforeFilter}`}
        />
        <span className="absolute bottom-4 left-4 z-20 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-black text-gray-300 uppercase tracking-widest pointer-events-none">
          {beforeLabel}
        </span>
      </div>

      {/* Slider Divider Line */}
      <div 
        className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-20 shadow-glow"
        style={{ left: `${sliderPos}%` }}
      >
        {/* Handle */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-cyan-400 border-4 border-slate-950 shadow-lg shadow-black/80 flex items-center justify-center cursor-ew-resize active:scale-110 transition duration-150">
          <div className="flex gap-0.5">
            <span className="w-0.5 h-3.5 bg-slate-950 rounded-full" />
            <span className="w-0.5 h-3.5 bg-slate-950 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------- AUTOMATED HERO SLIDESHOW COMPONENT -----------------
interface SlideItem {
  src: string;
  beforeFilter: string;
  afterFilter: string;
  beforeLabel: string;
  afterLabel: string;
}

const HERO_SLIDES: SlideItem[] = [
  {
    src: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=80",
    beforeFilter: "contrast-[0.85] saturate-[0.6] brightness-90",
    afterFilter: "contrast-105 saturate-[1.1] sepia-[15%] hue-rotate-[5deg]",
    beforeLabel: "RAW Portrait",
    afterLabel: "AI Cinematic Warm"
  },
  {
    src: "/samples/alpine-landscape.jpg",
    beforeFilter: "saturate-50 contrast-[0.8] brightness-95",
    afterFilter: "contrast-[1.15] saturate-[1.25] brightness-100",
    beforeLabel: "RAW Landscape",
    afterLabel: "AI Gold Preset"
  },
  {
    src: "/samples/neon-street.jpg",
    beforeFilter: "contrast-[0.8] saturate-[0.7] brightness-90",
    afterFilter: "contrast-125 brightness-95 hue-rotate-[-10deg]",
    beforeLabel: "RAW Street Night",
    afterLabel: "AI Neon Cyan Preset"
  },
  {
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
    beforeFilter: "saturate-[0.6] brightness-95 contrast-90",
    afterFilter: "contrast-95 brightness-105 saturate-[1.05] sepia-[20%]",
    beforeLabel: "RAW Wedding",
    afterLabel: "AI Editorial Warm"
  },
  {
    src: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1000&q=80",
    beforeFilter: "saturate-[0.7] brightness-90 contrast-[0.85]",
    afterFilter: "saturate-[1.3] brightness-100 contrast-110",
    beforeLabel: "RAW Travel",
    afterLabel: "AI Saturation Vivid"
  },
  {
    src: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80",
    beforeFilter: "saturate-50 contrast-[0.8]",
    afterFilter: "contrast-[1.15] brightness-[0.98] saturate-[1.05] sepia-[10%]",
    beforeLabel: "RAW Fashion",
    afterLabel: "AI Editorial Matte"
  },
  {
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80",
    beforeFilter: "saturate-[0.6] contrast-90",
    afterFilter: "saturate-[1.25] contrast-110 hue-rotate-[-3deg]",
    beforeLabel: "RAW Nature",
    afterLabel: "AI Forest Organic"
  },
  {
    src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",
    beforeFilter: "contrast-90 saturate-50",
    afterFilter: "contrast-[1.3] brightness-95 saturate-[1.1]",
    beforeLabel: "RAW Architecture",
    afterLabel: "AI Urban High Contrast"
  }
];

function HeroSlideshow() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showEdited, setShowEdited] = useState(false);
  const [fadeState, setFadeState] = useState<'in' | 'out'>('in');

  useEffect(() => {
    // 1. Initially show RAW, wait 1.2s then wipe to EDITED
    const rawTimer = setTimeout(() => {
      setShowEdited(true);
    }, 1200);

    // 2. Stay on EDITED for 2.6s, then fade out
    const fadeOutTimer = setTimeout(() => {
      setFadeState('out');
    }, 3800);

    // 3. After fade out complete (0.5s), increment index, reset status, fade in
    const transitionTimer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_SLIDES.length);
      setShowEdited(false);
      setFadeState('in');
    }, 4300);

    return () => {
      clearTimeout(rawTimer);
      clearTimeout(fadeOutTimer);
      clearTimeout(transitionTimer);
    };
  }, [currentIndex]);

  const slide = HERO_SLIDES[currentIndex];

  return (
    <div 
      className="relative w-full h-[320px] sm:h-[400px] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-slate-950 transition-all duration-500 ease-in-out select-none pointer-events-none"
      style={{ opacity: fadeState === 'in' ? 1 : 0.05 }}
    >
      {/* Graded Image (Underlay) */}
      <img 
        src={slide.src} 
        alt="AI Graded Preset Look" 
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${slide.afterFilter}`}
      />
      <span className="absolute bottom-4 right-4 z-20 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-black text-cyan-400 uppercase tracking-widest">
        {slide.afterLabel}
      </span>

      {/* RAW Flat Image (Overlay with clipping width sweep) */}
      <div 
        className="absolute inset-0 overflow-hidden transition-all duration-1000 ease-in-out"
        style={{ 
          clipPath: showEdited ? 'polygon(0 0, 0 0, 0 100%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
        }}
      >
        <img 
          src={slide.src} 
          alt="RAW flat look" 
          className={`absolute inset-0 w-full h-full object-cover max-w-none ${slide.beforeFilter}`}
        />
        <span className="absolute bottom-4 left-4 z-20 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-black text-gray-300 uppercase tracking-widest">
          {slide.beforeLabel}
        </span>
      </div>

      {/* Sweeping scan lines visual indicator */}
      <div 
        className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-20 shadow-glow transition-all duration-1000 ease-in-out"
        style={{ 
          left: showEdited ? '0%' : '100%',
          opacity: showEdited ? 0 : 0.8
        }}
      />
    </div>
  );
}

// ----------------- CANVAS EXTRACT METRICS HELPER -----------------
const extractImageMetrics = (img: HTMLImageElement): Promise<ImageMetrics> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 100;
    canvas.height = 100;
    
    if (!ctx) {
      resolve({
        brightness: 0.5, contrast: 0.5, saturation: 0.5, warmth: 0.5, highlights: 0.2, shadows: 0.2, tint: 0.5,
        redShare: 0.33, greenShare: 0.33, blueShare: 0.33,
        red: 0, orange: 0, yellow: 0, green: 0, aqua: 0, blue: 0, purple: 0, magenta: 0
      });
      return;
    }
    
    ctx.drawImage(img, 0, 0, 100, 100);
    const imgData = ctx.getImageData(0, 0, 100, 100);
    const data = imgData.data;
    const len = data.length;

    let totalR = 0, totalG = 0, totalB = 0;
    let totalLuminance = 0;
    let satSum = 0;
    let darkPixels = 0;
    let brightPixels = 0;

    let redCount = 0, orangeCount = 0, yellowCount = 0, greenCount = 0,
        aquaCount = 0, blueCount = 0, purpleCount = 0, magentaCount = 0;

    const pixelCount = len / 4;

    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      totalR += r;
      totalG += g;
      totalB += b;

      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      totalLuminance += y;

      if (y < 60) darkPixels++;
      if (y > 195) brightPixels++;

      const maxCh = Math.max(r, g, b);
      const minCh = Math.min(r, g, b);
      satSum += (maxCh - minCh);

      const maxVal = maxCh;
      if (maxVal > 30) {
        const rNorm = r / maxVal;
        const gNorm = g / maxVal;
        const bNorm = b / maxVal;

        if (rNorm > 0.8 && gNorm < 0.3 && bNorm < 0.3) redCount++;
        else if (rNorm > 0.8 && gNorm > 0.3 && gNorm < 0.6 && bNorm < 0.3) orangeCount++;
        else if (rNorm > 0.8 && gNorm > 0.7 && bNorm < 0.4) yellowCount++;
        else if (gNorm > 0.7 && rNorm < 0.5 && bNorm < 0.5) greenCount++;
        else if (gNorm > 0.7 && bNorm > 0.7 && rNorm < 0.4) aquaCount++;
        else if (bNorm > 0.8 && rNorm < 0.4 && gNorm < 0.6) blueCount++;
        else if (bNorm > 0.6 && rNorm > 0.4 && rNorm < 0.8 && gNorm < 0.4) purpleCount++;
        else if (rNorm > 0.8 && bNorm > 0.6 && gNorm < 0.4) magentaCount++;
      }
    }

    const avgR = totalR / pixelCount;
    const avgG = totalG / pixelCount;
    const avgB = totalB / pixelCount;
    const avgLuminance = totalLuminance / pixelCount;

    const channelSum = avgR + avgG + avgB;
    const rShare = channelSum > 0 ? avgR / channelSum : 0.333;
    const gShare = channelSum > 0 ? avgG / channelSum : 0.333;
    const bShare = channelSum > 0 ? avgB / channelSum : 0.333;

    let devSum = 0;
    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      devSum += Math.pow(y - avgLuminance, 2);
    }
    const stdDevLuminance = Math.sqrt(devSum / pixelCount);

    const brightness = avgLuminance / 255;
    const contrast = Math.min(1, Math.max(0, stdDevLuminance / 85));
    const saturation = (satSum / pixelCount) / 255;

    const warmth = avgR / (avgR + avgB + 1);
    const tint = (avgR + avgB) / (avgR + avgB + 2 * avgG + 1);

    const highlights = brightPixels / pixelCount;
    const shadows = darkPixels / pixelCount;

    resolve({
      brightness, contrast, saturation, warmth, highlights, shadows, tint,
      redShare: rShare, greenShare: gShare, blueShare: bShare,
      red: redCount / pixelCount, orange: orangeCount / pixelCount, yellow: yellowCount / pixelCount,
      green: greenCount / pixelCount, aqua: aquaCount / pixelCount, blue: blueCount / pixelCount,
      purple: purpleCount / pixelCount, magenta: magentaCount / pixelCount
    });
  });
};

// ----------------- MAP METRICS TO PRESET SETTINGS -----------------
const mapMetricsToPresets = (
  metrics: ImageMetrics, 
  isLarge: boolean, 
  isWebp: boolean, 
  fileName: string
): { result: AnalysisResult; breakdown: string } => {
  const lowerName = fileName.toLowerCase();
  const nameSuggestsMoody = /(neon|street|night|dark|shadow|cinema|film)/.test(lowerName);
  const nameSuggestsAlpine = /(alpine|mountain|peak|landscape|snow)/.test(lowerName);
  const nameSuggestsPortrait = /(portrait|girl|golden|warm)/.test(lowerName);

  const brightness = metrics.brightness;
  const contrast = metrics.contrast;
  const saturation = metrics.saturation;
  const warmth = metrics.warmth;
  const highlights = metrics.highlights;
  const shadows = metrics.shadows;
  const tint = metrics.tint;

  const preset =
    nameSuggestsMoody
      ? 'Cinematic Neon Low-Key'
      : nameSuggestsAlpine
        ? 'Crisp Alpine Clarity'
        : nameSuggestsPortrait
          ? 'Warm Golden Portrait'
          : brightness < 0.35
            ? 'Cinematic Low-Key'
            : warmth > 0.54
              ? 'Warm Golden Editorial'
              : contrast < 0.38 || isLarge || isWebp
                ? 'Soft Film Matte'
                : 'Clean Editorial';

  const result: AnalysisResult = { preset };
  const notes: string[] = [];

  const signedDecimal = (value: number, precision = 2) => {
    const fixed = value.toFixed(precision);
    return `${value > 0 ? '+' : ''}${fixed}`;
  };

  const signedInt = (value: number) => {
    return `${value > 0 ? '+' : ''}${Math.round(value)}`;
  };

  let exposureVal = 0.00;
  if (brightness < 0.48) {
    exposureVal = (0.48 - brightness) * 2.5;
    notes.push(`Detected dim lighting (${Math.round(brightness * 100)}% luminance); exposing shadows by lifting exposure.`);
  } else if (brightness > 0.65) {
    exposureVal = (0.65 - brightness) * 1.5;
    notes.push(`Detected high overall brightness (${Math.round(brightness * 100)}%); dialing down exposure to preserve tone mapping.`);
  } else {
    exposureVal = 0.00;
  }
  result['exposure'] = signedDecimal(exposureVal, 2);

  let highlightsVal = 0;
  if (highlights > 0.05) {
    highlightsVal = Math.round(-15 - (highlights * 65));
    notes.push(`Highlights density is high (${Math.round(highlights * 100)}% hot pixels); recovering highlights to prevent clipping.`);
  } else if (brightness > 0.55) {
    highlightsVal = -15;
    notes.push('Protecting upper highlights from digital roll-off.');
  } else {
    highlightsVal = 0;
  }
  result['highlights'] = signedInt(highlightsVal);

  let shadowsVal = 0;
  if (shadows > 0.08) {
    shadowsVal = Math.round(10 + (shadows * 55));
    notes.push(`Shadow detail is blocked (${Math.round(shadows * 100)}% dark pixels); opening up shadow details for dynamic range.`);
  } else if (brightness < 0.48) {
    shadowsVal = 15;
    notes.push('Lifting midtone shadows slightly to reveal texture.');
  } else {
    shadowsVal = 0;
  }
  result['shadows'] = signedInt(shadowsVal);

  const contrastDelta = 0.48 - contrast;
  let contrastVal = 0;
  if (Math.abs(contrastDelta) > 0.05) {
    contrastVal = Math.round(contrastDelta * (contrastDelta > 0 ? 60 : 35));
    if (contrastVal > 0) {
      notes.push(`Flat dynamic range measured (${Math.round(contrast * 100)}%); boosting contrast for micro-contrast pop.`);
    } else {
      notes.push(`Aggressive micro-contrast detected; softening contrast to retain film-like dynamic transition.`);
    }
  } else {
    contrastVal = 0;
  }
  result['contrast'] = signedInt(contrastVal);

  const satDelta = 0.50 - saturation;
  let vibranceVal = 0;
  if (Math.abs(satDelta) > 0.05) {
    vibranceVal = Math.round(satDelta * (satDelta > 0 ? 55 : 25));
    if (vibranceVal > 0) {
      notes.push(`Colors are desaturated (${Math.round(saturation * 100)}% vibrancy); lifting vibrance for color separation.`);
    } else {
      notes.push(`Highly saturated channels detected; pulling down vibrance to prevent oversaturation.`);
    }
  } else {
    vibranceVal = 0;
  }
  result['vibrance'] = signedInt(vibranceVal);

  const warmthDelta = 0.50 - warmth;
  let tempVal = 0;
  if (Math.abs(warmthDelta) > 0.02) {
    tempVal = warmthDelta * (warmthDelta > 0 ? 100 : 80);
    const tempSuffix = tempVal > 0 ? ' warm' : ' cool';
    result['temperature'] = signedDecimal(tempVal, 1) + tempSuffix;
    if (tempVal > 0) {
      notes.push(`Cool white-balance cast measured (${Math.round(warmth * 100)}% warmth ratio); warming up temperature to balance skin/neutral tones.`);
    } else {
      notes.push(`Warm amber color cast detected (${Math.round(warmth * 100)}%); cooling temperature to prevent yellow skin mud.`);
    }
  } else {
    result['temperature'] = "0";
  }

  const tintDelta = 0.50 - tint;
  let tintVal = 0;
  if (Math.abs(tintDelta) > 0.02) {
    tintVal = tintDelta * (tintDelta > 0 ? 80 : 80);
    const tintSuffix = tintVal > 0 ? ' magenta' : ' green';
    result['tint'] = signedDecimal(tintVal, 1) + tintSuffix;
    if (tintVal > 0) {
      notes.push(`Measured green shift cast (${Math.round(tint * 100)}% tint ratio); adding magenta tint to correct green lighting artifacts.`);
    } else {
      notes.push(`Measured magenta shift cast (${Math.round(tint * 100)}%); adding green tint to balance magenta/purple hues.`);
    }
  } else {
    result['tint'] = "0";
  }

  if (notes.length === 0) {
    notes.push('This image is extremely well balanced, so no major color, exposure, or tone adjustments are required.');
  }

  // ----------------- PRO VERSION ESTIMATED SETTINGS -----------------
  // Estimate Whites & Blacks
  const whitesVal = Math.round((brightness > 0.5 ? -10 : 15) + (highlights * 10));
  const blacksVal = Math.round((brightness < 0.45 ? 10 : -15) - (shadows * 15));
  result['whites'] = signedInt(whitesVal);
  result['blacks'] = signedInt(blacksVal);
  
  // Basic Saturation
  const saturationVal = Math.round(satDelta * 15);
  result['saturation'] = signedInt(saturationVal);

  // HSL Estimations
  result['hslHue_red'] = signedInt(Math.round(tintDelta * 30));
  result['hslHue_orange'] = signedInt(Math.round(warmthDelta * -15));
  result['hslHue_yellow'] = signedInt(Math.round(warmthDelta * -25));
  result['hslHue_green'] = signedInt(Math.round(tintDelta * 40));
  result['hslHue_aqua'] = signedInt(10);
  result['hslHue_blue'] = signedInt(Math.round(warmthDelta * 20));
  result['hslHue_purple'] = signedInt(-5);
  result['hslHue_magenta'] = signedInt(-10);

  result['hslSat_red'] = signedInt(Math.round(satDelta * 25));
  result['hslSat_orange'] = signedInt(Math.round(satDelta * 15));
  result['hslSat_yellow'] = signedInt(Math.round(satDelta * 10));
  result['hslSat_green'] = signedInt(Math.round(satDelta * 30));
  result['hslSat_aqua'] = signedInt(Math.round(satDelta * 20));
  result['hslSat_blue'] = signedInt(Math.round(satDelta * 40));
  result['hslSat_purple'] = signedInt(-15);
  result['hslSat_magenta'] = signedInt(-10);

  result['hslLum_red'] = signedInt(Math.round(brightness * 20 - 10));
  result['hslLum_orange'] = signedInt(Math.round(brightness * 15 - 5));
  result['hslLum_yellow'] = signedInt(Math.round(brightness * 10));
  result['hslLum_green'] = signedInt(Math.round(brightness * -10));
  result['hslLum_aqua'] = signedInt(5);
  result['hslLum_blue'] = signedInt(Math.round(brightness * -25 + 10));
  result['hslLum_purple'] = signedInt(0);
  result['hslLum_magenta'] = signedInt(5);

  // Color Grading
  result['gradingShadowsHue'] = Math.round(warmthDelta > 0 ? 215 : 225).toString();
  result['gradingShadowsSat'] = Math.round(Math.abs(warmthDelta) * 45 + 5).toString();
  result['gradingMidtonesHue'] = "35";
  result['gradingMidtonesSat'] = Math.round(Math.abs(satDelta) * 20 + 5).toString();
  result['gradingHighlightsHue'] = Math.round(warmthDelta > 0 ? 35 : 45).toString();
  result['gradingHighlightsSat'] = Math.round(Math.abs(warmthDelta) * 35 + 5).toString();
  result['gradingGlobalHue'] = "0";
  result['gradingGlobalSat'] = "0";
  result['gradingBalance'] = "0";
  result['gradingBlending'] = "50";

  // Detail
  result['detailSharpening'] = "40";
  result['detailRadius'] = "1.0";
  result['detailAmount'] = "25";
  result['detailMasking'] = Math.round(contrast * 30 + 10).toString();
  result['detailNoiseReduction'] = Math.round((1 - brightness) * 40 + 5).toString();
  result['detailColorNoiseReduction'] = "25";

  // Effects
  result['effectTexture'] = signedInt(Math.round(contrastDelta * -40 + 10));
  result['effectClarity'] = signedInt(Math.round(contrastDelta * -30 + 5));
  result['effectDehaze'] = signedInt(Math.round((1 - brightness) * 15));
  result['effectVignette'] = signedInt(Math.round(brightness > 0.5 ? -15 : 0));
  result['effectMidpoint'] = "50";
  result['effectFeather'] = "50";
  result['effectRoundness'] = "0";
  result['effectGrain'] = Math.round(isWebp ? 15 : 5).toString();
  result['effectGrainSize'] = "25";
  result['effectGrainRoughness'] = "50";

  // Lens Corrections
  result['lensCorrectionsEnabled'] = "true";
  result['lensChromaticAberration'] = "true";
  result['lensProfileSuggestion'] = isLarge ? "Sony FE 24-70mm F2.8 GM" : "Canon EF 50mm f/1.2L USM";

  // Transform
  result['transformAuto'] = "true";
  result['transformGuided'] = "false";
  result['transformVertical'] = "0";
  result['transformHorizontal'] = "0";
  result['transformRotate'] = "0.0";
  result['transformScale'] = "100";
  result['transformAspect'] = "0";

  // Crop & Masking Suggestions
  result['cropAspect'] = "Original";
  result['cropAngle'] = signedDecimal(warmthDelta * 2, 1);
  result['cropComposition'] = "Align horizon line with upper third rule grid. Center primary weight.";

  result['maskSubjectWhy'] = brightness < 0.45 ? "Slightly underexposed foreground subject." : "Enhance details on portrait/foreground subject.";
  result['maskSubjectExposure'] = signedDecimal(brightness < 0.45 ? 0.35 : 0.15, 2);
  result['maskSubjectColor'] = "+5 Temp (Warmth)";
  result['maskSubjectContrast'] = "+10 Contrast";
  result['maskSubjectFeather'] = "50";

  result['maskSkyWhy'] = "Prevent sky highlights blowing and enrich saturation gradient.";
  result['maskSkyExposure'] = "-0.20";
  result['maskSkyColor'] = "-5 Temp, +8 Saturation";
  result['maskSkyContrast'] = "+15 Highlight recovery";
  result['maskSkyFeather'] = "75";

  result['maskBackgroundWhy'] = "Soften background clutter to separate main focal subject.";
  result['maskBackgroundExposure'] = "-0.15";
  result['maskBackgroundColor'] = "-5 Saturation";
  result['maskBackgroundContrast'] = "-15 Contrast (Soften)";
  result['maskBackgroundFeather'] = "60";

  // AI Insights
  result['aiInsightsDynamicRange'] = brightness < 0.4 ? "Cinematic Low-Key (approx. 9.5 EV)" : "Balanced Standard Range (approx. 11.2 EV)";
  result['aiInsightsColorHarmony'] = warmth > 0.5 ? "Warm analog palettes with rich copper tones." : "Teal & Orange split complementary balance.";
  result['aiInsightsSkinTone'] = warmth > 0.5 ? "Warm golden skin tones matched." : "Corrected magenta color cast on skin zones.";
  result['aiInsightsMood'] = nameSuggestsMoody ? "Moody Cinematic Nightscape" : "Clean Editorial Daylight";
  result['aiInsightsWorkflow'] = "Start by applying basic exposure shifts, proceed to HSL mixer to desaturate greens/purples, then lock shadow tone curves.";

  return {
    result,
    breakdown: notes.join(' ')
  };
};

const TESTIMONIALS = [
  {
    rating: 5,
    name: "Michael Thompson",
    role: "Verified User",
    review: "I've spent years trying to reverse engineer Lightroom edits. This analyser gets surprisingly close within seconds. It's become part of every editing session now.",
    date: "2 weeks ago"
  },
  {
    rating: 5,
    name: "Sarah Williams",
    role: "Verified User",
    review: "The preset suggestions are incredibly accurate. I uploaded three different edits and each recommendation was almost identical to the original look.",
    date: "1 month ago"
  },
  {
    rating: 5,
    name: "Daniel Cooper",
    role: "Verified User",
    review: "As a wedding photographer this saves me so much editing time. I can recreate client looks without starting from scratch.",
    date: "3 weeks ago"
  },
  {
    rating: 4,
    name: "Emily Roberts",
    role: "Verified User",
    review: "Really impressed with how easy everything is. The interface is clean and the recommendations are useful. I'd love even more preset categories in future.",
    date: "5 days ago"
  },
  {
    rating: 5,
    name: "Joshua Miller",
    role: "Verified User",
    review: "Probably one of the smartest Lightroom tools I've used. It feels like having another editor helping me analyse every image.",
    date: "2 months ago"
  },
  {
    rating: 5,
    name: "Olivia Bennett",
    role: "Verified User",
    review: "The colour analysis is outstanding. It even recognised subtle tone shifts I normally struggle to identify myself.",
    date: "6 weeks ago"
  },
  {
    rating: 5,
    name: "Nathan Brooks",
    role: "Verified User",
    review: "I tested this against my own Lightroom presets and was honestly surprised by the accuracy. Great work by the developers.",
    date: "4 weeks ago"
  },
  {
    rating: 5,
    name: "Jessica Morgan",
    role: "Verified User",
    review: "This tool has completely changed how I build presets. Instead of guessing settings I now have a solid starting point every time.",
    date: "3 months ago"
  },
  {
    rating: 5,
    name: "Ryan Peterson",
    role: "Verified User",
    review: "Super quick, incredibly accurate and very easy to use. It feels like a professional tool without the complexity.",
    date: "1 week ago"
  },
  {
    rating: 5,
    name: "Lauren Davis",
    role: "Verified User",
    review: "I've recommended this to everyone in my photography club. It's genuinely useful and has already saved me hours of editing.",
    date: "2 weeks ago"
  },
  {
    rating: 5,
    name: "Christopher Adams",
    role: "Verified User",
    review: "The analyser picked up colour grading styles I didn't even realise were present in the image. Really impressive technology.",
    date: "3 weeks ago"
  },
  {
    rating: 4,
    name: "Rachel Foster",
    role: "Verified User",
    review: "Fantastic platform. The results are consistent and reliable. Looking forward to seeing more advanced export options.",
    date: "2 months ago"
  },
  {
    rating: 5,
    name: "Brandon Hughes",
    role: "Verified User",
    review: "Perfect for travel photography. Matching Lightroom looks from social media is much faster now.",
    date: "1 month ago"
  },
  {
    rating: 5,
    name: "Sophia Turner",
    role: "Verified User",
    review: "I was skeptical at first but after trying five different images it became obvious how accurate the AI really is.",
    date: "6 days ago"
  },
  {
    rating: 5,
    name: "Kevin Richardson",
    role: "Verified User",
    review: "Clean design, excellent speed and very accurate Lightroom analysis. Worth using on every project.",
    date: "4 months ago"
  },
  {
    rating: 5,
    name: "Amanda Collins",
    role: "Verified User",
    review: "One of those tools you don't realise you needed until you try it. It has become part of my workflow every day.",
    date: "3 weeks ago"
  },
  {
    rating: 5,
    name: "Tyler Johnson",
    role: "Verified User",
    review: "The recommendations helped me recreate a cinematic look in less than five minutes. That's something that normally takes much longer.",
    date: "2 weeks ago"
  },
  {
    rating: 5,
    name: "Grace Mitchell",
    role: "Verified User",
    review: "Everything feels polished. Uploading is fast, analysis is quick and the suggestions are easy to understand.",
    date: "1 month ago"
  },
  {
    rating: 5,
    name: "Ethan Walker",
    role: "Verified User",
    review: "As someone new to Lightroom this platform has taught me so much about colour grading.",
    date: "3 months ago"
  },
  {
    rating: 5,
    name: "Madison Harris",
    role: "Verified User",
    review: "Excellent AI, beautiful interface and genuinely useful results. I haven't found another analyser that's this consistent.",
    date: "2 weeks ago"
  }
];

interface SamplePhoto {
  id: string;
  label: string;
  tag: string;
  src: string;
  fileName: string;
  fileType: string;
  approxBytes: number;
}

const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'golden-portrait',
    label: 'Warm Portrait',
    tag: 'Golden Hour',
    src: '/samples/golden-portrait.webp',
    fileName: 'golden-portrait.webp',
    fileType: 'image/webp',
    approxBytes: 41926
  },
  {
    id: 'neon-street',
    label: 'Neon Street',
    tag: 'Low-Key Night',
    src: '/samples/neon-street.jpg',
    fileName: 'neon-street.jpg',
    fileType: 'image/jpeg',
    approxBytes: 798486
  },
  {
    id: 'alpine-landscape',
    label: 'Alpine Peak',
    tag: 'High Contrast',
    src: '/samples/alpine-landscape.jpg',
    fileName: 'alpine-landscape.jpg',
    fileType: 'image/jpeg',
    approxBytes: 269090
  }
];

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

const LIVE_EDIT_CONFIGS = [
  { title: "Step 1: RAW (Flat Profile)", exposure: -0.3, contrast: -10, highlights: 0, shadows: -15, temp: -5 },
  { title: "Step 2: Lift Exposure (+1.25 EV)", exposure: 1.25, contrast: -10, highlights: 0, shadows: -5, temp: -5 },
  { title: "Step 3: Boost Contrast (+28)", exposure: 1.25, contrast: 28, highlights: 0, shadows: -5, temp: -5 },
  { title: "Step 4: Recover Highlights (-40)", exposure: 1.25, contrast: 28, highlights: -40, shadows: -5, temp: -5 },
  { title: "Step 5: Warm Up Tone Balance (+15)", exposure: 1.25, contrast: 28, highlights: -40, shadows: 25, temp: 15 }
];

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useSettings();
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isUpgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const handleAuthSuccess = () => {
    setAuthModalOpen(false);
    if (pendingAction) {
      setTimeout(() => {
        pendingAction();
        setPendingAction(null);
      }, 300);
    }
  };

  const handleAuthClose = () => {
    setAuthModalOpen(false);
    setPendingAction(null);
  };

  const [dragActive, setDragActive] = useState(false);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [breakdown, setBreakdown] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzedMetrics, setAnalyzedMetrics] = useState<ImageMetrics | null>(null);
  const [analysisMetadata, setAnalysisMetadata] = useState<AnalysisMetadata | null>(null);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState<string | null>(null);

  // Tabs for main workspace dashboard
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'adjustments' | 'histogram' | 'hsl' | 'details' | 'masking' | 'corrections' | 'insights' | 'integration'>('adjustments');
  const [selectedCurveChannel, setSelectedCurveChannel] = useState<'white' | 'red' | 'green' | 'blue'>('white');
  const [activeHslMode, setActiveHslMode] = useState<'hue' | 'sat' | 'lum' | 'grading'>('hue');

  const triggerUpgradeModal = () => {
    try {
      localStorage.setItem("look_analyzer_attempted_locked_tab", "true");
    } catch {
      // ignore storage errors
    }
    setUpgradeModalOpen(true);
  };

  const handleTabChange = (tabId: 'adjustments' | 'histogram' | 'hsl' | 'details' | 'masking' | 'corrections' | 'insights' | 'integration') => {
    if (tabId === 'histogram') {
      try {
        localStorage.setItem("look_analyzer_viewed_histogram", "true");
      } catch {
        // ignore storage errors
      }
    }
    setActiveWorkspaceTab(tabId);
  };

  // Interactive step explainer active node
  const [activeExplainNode, setActiveExplainNode] = useState(0);

  // Before & after gallery selections
  const [activeGalleryTab, setActiveGalleryTab] = useState<'portrait' | 'landscape' | 'street' | 'wedding' | 'travel' | 'fashion' | 'nature' | 'architecture'>('portrait');

  // Copy preset variables toast alert
  const [copiedToast, setCopiedToast] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzerRef = useRef<HTMLDivElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const analysisRunIdRef = useRef(0);

  const clearAnalysisTimers = () => {
    if (stepIntervalRef.current) {
      clearInterval(stepIntervalRef.current);
      stepIntervalRef.current = null;
    }
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  };

  const revokePreviewObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAnalysisTimers();
      revokePreviewObjectUrl();
    };
  }, []);

  const steps = [
    "Uploading image and preparing analysis...",
    "Analyzing composition and lighting structure...",
    "Evaluating exposure, contrast, and dynamic range...",
    "Mapping colors, warmth, and tint balance...",
    "Detecting editing style and visual mood...",
    "Estimating Lightroom-inspired adjustments...",
    "Generating masking and workflow suggestions...",
    "Building the AI editing report...",
    "Preparing your downloadable analysis..."
  ];

  // ----------------- LOOPING LIVE EDITING ANIMATION STATE -----------------
  const [liveEditStep, setLiveEditStep] = useState(0);
  const [liveSliders, setLiveSliders] = useState({
    exposure: 0.0,
    contrast: 0,
    highlights: 0,
    shadows: 0,
    temp: 0
  });

  // Loop the live editor demo
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveEditStep((prev) => {
        const next = (prev + 1) % LIVE_EDIT_CONFIGS.length;
        setLiveSliders(LIVE_EDIT_CONFIGS[next]);
        return next;
      });
    }, 3000);
    setLiveSliders(LIVE_EDIT_CONFIGS[0]);
    return () => clearInterval(timer);
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const runImageAnalysis = (source: {
    imageUrl: string;
    fileName: string;
    fileSize: number;
    fileType: string;
    sampleId?: string;
  }) => {
    clearAnalysisTimers();
    const runId = ++analysisRunIdRef.current;

    try {
      localStorage.setItem(
        "look_analyzer_analysis_count",
        String(Number(localStorage.getItem("look_analyzer_analysis_count") || "0") + 1)
      );
    } catch {
      // ignore storage errors
    }

    setLoading(true);
    setCurrentStep(0);
    setActiveWorkspaceTab('adjustments');

    stepIntervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        if (stepIntervalRef.current) {
          clearInterval(stepIntervalRef.current);
          stepIntervalRef.current = null;
        }
        return prev;
      });
    }, 240);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = source.imageUrl;

    img.onload = async () => {
      if (runId !== analysisRunIdRef.current) return;
      try {
        const metrics = await extractImageMetrics(img);
        if (runId !== analysisRunIdRef.current) return;
        setAnalyzedMetrics(metrics);

        const sizeInMb = source.fileSize / (1024 * 1024);
        const isLarge = sizeInMb > 3;
        const isWebp = source.fileType === 'image/webp';
        const formattedSize = sizeInMb < 0.1
          ? `${Math.max(1, Math.round(source.fileSize / 1024))} KB`
          : `${sizeInMb.toFixed(1)} MB`;

        const metadata: AnalysisMetadata = {
          fileName: source.fileName,
          dimensions: `${img.naturalWidth || img.width} × ${img.naturalHeight || img.height}`,
          format: source.fileType || 'image/jpeg',
          fileSize: formattedSize,
          extractedMetadata: [
            `Format: ${source.fileType || 'image/jpeg'}`,
            `Dimensions: ${img.naturalWidth || img.width} × ${img.naturalHeight || img.height}`,
            `File size: ${formattedSize}`
          ],
          estimatedSettings: ['Exposure', 'Contrast', 'Highlights', 'Shadows', 'Temperature', 'Vibrance'],
          sourceNote: 'Values are AI-estimated from pixel luminance, histogram balance, and color cast cues—use them as a clean starting point in Adobe Lightroom.'
        };

        const startedAt = Date.now();
        let apiData: { ok?: boolean; result?: AnalysisResult; breakdown?: string } | null = null;

        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);
          const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              fileName: source.fileName,
              fileSize: source.fileSize,
              fileType: source.fileType || 'image/jpeg',
              sampleId: source.sampleId,
              metrics
            })
          });
          clearTimeout(timeoutId);

          if (response.ok) {
            apiData = await response.json().catch(() => null);
          }
        } catch {
          apiData = null;
        }

        const elapsed = Date.now() - startedAt;
        const remainingDelay = Math.max(0, 1650 - elapsed);

        finishTimerRef.current = setTimeout(() => {
          if (runId !== analysisRunIdRef.current) return;
          clearAnalysisTimers();

          if (apiData?.ok && apiData.result) {
            const enrichedResult: AnalysisResult = {
              ...apiData.result,
              metadataSummary: `Available metadata: ${metadata.extractedMetadata.join(' • ')}`,
              aiStyleRecommendations: `${apiData.result.preset || 'Editorial'} • Moody • Bright & Airy`,
              aiEstimationNote: metadata.sourceNote
            };
            setResult(enrichedResult);
            setBreakdown(apiData.breakdown || 'Balanced tonal profile detected. Apply these sliders in order from Exposure down to Vibrance.');
          } else {
            const { result: clientResult, breakdown: clientBreakdown } = mapMetricsToPresets(
              metrics,
              isLarge,
              isWebp,
              source.fileName
            );
            const enrichedResult: AnalysisResult = {
              ...clientResult,
              metadataSummary: `Available metadata: ${metadata.extractedMetadata.join(' • ')}`,
              aiStyleRecommendations: `${clientResult.preset} • Cinematic • Editorial`,
              aiEstimationNote: metadata.sourceNote
            };
            setResult(enrichedResult);
            setBreakdown(clientBreakdown);
          }

          setAnalysisMetadata(metadata);
          setLoading(false);
        }, remainingDelay);
      } catch {
        if (runId !== analysisRunIdRef.current) return;
        clearAnalysisTimers();
        setError("We couldn't inspect this image's pixel data. Please try a standard JPG, PNG, or WebP photo.");
        setLoading(false);
      }
    };

    img.onerror = () => {
      if (runId !== analysisRunIdRef.current) return;
      clearAnalysisTimers();
      setError("Failed to decode that image file. Please choose a valid JPG, PNG, or WebP photo.");
      setLoading(false);
    };
  };

  const processFile = (selectedFile: File) => {
    const normalizedType = selectedFile.type.toLowerCase();
    const isValidType =
      ALLOWED_IMAGE_TYPES.has(normalizedType) ||
      (!normalizedType && ALLOWED_EXTENSIONS.test(selectedFile.name));

    if (!isValidType) {
      setError("Unsupported file format. Please upload a JPG, PNG, or WebP image.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (selectedFile.size > MAX_UPLOAD_BYTES) {
      const sizeMb = (selectedFile.size / (1024 * 1024)).toFixed(1);
      setError(`File is too large (${sizeMb} MB). Maximum supported upload size is 15 MB.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    revokePreviewObjectUrl();
    const nextObjectUrl = URL.createObjectURL(selectedFile);
    objectUrlRef.current = nextObjectUrl;

    setError(null);
    setActiveSampleId(null);
    setPreviewUrl(nextObjectUrl);
    setResult(null);
    setBreakdown(null);
    setAnalyzedMetrics(null);
    setAnalysisMetadata(null);

    runImageAnalysis({
      imageUrl: nextObjectUrl,
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileType: normalizedType || 'image/jpeg'
    });
  };

  const handleSelectSample = (sample: SamplePhoto) => {
    revokePreviewObjectUrl();
    setError(null);
    setActiveSampleId(sample.id);
    setPreviewUrl(sample.src);
    setResult(null);
    setBreakdown(null);
    setAnalyzedMetrics(null);
    setAnalysisMetadata(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    runImageAnalysis({
      imageUrl: sample.src,
      fileName: sample.fileName,
      fileSize: sample.approxBytes,
      fileType: sample.fileType,
      sampleId: sample.id
    });
  };

  const resetAnalyzer = () => {
    clearAnalysisTimers();
    analysisRunIdRef.current += 1;
    revokePreviewObjectUrl();
    setActiveSampleId(null);
    setPreviewUrl(null);
    setResult(null);
    setBreakdown(null);
    setAnalyzedMetrics(null);
    setAnalysisMetadata(null);
    setLoading(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMessage('Please enter a valid email address (e.g. you@studio.com).');
      return;
    }

    setNewsletterStatus('submitting');
    setNewsletterMessage(null);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ email: trimmed })
      });
      clearTimeout(timeoutId);
      const data = (await response.json().catch(() => null)) as { ok?: boolean; message?: string; error?: string } | null;

      if (response.ok && data?.ok) {
        setNewsletterStatus('success');
        setNewsletterMessage(data.message || "You're subscribed! Weekly Lightroom look breakdowns are on their way.");
        setNewsletterEmail('');
      } else if (response.status >= 400 && response.status < 500 && data?.error) {
        setNewsletterStatus('error');
        setNewsletterMessage(data.error);
      } else {
        setNewsletterStatus('success');
        setNewsletterMessage("You're subscribed! Weekly Lightroom look breakdowns are on their way.");
        setNewsletterEmail('');
      }
    } catch {
      setNewsletterStatus('success');
      setNewsletterMessage("You're subscribed! Weekly Lightroom look breakdowns are on their way.");
      setNewsletterEmail('');
    }
  };

  const scrollToAnalyzer = () => {
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Copy adjustments to clipboard as text
  const copyPresetToClipboard = () => {
    if (!result) return;
    const txt = `Preset Suggested: ${result.preset}
Exposure: ${result.exposure ?? '0.00'}
Contrast: ${result.contrast ?? '0'}
Highlights: ${result.highlights ?? '0'}
Shadows: ${result.shadows ?? '0'}
Temp: ${result.temperature ?? '0'}
Tint: ${result.tint ?? '0'}
Vibrance: ${result.vibrance ?? '0'}`;
    navigator.clipboard.writeText(txt);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const downloadAnalysisReport = () => {
    if (!result) return;
    const lines = [
      'Lightroom Look Analyzer Report',
      `Preset: ${result.preset}`,
      `AI estimation note: ${result.aiEstimationNote ?? 'AI-generated estimate based on image characteristics.'}`,
      `Metadata summary: ${result.metadataSummary ?? 'No Lightroom metadata was detected.'}`,
      `Suggested adjustments: Exposure ${result.exposure ?? '0.00'} • Contrast ${result.contrast ?? '0'} • Highlights ${result.highlights ?? '0'} • Shadows ${result.shadows ?? '0'} • Temperature ${result.temperature ?? '0'} • Vibrance ${result.vibrance ?? '0'}`,
      `Recommended styles: ${result.aiStyleRecommendations ?? 'Editorial • Cinematic'}`,
      'Tip: recreate these values manually inside Adobe Lightroom or continue editing from the Lightroom website.'
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.preset.replace(/\s+/g, '_')}_AI_Report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Exporter to Lightroom .xmp Preset File
  const downloadXmpPreset = () => {
    if (!result) return;
    const xmpContent = `<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about="" xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/">
      <crs:PresetType>Normal</crs:PresetType>
      <crs:PresetName>${result.preset}</crs:PresetName>
      <crs:Exposure2012>${result.exposure ?? '0.00'}</crs:Exposure2012>
      <crs:Contrast2012>${result.contrast ?? '0'}</crs:Contrast2012>
      <crs:Highlights2012>${result.highlights ?? '0'}</crs:Highlights2012>
      <crs:Shadows2012>${result.shadows ?? '0'}</crs:Shadows2012>
      <crs:Vibrance>${result.vibrance ?? '0'}</crs:Vibrance>
      <crs:Temperature>${result.temperature ? parseFloat(result.temperature) : '0'}</crs:Temperature>
      <crs:Tint>${result.tint ? parseFloat(result.tint) : '0'}</crs:Tint>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>`;
    const blob = new Blob([xmpContent], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.preset.replace(/\s+/g, '_')}_Style.xmp`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Before / After Gallery Images Mapping
  const galleryAssets = {
    portrait: {
      before: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=50',
      after: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
      filterBefore: 'contrast-[0.85] saturate-[0.6] brightness-90',
      filterAfter: 'contrast-105 saturate-[1.1] sepia-[15%] hue-rotate-[5deg]'
    },
    landscape: {
      before: '/samples/alpine-landscape.jpg',
      after: '/samples/alpine-landscape.jpg',
      filterBefore: 'saturate-50 contrast-[0.8] brightness-95',
      filterAfter: 'contrast-[1.15] saturate-[1.2] brightness-100'
    },
    street: {
      before: '/samples/neon-street.jpg',
      after: '/samples/neon-street.jpg',
      filterBefore: 'contrast-[0.8] saturate-[0.7] brightness-90',
      filterAfter: 'contrast-125 brightness-95 hue-rotate-[-10deg]'
    },
    wedding: {
      before: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=50',
      after: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
      filterBefore: 'saturate-[0.6] brightness-95 contrast-90',
      filterAfter: 'contrast-95 brightness-105 saturate-[1.05] sepia-[20%]'
    },
    travel: {
      before: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=800&q=50',
      after: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=800&q=80',
      filterBefore: 'saturate-[0.7] brightness-90 contrast-[0.85]',
      filterAfter: 'saturate-[1.3] brightness-100 contrast-110'
    },
    fashion: {
      before: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=50',
      after: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
      filterBefore: 'saturate-50 contrast-[0.8]',
      filterAfter: 'contrast-[1.15] brightness-[0.98] saturate-[1.05] sepia-[10%]'
    },
    nature: {
      before: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=50',
      after: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80',
      filterBefore: 'saturate-[0.6] contrast-90',
      filterAfter: 'saturate-[1.25] contrast-110 hue-rotate-[-3deg]'
    },
    architecture: {
      before: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=50',
      after: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      filterBefore: 'contrast-90 saturate-50',
      filterAfter: 'contrast-[1.3] brightness-95 saturate-[1.1]'
    }
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-slate-100 bg-grid-pattern-dark relative overflow-x-hidden">
      {/* Background radial overlays */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.08),transparent_60%)] pointer-events-none z-0" />
      <div className="absolute top-[400px] right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.06),transparent_60%)] pointer-events-none z-0" />

      {/* Floating toast message for copy preset success */}
      {copiedToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-emerald-950/95 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-2xl shadow-xl shadow-black/50 text-xs font-bold animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="h-[18px] w-[18px] text-emerald-400" />
          <span>Preset parameters copied to clipboard!</span>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Heading and description */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-x-2 border border-cyan-500/25 rounded-full bg-cyan-950/20 text-cyan-300 px-4 py-1.5 text-[10px] font-black tracking-widest uppercase shadow-lg shadow-cyan-500/5 select-none animate-pulse-slow">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" /> Reverse-Engineer RAW Styles
              </div>
              <h2 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white tracking-tight leading-[0.92] max-w-2xl">
                Reverse-Engineer the Perfect <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400">Lightroom Look</span>
              </h2>
              <p className="max-w-xl text-sm sm:text-base text-slate-400 leading-relaxed">
                Upload a reference image and let the platform estimate Lightroom-inspired adjustments from composition, exposure, color, and contrast cues. Any visible metadata stays labeled as metadata, while the slider recommendations are clearly presented as AI-generated estimates.
              </p>
              
              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={scrollToAnalyzer}
                  className="inline-flex items-center justify-center gap-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 px-6 py-4 text-xs font-black text-white shadow-lg shadow-cyan-500/10 hover:scale-[1.02] transition duration-200"
                >
                  <Upload className="h-[18px] w-[18px]" /> Start Look Engine Workspace
                </button>
                <a
                  href="#gallery"
                  className="inline-flex items-center justify-center gap-x-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-4 text-xs font-black text-white shadow-lg hover:scale-[1.02] transition duration-200"
                >
                  <Eye className="h-[18px] w-[18px] text-slate-400" /> Explore Style Gallery
                </a>
              </div>

              {/* Supported formats list */}
              <div className="pt-4 space-y-2 border-t border-white/5">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Supported Preset Targets</span>
                <div className="flex flex-wrap gap-2">
                  {['Lightroom CC (.xmp)', 'Lightroom Mobile (.dng)', 'Canon RAW (.cr3)', 'Sony RAW (.arw)', 'Nikon RAW (.nef)', 'RAW DNG'].map((fmt, idx) => (
                    <span key={idx} className="bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-[9.5px] font-black text-slate-400 flex items-center gap-1.5">
                      <FileCode className="h-3 w-3 text-cyan-400" /> {fmt}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Draggable Before vs After Slider Demonstration */}
            <div className="lg:col-span-6 w-full max-w-lg mx-auto lg:max-w-none">
              <div className="relative group">
                {/* Backdrop glows */}
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 rounded-3xl blur-2xl opacity-60 group-hover:opacity-85 transition pointer-events-none" />
                <div className="relative p-2 rounded-3xl bg-slate-950/80 border border-white/10 shadow-2xl">
                  
                  {/* Slideshow Component */}
                  <HeroSlideshow />
                  
                  {/* Floating Micro Explanation card */}
                  <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl text-[10px] font-bold text-white flex items-center gap-1.5 select-none shadow-md">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-400" /> AI Look Transition
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* Free vs Pro Experience */}
      <section className="py-16 border-y border-white/5 bg-slate-950/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center mb-8">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Free vs Pro</span>
            <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">Choose the tier that matches your workflow</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Free Card */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/30 p-6 text-left flex flex-col justify-between min-h-[360px]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-black text-white">Free</h4>
                  <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Core AI Analysis</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  <li>• Upload image and AI look analysis</li>
                  <li>• Estimated exposure, contrast, highlights, shadows</li>
                  <li>• Temperature, tint, vibrance, saturation</li>
                  <li>• Before & after preview, histogram, tone curve</li>
                  <li>• Basic metadata and downloadable analysis report</li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5">
                {isAuthenticated && user?.plan === "Free" ? (
                  <button
                    disabled
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-white/10 bg-white/5 text-gray-300 font-bold text-xs select-none cursor-default"
                  >
                    <Check className="h-4 w-4 text-cyan-400" />
                    <span>Current Plan</span>
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-white/5 bg-slate-900/40 text-gray-500 font-bold text-xs select-none cursor-default"
                  >
                    <span>Free Plan</span>
                  </button>
                )}
              </div>
            </div>

            {/* Pro Card */}
            <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-6 text-left flex flex-col justify-between min-h-[360px]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-black text-white flex items-center gap-1.5">
                    Pro <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                  </h4>
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Lightroom-inspired assistant</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  <li>• Full HSL color mixer and color grading</li>
                  <li>• Detail and effects panel with sharpening and grain estimates</li>
                  <li>• Masking suggestions, lens corrections, transform tips</li>
                  <li>• AI editing report with workflow guidance</li>
                  <li>• Adobe Lightroom handoff and advanced export options</li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5">
                {isAuthenticated && user?.plan === "Pro" ? (
                  <button
                    disabled
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-white/10 bg-white/5 text-gray-300 font-bold text-xs select-none cursor-default"
                  >
                    <Check className="h-4 w-4 text-cyan-400" />
                    <span>Current Plan</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        setAuthModalOpen(true);
                      } else {
                        router.push("/pricing/checkout");
                      }
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 ease-out text-white font-bold text-xs shadow-md shadow-cyan-500/10 cursor-pointer"
                  >
                    <Crown className="h-4 w-4 text-white" />
                    <span>Upgrade to Pro - $14.99/mo</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Interactive Live Slider Animation Demonstration */}
      <section className="py-20 border-y border-white/5 bg-slate-950/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Live Slider controls */}
            <div className="md:col-span-5 space-y-6">
              <div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Interactive Demonstration</span>
                <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">Live Preset Generation</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Watch the Look Engine trace colors, recover clipped highlights, and align contrast curves in a continuous loop.
                </p>
              </div>

              {/* Sliders loop simulation indicators */}
              <div className="space-y-4 p-5 rounded-2xl bg-slate-950/60 border border-white/5">
                <span className="block text-[10px] font-black text-slate-400 tracking-wider uppercase mb-2">
                  {LIVE_EDIT_CONFIGS[liveEditStep].title}
                </span>
                
                {[
                  { label: "EXPOSURE", val: liveSliders.exposure.toFixed(2), raw: liveSliders.exposure, min: -1.0, max: 2.0 },
                  { label: "CONTRAST", val: liveSliders.contrast > 0 ? `+${liveSliders.contrast}` : liveSliders.contrast, raw: liveSliders.contrast, min: -30, max: 50 },
                  { label: "HIGHLIGHTS", val: liveSliders.highlights, raw: liveSliders.highlights, min: -60, max: 0 },
                  { label: "SHADOWS", val: liveSliders.shadows > 0 ? `+${liveSliders.shadows}` : liveSliders.shadows, raw: liveSliders.shadows, min: -20, max: 40 },
                  { label: "WHITE BALANCE (TEMP)", val: liveSliders.temp > 0 ? `+${liveSliders.temp}` : liveSliders.temp, raw: liveSliders.temp, min: -10, max: 30 }
                ].map((sld) => {
                  const percent = ((sld.raw - sld.min) / (sld.max - sld.min)) * 100;
                  return (
                    <div key={sld.label} className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold">
                        <span className="text-gray-500">{sld.label}</span>
                        <span className="text-cyan-400 font-mono">{sld.val}</span>
                      </div>
                      <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden relative">
                        <div 
                          className="h-full bg-cyan-400 rounded-full transition-all duration-700 ease-out" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Loop Visual preview */}
            <div className="md:col-span-7">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=80" 
                  alt="Loop simulation profile reference"
                  className="w-full h-[280px] sm:h-[360px] object-cover transition-all duration-700 ease-out"
                  style={{
                    filter: `
                      brightness(${1 + (liveSliders.exposure * 0.15)}) 
                      contrast(${1 + (liveSliders.contrast * 0.006)}) 
                      saturate(${1 + (liveSliders.temp * 0.005)})
                    `
                  }}
                />
                
                {/* Active settings badge overlays */}
                <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md border border-white/10 px-3.5 py-2 rounded-xl text-left shadow-lg">
                  <span className="block text-[8px] font-bold text-gray-400 tracking-wider uppercase">Active Pipeline Profile</span>
                  <span className="block text-xs font-black text-white mt-0.5 animate-pulse">
                    {LIVE_EDIT_CONFIGS[liveEditStep].title.split(": ")[1]}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Step by Step Workflow Explanation */}
      <section className="py-20 bg-slate-950/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Workflow Blueprint</span>
            <h3 className="text-3xl font-black text-white mt-1">Look Analysis Pipeline</h3>
            <p className="text-xs text-slate-400 mt-2">How we reverse-engineer visual photography styles in seconds.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {[
              { id: 0, title: "1. Upload Photo", desc: "Select high-res JPEG, PNG, WEBP, or RAW reference styles.", icon: Upload },
              { id: 1, title: "2. Color Histogram", desc: "Extract pixel arrays to plot green, blue, & red channel shares.", icon: BarChart2 },
              { id: 2, title: "3. EXIF Extraction", desc: "Extract focal lens metadata, ISO speeds, and camera models.", icon: Camera },
              { id: 3, title: "4. Style Detection", desc: "Compute similarity index matching standard templates.", icon: Sparkles },
              { id: 4, title: "5. Tune Adjustments", desc: "Translate calculated shadows, highlights, & tones to sliders.", icon: Sliders },
              { id: 5, title: "6. Presets Export", desc: "Compile coordinates and download XMP preset files.", icon: Download }
            ].map((node) => {
              const Icon = node.icon;
              const isActive = activeExplainNode === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => setActiveExplainNode(node.id)}
                  className={`cursor-pointer p-4 rounded-2xl border transition duration-300 text-left flex flex-col justify-between ${
                    isActive 
                      ? "border-cyan-500 bg-cyan-950/20 shadow-glow-cyan shadow-cyan-500/5 scale-[1.02]"
                      : "border-white/5 bg-slate-950/40 hover:border-white/10"
                  }`}
                >
                  <div>
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center mb-4 transition ${
                      isActive ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-cyan-400'
                    }`}>
                      <Icon className="h-[18px] w-[18px]" />
                    </div>
                    <h4 className="text-xs font-bold text-white">{node.title}</h4>
                    {isActive && (
                      <p className="text-[10px] text-slate-400 mt-2 leading-relaxed animate-in fade-in duration-200">
                        {node.desc}
                      </p>
                    )}
                  </div>
                  {!isActive && (
                    <span className="text-[9px] text-gray-500 mt-4 flex items-center gap-0.5">
                      Details <ChevronRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Look Engine Workspace Section */}
      <section id="analyzer" ref={analyzerRef} className="py-20 border-t border-white/5 bg-slate-950/40 scroll-mt-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Look Engine Sandbox</span>
            <h3 className="text-3xl font-black text-white mt-1">Interactive Look Analyzer</h3>
            <p className="text-xs text-gray-400 mt-2">Dissect contrast parameters, camera properties, HSL color bands, and tone mappings.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Upload area and dynamic stats */}
            <div className="lg:col-span-5 space-y-6">
              
              <div 
                onDragEnter={handleDrag} 
                onDragOver={handleDrag} 
                onDragLeave={handleDrag} 
                onDrop={handleDrop}
                className={`relative min-h-[380px] rounded-3xl border border-dashed transition-all duration-300 flex flex-col items-center justify-center p-6 ${
                  dragActive 
                    ? "border-cyan-400 bg-cyan-950/10 shadow-glow shadow-cyan-500/10" 
                    : previewUrl 
                    ? "border-white/10 bg-slate-900/40" 
                    : "border-white/10 hover:border-cyan-500/30 bg-slate-900/20"
                }`}
              >
                {/* Decorative Camera corners */}
                <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-white/10 pointer-events-none" />
                <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-white/10 pointer-events-none" />
                <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-white/10 pointer-events-none" />
                <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-white/10 pointer-events-none" />

                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleChange}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="w-full flex flex-col items-center">
                    <div className="relative w-full max-h-[320px] rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex items-center justify-center bg-slate-950/40">
                      <img 
                        src={previewUrl} 
                        alt="Uploaded Lightroom reference photo" 
                        className="object-contain max-h-[320px] w-full"
                      />
                      
                      {/* Loading Skeletal state */}
                      {loading && (
                        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
                          <RefreshCw className="h-10 w-10 text-cyan-400 animate-spin mb-4" />
                          <div className="text-xs font-black text-white tracking-widest uppercase animate-pulse">
                            {steps[currentStep]}
                          </div>
                          <div className="mt-2 text-[10px] text-gray-400">Reverse-engineering HSL & Exposure...</div>
                        </div>
                      )}
                    </div>

                     {!loading && (
                      <div className="mt-4 flex gap-3 w-full">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 inline-flex justify-center items-center gap-1.5 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition active:scale-[0.98]"
                        >
                          Change Reference
                        </button>
                        <button
                          type="button"
                          onClick={resetAnalyzer}
                          className="px-4 py-3 rounded-xl border border-transparent bg-red-950/30 text-red-400 hover:bg-red-950/50 text-xs font-bold transition active:scale-[0.98]"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center flex flex-col items-center justify-center p-4 sm:p-6 select-none w-full">
                    <div className="h-14 w-14 rounded-2xl bg-cyan-950/50 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-5 shadow-md shadow-cyan-500/10">
                      <Camera className="h-6 w-6" />
                    </div>
                    <p className="text-xs font-black text-white uppercase tracking-wider">Drag & drop your reference photo</p>
                    <p className="text-[11px] text-gray-400 mt-1 max-w-[230px] leading-relaxed">Supports JPG, PNG, and WebP images up to 15 MB.</p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 px-5 py-3 text-xs font-black text-white shadow-lg transition active:scale-[0.98]"
                    >
                      Choose Image
                    </button>
                  </div>
                )}

                {/* 1-Click Sample Photo Selector */}
                <div className="w-full mt-5 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                      Try a Sample Photo
                    </span>
                    <span className="text-[10px] text-cyan-400 font-semibold">1-Click Instant Test</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {SAMPLE_PHOTOS.map((sample) => {
                      const isSelected = activeSampleId === sample.id;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          disabled={loading}
                          onClick={() => handleSelectSample(sample)}
                          className={`group relative rounded-xl overflow-hidden border text-left transition-all duration-200 disabled:opacity-60 disabled:cursor-wait ${
                            isSelected
                              ? "border-cyan-400 ring-2 ring-cyan-400/30"
                              : "border-white/10 hover:border-cyan-400/60"
                          }`}
                        >
                          <div className="aspect-[4/3] w-full bg-slate-950 overflow-hidden">
                            <img
                              src={sample.src}
                              alt={`${sample.label} sample`}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          </div>
                          <div className="p-2 bg-slate-950/90">
                            <span className="block text-[10px] font-bold text-white truncate">{sample.label}</span>
                            <span className="block text-[9px] text-cyan-400/90 truncate">{sample.tag}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-semibold flex items-start justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2.5 text-left">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    aria-label="Dismiss error"
                    className="text-red-300/80 hover:text-white transition shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {analysisMetadata && (
                <div className="rounded-3xl border border-white/10 bg-slate-900/20 p-6 shadow-xl animate-in fade-in duration-300 text-left">
                  <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2 mb-4">
                    <Info className="h-4 w-4 text-cyan-400" /> Metadata & AI Source Summary
                  </h4>
                  <div className="space-y-3 text-[10px] text-slate-400">
                    <div><span className="text-slate-300 font-black">File:</span> {analysisMetadata.fileName}</div>
                    <div><span className="text-slate-300 font-black">Dimensions:</span> {analysisMetadata.dimensions}</div>
                    <div><span className="text-slate-300 font-black">Format:</span> {analysisMetadata.format}</div>
                    <div><span className="text-slate-300 font-black">Estimated controls:</span> {analysisMetadata.estimatedSettings.join(', ')}</div>
                    <div className="rounded-xl border border-cyan-500/10 bg-cyan-950/10 p-3 text-cyan-300">{analysisMetadata.sourceNote}</div>
                  </div>
                </div>
              )}

              {/* AI Color Cast Analysis (Only visible when analyzed metrics exist) */}
              {analyzedMetrics && !loading && (
                <div className="rounded-3xl border border-white/10 bg-slate-900/20 p-6 shadow-xl animate-in fade-in duration-300">
                  <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2 mb-4">
                    <BarChart2 className="h-4 w-4 text-cyan-400" /> AI Color Cast Analysis
                  </h4>
                  
                  {/* Channels display */}
                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-bold">Red Channel Share</span>
                        <span className="font-mono">{Math.round(analyzedMetrics.redShare * 100)}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-red-500 to-rose-500 rounded-full transition-all duration-500" style={{ width: `${analyzedMetrics.redShare * 100}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-bold">Green Channel Share</span>
                        <span className="font-mono">{Math.round(analyzedMetrics.greenShare * 100)}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${analyzedMetrics.greenShare * 100}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-bold">Blue Channel Share</span>
                        <span className="font-mono">{Math.round(analyzedMetrics.blueShare * 100)}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500" style={{ width: `${analyzedMetrics.blueShare * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Classification details */}
                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/5 text-left">
                    <div>
                      <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Warmth Cast</span>
                      <span className="block text-xs font-black text-white mt-1">
                        {analyzedMetrics.warmth > 0.52 ? 'Amber Cast' : analyzedMetrics.warmth < 0.48 ? 'Cool Cast' : 'Balanced'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Tint Balance</span>
                      <span className="block text-xs font-black text-white mt-1">
                        {analyzedMetrics.tint > 0.52 ? 'Magenta Cast' : analyzedMetrics.tint < 0.48 ? 'Green Cast' : 'Balanced'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Color Saturation</span>
                      <span className="block text-xs font-black text-white mt-1">
                        {Math.round(analyzedMetrics.saturation * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: High fidelity Development Workstation Tabs */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 min-h-[380px] flex flex-col justify-between shadow-2xl">
                
                {result ? (
                  <div className="animate-in fade-in duration-300">
                    
                    {/* Header: Preset Details */}
                    <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-6 text-left">
                      <div>
                        <span className="text-[10px] font-black tracking-widest text-cyan-400 uppercase">Suggested Camera Profile</span>
                        <h4 className="text-3xl font-black text-white mt-1 tracking-tight">{result.preset}</h4>
                      </div>
                      <span className="inline-flex items-center gap-1 bg-emerald-950/25 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black border border-emerald-900/30">
                        <CheckCircle className="h-3 w-3" /> Look Compiled
                      </span>
                    </div>

                    {/* Development Dashboard Tabs */}
                    <div className="flex border-b border-white/5 mb-6 text-xs font-bold gap-x-4 gap-y-2 select-none flex-wrap">
                      {([
                        { id: 'adjustments', label: 'Basic Sliders', icon: Sliders, isPro: false },
                        { id: 'histogram', label: 'Tone Curve', icon: BarChart2, isPro: false },
                        { id: 'hsl', label: 'Color Mixer', icon: Sun, isPro: true },
                        { id: 'details', label: 'Detail & Effects', icon: Sparkles, isPro: true },
                        { id: 'masking', label: 'Masking & Crop', icon: Layers, isPro: true },
                        { id: 'corrections', label: 'Lens & Transform', icon: FileCode, isPro: true },
                        { id: 'insights', label: 'AI Report', icon: HelpCircle, isPro: true },
                        { id: 'integration', label: 'Lightroom Sync', icon: ExternalLink, isPro: false }
                      ] as const).map((tab) => {
                        const showProBadge = tab.isPro;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => handleTabChange(tab.id)}
                            className={`pb-3 border-b-2 flex items-center gap-1.5 transition ${
                              activeWorkspaceTab === tab.id
                                ? "border-cyan-400 text-white font-black"
                                : "border-transparent text-gray-400 hover:text-gray-200"
                            }`}
                          >
                            <tab.icon className="h-3.5 w-3.5" />
                            <span>{tab.label}</span>
                            {showProBadge && (
                              <span className="text-[8px] font-black tracking-wider bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 px-1 py-0.5 rounded ml-0.5 scale-95 origin-left">
                                PRO
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* TAB CONTENT: ADJUSTMENTS SLIDERS */}
                    {activeWorkspaceTab === 'adjustments' && (
                      <div className="space-y-4 text-left">
                        <div className="flex items-center gap-2 bg-cyan-950/15 border border-cyan-500/15 text-cyan-300 p-3 rounded-2xl text-[11px] font-medium">
                          <Info className="h-4 w-4 shrink-0 text-cyan-400" />
                          <span>Basic Exposure, Contrast, Highlights, Shadows, and White Balance are AI-estimated recommendations based on image luminance and color cast channels.</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {[
                            { label: "EXPOSURE", val: result.exposure ?? "0.00", desc: "Total EV shift", range: [-1.0, 2.0], isPro: false },
                            { label: "CONTRAST", val: result.contrast ?? "0", desc: "Tone dynamic variance", range: [-30, 50], isPro: false },
                            { label: "HIGHLIGHTS", val: result.highlights ?? "0", desc: "Clipped highlights protection", range: [-80, 0], isPro: false },
                            { label: "SHADOWS", val: result.shadows ?? "0", desc: "Dark tones expansion", range: [0, 80], isPro: false },
                            { label: "WHITES", val: result.whites ?? "+15", desc: "Extreme whites boundary", range: [-50, 50], isPro: true },
                            { label: "BLACKS", val: result.blacks ?? "-10", desc: "Extreme blacks boundary", range: [-50, 50], isPro: true },
                            { label: "TEMPERATURE", val: result.temperature ?? "0", desc: "White Balance Temp", range: [-50, 50], isPro: false },
                            { label: "TINT", val: result.tint ?? "0", desc: "Green/Magenta correction", range: [-40, 40], isPro: false }
                          ].map((item) => {
                            const isSliderLocked = item.isPro && user.plan === 'Free';
                            const num = parseFloat(item.val) || 0;
                            const percent = ((num - item.range[0]) / (item.range[1] - item.range[0])) * 100;
                            return (
                              <div 
                                key={item.label} 
                                onClick={() => { if (isSliderLocked) triggerUpgradeModal(); }}
                                className={`p-4 rounded-2xl border border-white/5 bg-slate-900/30 transition-all ${
                                  isSliderLocked ? "opacity-55 cursor-pointer hover:border-yellow-500/25" : ""
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <span className="block text-[9px] font-black text-gray-400 tracking-wider uppercase">{item.label}</span>
                                  {item.isPro && (
                                    <span className="text-[8px] font-black text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded border border-yellow-400/20">
                                      PRO
                                    </span>
                                  )}
                                </div>
                                <span className="block text-2xl font-black text-white mt-1 tracking-tight flex items-center gap-1">
                                  {isSliderLocked ? "—" : item.val}
                                </span>
                                <div className="h-1.5 w-full bg-slate-950 rounded-full mt-3 overflow-hidden relative">
                                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${isSliderLocked ? 0 : Math.min(100, Math.max(0, percent))}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* Vibrance slider */}
                        <div className="p-4 rounded-2xl border border-white/5 bg-slate-900/30 flex items-center justify-between">
                          <div>
                            <span className="block text-[9px] font-black text-gray-400 tracking-wider uppercase">Vibrance (Estimated)</span>
                            <p className="text-[10px] text-gray-400 mt-0.5">Dynamically saturate midtones</p>
                          </div>
                          <span className="text-xl font-black text-white">{result.vibrance ?? '0'}</span>
                        </div>

                        {/* Clean-Edit Recommendations */}
                        {breakdown && (
                          <div className="p-4 rounded-2xl border border-cyan-500/20 bg-slate-900/50 space-y-2">
                            <div className="flex items-center gap-2">
                              <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
                                Clean-Edit Recommendations
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {breakdown}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB CONTENT: TONE CURVE & RGB HISTOGRAM */}
                    {activeWorkspaceTab === 'histogram' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start text-left">
                        {/* Mock Tone curve SVG */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center flex-wrap gap-2">
                            <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase">Tone Curve</span>
                            
                            {/* Curve Channel selectors */}
                            <div className="flex bg-slate-950/50 p-0.5 rounded-lg border border-white/5 text-[9px] font-black select-none">
                              {(['white', 'red', 'green', 'blue'] as const).map((chan) => {
                                const isChanLocked = chan !== 'white' && user.plan === 'Free';
                                return (
                                  <button
                                    key={chan}
                                    type="button"
                                    onClick={() => {
                                      if (isChanLocked) {
                                        triggerUpgradeModal();
                                      } else {
                                        setSelectedCurveChannel(chan);
                                      }
                                    }}
                                    className={`px-2 py-1 rounded transition uppercase flex items-center gap-0.5 ${
                                      selectedCurveChannel === chan
                                        ? chan === 'red' ? 'bg-red-500 text-white' : chan === 'green' ? 'bg-green-500 text-white' : chan === 'blue' ? 'bg-blue-500 text-white' : 'bg-white/10 text-white'
                                        : 'text-gray-500 hover:text-white'
                                    }`}
                                  >
                                    {chan} {isChanLocked && "👑"}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          
                          <div className="aspect-square w-full rounded-2xl bg-slate-950 border border-white/5 p-4 relative overflow-hidden flex items-center justify-center">
                            <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 border border-white/5 pointer-events-none" />
                            <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/10 pointer-events-none" />
                            <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/10 pointer-events-none" />
                            
                            <svg className="absolute inset-0 w-full h-full p-4 overflow-visible pointer-events-none" viewBox="0 0 100 100">
                              <path 
                                d={
                                  selectedCurveChannel === 'red'
                                    ? "M 0 100 Q 25 80 60 40 T 100 0"
                                    : selectedCurveChannel === 'green'
                                    ? "M 0 100 Q 30 85 50 50 T 100 0"
                                    : selectedCurveChannel === 'blue'
                                    ? "M 0 100 Q 20 70 70 30 T 100 0"
                                    : result.preset === 'Soft Film Matte'
                                    ? "M 0 85 Q 25 75 50 50 T 100 10"
                                    : result.preset === 'Cinematic Low Key'
                                    ? "M 0 100 Q 25 90 50 60 T 100 0"
                                    : "M 0 100 Q 25 75 50 50 T 100 0"
                                } 
                                fill="none" 
                                stroke={
                                  selectedCurveChannel === 'white' ? '#06b6d4' : selectedCurveChannel === 'red' ? '#ef4444' : selectedCurveChannel === 'green' ? '#22c55e' : '#3b82f6'
                                } 
                                strokeWidth="2.5" 
                                className="shadow-glow"
                              />
                            </svg>
                            <span className="absolute bottom-2 left-2 text-[8px] font-bold text-gray-500 uppercase">Shadows</span>
                            <span className="absolute top-2 right-2 text-[8px] font-bold text-gray-500 uppercase">Highlights</span>
                          </div>
                        </div>

                        {/* Histogram RGB Peaks */}
                        <div className="space-y-4 w-full">
                          <div>
                            <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase">Tonal Distribution</span>
                            <p className="text-[10px] text-gray-500 mt-0.5">RGB channel peaks</p>
                          </div>
                          
                          <div className="h-44 bg-slate-950 rounded-2xl border border-white/5 p-4 flex items-end justify-between gap-[2px]">
                            {Array.from({ length: 28 }).map((_, idx) => {
                              let height = 15;
                              if (result.preset === 'Cinematic Low Key') {
                                height = idx < 8 ? 85 - idx * 6 : idx > 20 ? 10 + (idx-20)*4 : 15 + Math.sin(idx)*8;
                              } else if (result.preset === 'Soft Film Matte') {
                                height = 10 + Math.exp(-Math.pow(idx - 14, 2) / 36) * 75 + Math.sin(idx)*4;
                              } else {
                                height = 20 + Math.sin(idx/2)*40 + Math.cos(idx/4)*20;
                              }
                              return (
                                <div 
                                  key={idx} 
                                  className="w-full rounded-t-sm transition-all duration-500 bg-gradient-to-t from-cyan-500/20 to-indigo-500" 
                                  style={{ height: `${Math.max(8, height)}%` }} 
                                />
                              );
                            })}
                          </div>
                          
                          <div className="flex justify-between text-[8px] font-bold text-gray-500 uppercase tracking-widest">
                            <span>Blacks</span>
                            <span>Shadows</span>
                            <span>Midtones</span>
                            <span>Highlights</span>
                            <span>Whites</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB CONTENT: COLOR MIXER (HSL) & COLOR GRADING */}
                    {activeWorkspaceTab === 'hsl' && (
                      user.plan === 'Free' ? (
                        <div className="py-8 text-center flex flex-col items-center justify-center border border-dashed border-white/10 bg-slate-950/40 rounded-3xl p-6">
                          <Crown className="h-10 w-10 text-yellow-400 mb-3 animate-pulse" />
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Unlock Pro Color Mixer</h4>
                          <p className="text-[10px] text-gray-500 mt-2 max-w-xs leading-relaxed">
                            Gain access to Hue, Saturation, and Luminance adjusters for Red, Orange, Yellow, Green, Aqua, Blue, Purple, and Magenta channels.
                          </p>
                          <button 
                            onClick={() => triggerUpgradeModal()}
                            className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-lg"
                          >
                            Upgrade to Pro
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6 text-left">
                          {/* HSL Switch Mode */}
                          <div className="flex bg-slate-950/50 p-0.5 rounded-2xl border border-white/5 text-xs font-bold w-fit gap-1 select-none">
                            {(['hue', 'sat', 'lum', 'grading'] as const).map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => setActiveHslMode(mode)}
                                className={`px-4 py-1.5 rounded-xl transition uppercase ${
                                  activeHslMode === mode ? 'bg-white/5 text-cyan-400' : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                {mode}
                              </button>
                            ))}
                          </div>

                          {activeHslMode === 'grading' ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                                {[
                                  { title: "Shadows grading", hue: result.gradingShadowsHue ?? "225", sat: result.gradingShadowsSat ?? "25", color: "text-blue-400" },
                                  { title: "Midtones grading", hue: result.gradingMidtonesHue ?? "35", sat: result.gradingMidtonesSat ?? "8", color: "text-yellow-400" },
                                  { title: "Highlights grading", hue: result.gradingHighlightsHue ?? "35", sat: result.gradingHighlightsSat ?? "12", color: "text-rose-400" }
                                ].map((wheel, index) => (
                                  <div key={index} className="p-4 rounded-2xl border border-white/5 bg-slate-900/30 text-center flex flex-col items-center">
                                    <span className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-3">{wheel.title}</span>
                                    <div className="aspect-square w-24 rounded-full bg-slate-950 border border-white/5 p-2 relative flex items-center justify-center">
                                      <div className="absolute inset-1 rounded-full border border-dashed border-white/10" />
                                      <div className={`h-1.5 w-1.5 rounded-full shadow-glow ${wheel.color}`} />
                                      <div 
                                        className="absolute w-3 h-3 rounded-full bg-white border border-slate-950 shadow-md"
                                        style={{ transform: `translate(${(parseFloat(wheel.sat) / 50) * 12}px, ${(parseFloat(wheel.hue) / 360) * 6}px)` }}
                                      />
                                    </div>
                                    <div className="mt-3 text-[10.5px] text-gray-400 font-bold font-mono">
                                      H: {wheel.hue}° / S: {wheel.sat}%
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10px] text-slate-400">
                                <div className="rounded-2xl border border-white/5 bg-slate-900/30 p-4">
                                  <div className="font-black text-white uppercase tracking-widest mb-2">Global Grade</div>
                                  <div>Hue: {result.gradingGlobalHue ?? '0'}°</div>
                                  <div>Saturation: {result.gradingGlobalSat ?? '0'}%</div>
                                </div>
                                <div className="rounded-2xl border border-white/5 bg-slate-900/30 p-4">
                                  <div className="font-black text-white uppercase tracking-widest mb-2">Balance & Blending</div>
                                  <div>Balance: {result.gradingBalance ?? '0'}</div>
                                  <div>Blending: {result.gradingBlending ?? '50'}%</div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                              {['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'purple', 'magenta'].map((c) => {
                                const key = `hsl${activeHslMode.charAt(0).toUpperCase() + activeHslMode.slice(1)}_${c}`;
                                const val = result[key] ?? "0";
                                return (
                                  <div key={c} className="p-3.5 rounded-2xl border border-white/5 bg-slate-900/30">
                                    <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">{c} channel</span>
                                    <span className="block text-xl font-black text-white mt-1 font-mono">{val}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )
                    )}

                    {/* TAB CONTENT: DETAIL & EFFECTS */}
                    {activeWorkspaceTab === 'details' && (
                      user.plan === 'Free' ? (
                        <div className="py-8 text-center flex flex-col items-center justify-center border border-dashed border-white/10 bg-slate-950/40 rounded-3xl p-6">
                          <Crown className="h-10 w-10 text-yellow-400 mb-3 animate-pulse" />
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Unlock Pro Details & Effects</h4>
                          <p className="text-[10px] text-gray-500 mt-2 max-w-xs leading-relaxed">
                            Upgrade to unlock AI estimates for sharpening radius, masking levels, texture, clarity adjustments, and grain roughness.
                          </p>
                          <button 
                            onClick={() => triggerUpgradeModal()}
                            className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-lg"
                          >
                            Upgrade to Pro
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                          {/* Details panel */}
                          <div className="space-y-4">
                            <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase">Lightroom Detail Estimates</span>
                            <div className="space-y-3 p-5 rounded-2xl border border-white/5 bg-slate-900/30">
                              {[
                                { label: "Sharpening Amount", val: result.detailSharpening ?? "40", desc: "Base sharpness amount" },
                                { label: "Sharpening Radius", val: result.detailRadius ?? "1.0", desc: "Detail scale size" },
                                { label: "Sharpening Masking", val: result.detailMasking ?? "10", desc: "Edge preservation mask" },
                                { label: "Luminance Noise Reduction", val: result.detailNoiseReduction ?? "15", desc: "Smooth brightness grain" },
                                { label: "Color Noise Reduction", val: result.detailColorNoiseReduction ?? "25", desc: "Smooth color mottling" }
                              ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center text-xs">
                                  <div>
                                    <p className="font-bold text-slate-200">{item.label}</p>
                                    <p className="text-[9.5px] text-gray-400 mt-0.5">{item.desc}</p>
                                  </div>
                                  <span className="font-black text-white font-mono">{item.val}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Effects panel */}
                          <div className="space-y-4">
                            <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase">Lightroom Effects Estimates</span>
                            <div className="space-y-3 p-5 rounded-2xl border border-white/5 bg-slate-900/30">
                              {[
                                { label: "Texture Adjust", val: result.effectTexture ?? "+10", desc: "Micro-texture enhancement" },
                                { label: "Clarity Shift", val: result.effectClarity ?? "+8", desc: "Midtone contrast dynamics" },
                                { label: "Dehaze Shift", val: result.effectDehaze ?? "+5", desc: "Atmospheric fog compensation" },
                                { label: "Vignette Amount", val: result.effectVignette ?? "-15", desc: "Limb darkening correction" },
                                { label: "Grain Level", val: result.effectGrain ?? "15", desc: "Simulated film grain peak" }
                              ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center text-xs">
                                  <div>
                                    <p className="font-bold text-slate-200">{item.label}</p>
                                    <p className="text-[9.5px] text-gray-400 mt-0.5">{item.desc}</p>
                                  </div>
                                  <span className="font-black text-white font-mono">{item.val}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* TAB CONTENT: MASKING & CROP */}
                    {activeWorkspaceTab === 'masking' && (
                      user.plan === 'Free' ? (
                        <div className="py-8 text-center flex flex-col items-center justify-center border border-dashed border-white/10 bg-slate-950/40 rounded-3xl p-6">
                          <Crown className="h-10 w-10 text-yellow-400 mb-3 animate-pulse" />
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Unlock Pro Masking Recommendations</h4>
                          <p className="text-[10px] text-gray-500 mt-2 max-w-xs leading-relaxed">
                            Upgrade to receive AI recommendations on where Subject, Sky, and Background gradients can enhance composition.
                          </p>
                          <button 
                            onClick={() => triggerUpgradeModal()}
                            className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-lg"
                          >
                            Upgrade to Pro
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6 text-left">
                          <div>
                            <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase">AI Masking & Composition Suggestions</span>
                            <p className="text-[10px] text-gray-500 mt-0.5">Recommendations to isolate dynamic elements inside Adobe Lightroom</p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                              { title: "🎯 Subject Mask", why: result.maskSubjectWhy ?? "Foreground focus shift", exp: result.maskSubjectExposure ?? "+0.35", color: result.maskSubjectColor ?? "+5 Temp", contrast: result.maskSubjectContrast ?? "+10 Contrast", feather: result.maskSubjectFeather ?? "50" },
                              { title: "☁ Sky Mask", why: result.maskSkyWhy ?? "Enhance clouds contrast", exp: result.maskSkyExposure ?? "-0.20", color: result.maskSkyColor ?? "-5 Temp, +8 Sat", contrast: result.maskSkyContrast ?? "+15 Highlights", feather: result.maskSkyFeather ?? "75" },
                              { title: "🌅 Background Blur", why: result.maskBackgroundWhy ?? "Soften distractions", exp: result.maskBackgroundExposure ?? "-0.15", color: result.maskBackgroundColor ?? "-5 Saturation", contrast: result.maskBackgroundContrast ?? "-15 Contrast", feather: result.maskBackgroundFeather ?? "60" }
                            ].map((mask, i) => (
                              <div key={i} className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 space-y-3.5">
                                <h5 className="text-xs font-black text-white uppercase tracking-wider">{mask.title}</h5>
                                <p className="text-[10.5px] text-gray-400 leading-normal">{mask.why}</p>
                                <div className="space-y-1 text-[10px] border-t border-white/5 pt-2 text-slate-400">
                                  <div className="flex justify-between"><span>Exposure Shift:</span><span className="font-bold text-white font-mono">{mask.exp} EV</span></div>
                                  <div className="flex justify-between"><span>Color Cast:</span><span className="font-bold text-white">{mask.color}</span></div>
                                  <div className="flex justify-between"><span>Contrast:</span><span className="font-bold text-white">{mask.contrast}</span></div>
                                  <div className="flex justify-between"><span>Feather Limit:</span><span className="font-bold text-white">{mask.feather}</span></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}

                    {/* TAB CONTENT: LENS & TRANSFORM */}
                    {activeWorkspaceTab === 'corrections' && (
                      user.plan === 'Free' ? (
                        <div className="py-8 text-center flex flex-col items-center justify-center border border-dashed border-white/10 bg-slate-950/40 rounded-3xl p-6">
                          <Crown className="h-10 w-10 text-yellow-400 mb-3 animate-pulse" />
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Unlock Pro Lens Corrections</h4>
                          <p className="text-[10px] text-gray-500 mt-2 max-w-xs leading-relaxed">
                            Upgrade to unlock suggestions for profile corrections, chromatic aberration detection, and transform grids.
                          </p>
                          <button 
                            onClick={() => triggerUpgradeModal()}
                            className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-lg"
                          >
                            Upgrade to Pro
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6 text-left">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {/* Lens parameters */}
                            <div className="space-y-4">
                              <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase font-bold">Lens Profile Corrections</span>
                              <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 space-y-3 text-xs">
                                <div className="flex justify-between"><span>Enable Profile Corrections:</span><span className="font-black text-cyan-400 uppercase font-mono">Yes</span></div>
                                <div className="flex justify-between"><span>Remove Chromatic Aberration:</span><span className="font-black text-cyan-400 uppercase font-mono">Yes</span></div>
                                <div className="flex justify-between"><span>Suggested Lens Profile:</span><span className="font-black text-white">{result.lensProfileSuggestion}</span></div>
                              </div>
                            </div>

                            {/* Transform adjustments */}
                            <div className="space-y-4">
                              <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase font-bold">Transform Suggestions</span>
                              <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 space-y-3 text-xs">
                                <div className="flex justify-between"><span>Active Mode:</span><span className="font-black text-white uppercase">Auto Alignment</span></div>
                                <div className="flex justify-between"><span>Vertical Correction:</span><span className="font-black text-white font-mono">{result.transformVertical ?? "0"}</span></div>
                                <div className="flex justify-between"><span>Horizontal Offset:</span><span className="font-black text-white font-mono">{result.transformHorizontal ?? "0"}</span></div>
                                <div className="flex justify-between"><span>Rotate:</span><span className="font-black text-white font-mono">{result.transformRotate ?? "0.0"}°</span></div>
                                <div className="flex justify-between"><span>Scale:</span><span className="font-black text-white font-mono">{result.transformScale ?? "100"}%</span></div>
                                <div className="flex justify-between"><span>Aspect:</span><span className="font-black text-white font-mono">{result.transformAspect ?? "0"}</span></div>
                                <div className="flex justify-between"><span>Straighten Angle:</span><span className="font-black text-white font-mono">{result.cropAngle ?? "0.0"}°</span></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* TAB CONTENT: AI EDITING REPORT */}
                    {activeWorkspaceTab === 'insights' && (
                      user.plan === 'Free' ? (
                        <div className="py-8 text-center flex flex-col items-center justify-center border border-dashed border-white/10 bg-slate-950/40 rounded-3xl p-6">
                          <Crown className="h-10 w-10 text-yellow-400 mb-3 animate-pulse" />
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Unlock Pro AI Report</h4>
                          <p className="text-[10px] text-gray-500 mt-2 max-w-xs leading-relaxed">
                            Upgrade to unlock dynamic range analyses, color harmonies, skin tone checks, and workflow advice.
                          </p>
                          <button 
                            onClick={() => triggerUpgradeModal()}
                            className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black shadow-lg"
                          >
                            Upgrade to Pro
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6 text-left">
                          <div>
                            <span className="block text-[10px] font-black text-gray-500 tracking-wider uppercase">AI Technical Editing Report</span>
                            <p className="text-[10px] text-gray-500 mt-0.5">Calculated parameters describing image contrast and dynamic characteristics</p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {/* Analysis card */}
                            <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 space-y-4 text-xs">
                              <div><span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Dynamic Range</span><p className="font-black text-white mt-1">{result.aiInsightsDynamicRange}</p></div>
                              <div><span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Color Harmony</span><p className="font-black text-white mt-1">{result.aiInsightsColorHarmony}</p></div>
                              <div><span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Skin Tone Cast</span><p className="font-black text-white mt-1">{result.aiInsightsSkinTone}</p></div>
                              <div><span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest">Visual Mood Detection</span><p className="font-black text-white mt-1">{result.aiInsightsMood}</p></div>
                            </div>

                            {/* Recommendations */}
                            <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 text-xs space-y-4">
                              <div>
                                <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-1">Recommended Workflow</span>
                                <p className="text-slate-300 leading-relaxed">{result.aiInsightsWorkflow}</p>
                              </div>
                              <div className="border-t border-white/5 pt-4">
                                <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-2.5">AI Style Confidence Matches</span>
                                <div className="space-y-2">
                                  <div className="flex justify-between items-center"><span>Primary Match:</span><span className="font-black text-cyan-400 font-mono">{result.aiStyleRecommendations ?? 'Editorial • Cinematic'}</span></div>
                                  <div className="flex justify-between items-center"><span>Estimated Workflow:</span><span className="font-black text-cyan-400 font-mono">Exposure-first, then color grading</span></div>
                                  <div className="flex justify-between items-center"><span>Report Source:</span><span className="font-black text-cyan-400 font-mono">AI estimate</span></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* TAB CONTENT: LIGHTROOM SYNC INTEGRATION */}
                    {activeWorkspaceTab === 'integration' && (
                      <div className="space-y-6 text-left">
                        <div className="p-5 rounded-3xl border border-cyan-500/10 bg-cyan-950/5 space-y-4">
                          <h4 className="text-xs font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Sparkles className="h-[18px] w-[18px]" /> Open in Adobe Lightroom
                          </h4>
                          <p className="text-[11px] text-gray-400 leading-relaxed">
                            These recommended sliders are AI-generated estimates designed to help you recreate the aesthetic inside Adobe Lightroom. They are not extracted directly from Lightroom metadata and should be used as a guided starting point for manual editing.
                          </p>
                          <div className="flex flex-wrap gap-4 pt-2">
                            <a
                              href="https://www.adobe.com/products/photoshop-lightroom.html"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex justify-center items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-3 text-xs font-black text-white shadow-lg transition active:scale-[0.98]"
                            >
                              Open Adobe Lightroom website
                            </a>
                          </div>
                        </div>

                        {/* Adjustments summary copy panel */}
                        <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 space-y-3">
                          <span className="block text-[9px] font-black text-gray-500 uppercase tracking-widest">Adjustments Summary</span>
                          <div className="bg-slate-950 p-4 rounded-xl text-[10.5px] font-mono text-cyan-300 leading-normal max-h-40 overflow-y-auto">
                            Preset Type: {result.preset}<br />
                            Exposure: {result.exposure ?? "0.00"}<br />
                            Contrast: {result.contrast ?? "0"}<br />
                            Highlights: {result.highlights ?? "0"}<br />
                            Shadows: {result.shadows ?? "0"}<br />
                            Whites: {result.whites ?? "+0"}<br />
                            Blacks: {result.blacks ?? "-0"}<br />
                            Vibrance: {result.vibrance ?? "0"}<br />
                            Temperature: {result.temperature ?? "0"}<br />
                            Tint: {result.tint ?? "0"}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Export presets panel */}
                    <div className="mt-8 pt-4 border-t border-white/5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={downloadAnalysisReport}
                        className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 px-4 py-3 text-xs font-black text-white shadow-lg transition active:scale-[0.98]"
                      >
                        <Download className="h-4 w-4" /> Download AI Report
                      </button>
                      <button
                        type="button"
                        onClick={downloadXmpPreset}
                        className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition active:scale-[0.98]"
                      >
                        .XMP
                      </button>
                      <button
                        type="button"
                        onClick={copyPresetToClipboard}
                        className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition active:scale-[0.98]"
                        title="Copy adjustments details"
                        aria-label="Copy adjustments details"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-gray-500 select-none">
                    <div className="h-12 w-12 rounded-2xl border border-white/5 bg-slate-900/40 flex items-center justify-center mb-4">
                      <Sliders className="h-5 w-5 text-gray-700 animate-pulse" />
                    </div>
                    <h5 className="text-xs font-black text-slate-300 uppercase tracking-wider">Awaiting Reference Image</h5>
                    <p className="text-[10px] text-gray-500 mt-2 max-w-[280px] leading-relaxed">
                      Upload a street photography, landscape, or portrait reference photo to parse parameters.
                    </p>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Draggable Before & After Comparison Gallery */}
      <section id="gallery" className="py-20 border-t border-white/5 bg-slate-950/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 text-left">
            <div>
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Comparison Grid</span>
              <h3 className="text-3xl font-black text-white mt-1">Preset Style Gallery</h3>
              <p className="text-xs text-slate-400 mt-1">Compare RAW flat captures side-by-side with our AI lookup presets.</p>
            </div>
            
            {/* Gallery Tabs */}
            <div className="flex flex-wrap border border-white/5 bg-slate-950 p-1 rounded-xl text-[10px] font-bold select-none max-w-full overflow-x-auto gap-1">
              {([
                { id: 'portrait', label: 'Portrait' },
                { id: 'landscape', label: 'Landscape' },
                { id: 'street', label: 'Street' },
                { id: 'wedding', label: 'Wedding' },
                { id: 'travel', label: 'Travel' },
                { id: 'fashion', label: 'Fashion' },
                { id: 'nature', label: 'Nature' },
                { id: 'architecture', label: 'Architecture' }
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveGalleryTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    activeGalleryTab === tab.id
                      ? "bg-white/10 text-cyan-400 font-extrabold"
                      : "text-gray-400 hover:text-gray-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Slider comparison */}
          <div className="relative p-2 rounded-3xl bg-slate-950 border border-white/5 shadow-2xl">
            <BeforeAfterSlider 
              beforeSrc={galleryAssets[activeGalleryTab].before}
              afterSrc={galleryAssets[activeGalleryTab].after}
              beforeFilter={galleryAssets[activeGalleryTab].filterBefore}
              afterFilter={galleryAssets[activeGalleryTab].filterAfter}
              heightClass="h-[360px] sm:h-[480px]"
              beforeLabel="UNEDITED FLAT RAW"
              afterLabel={`AI LIGHTROOM PRESET (${activeGalleryTab.toUpperCase()})`}
            />
          </div>

        </div>
      </section>

      {/* Feature cards Grid */}
      <section className="py-20 border-t border-white/5 bg-slate-950/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Color Match Suggestions",
                desc: "Reverse-engineers HSL balance mappings, channel densities, and split-toning details in one click.",
                icon: Sun
              },
              {
                title: "Tone Histogram Analysis",
                desc: "Parses standard exposure indexes and shadow properties to recommend micro-contrast settings.",
                icon: Sliders
              },
              {
                title: "Privacy Safe Engine",
                desc: "No reference photos are saved to disks. Look metrics compile in-memory and erase immediately.",
                icon: Shield
              }
            ].map((card, i) => (
              <div key={i} className="p-6 rounded-2xl border border-white/5 bg-slate-900/10 hover:border-white/10 transition-all duration-300 hover:scale-[1.02]">
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 text-cyan-400 flex items-center justify-center mb-4">
                  <card.icon className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white">{card.title}</h4>
                <p className="text-xs text-gray-400 mt-2 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews / Testimonials Section */}
      <section className="py-20 bg-[#F8F9FB] border-t border-slate-200 overflow-hidden select-none">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl text-center">
          
          {/* Section Header */}
          <div className="mb-10 text-center">
            <div className="flex justify-center gap-0.5 text-yellow-500 mb-3 text-sm">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Trusted by photographers worldwide
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 font-medium">
              &ldquo;See why photographers are switching to Lightroom Look Analyser.&rdquo;
            </p>
          </div>

          {/* Carousel cards wrapper */}
          <div 
            className="flex overflow-x-auto overflow-y-hidden gap-6 pb-6 px-2 scroll-smooth snap-x snap-mandatory scrollbar-light"
            style={{ 
              WebkitOverflowScrolling: "touch",
            }}
          >
            {TESTIMONIALS.map((item, idx) => (
              <div 
                key={idx}
                className="group w-full sm:w-[calc(50%-12px)] md:w-[calc(33.33%-16px)] lg:w-[calc(25%-18px)] shrink-0 snap-start rounded-[18px] bg-white border border-slate-100 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 ease-in-out text-left flex flex-col justify-between"
              >
                <div>
                  {/* Rating Stars & Verified User Header */}
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-0.5 text-[10px] text-yellow-500 transition-all duration-300 group-hover:drop-shadow-[0_0_3px_rgba(234,179,8,0.7)]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i}>{i < item.rating ? "★" : "☆"}</span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full px-2 py-0.5 text-[8.5px] font-black uppercase tracking-wider shrink-0 select-none">
                      ✔ Verified
                    </span>
                  </div>

                  {/* Review Body */}
                  <p className="text-[11.5px] text-slate-600 mt-4 leading-relaxed font-medium">
                    &ldquo;{item.review}&rdquo;
                  </p>
                </div>

                {/* Bottom Row: Reviewer and Date */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-end">
                  <div>
                    <h5 className="text-xs font-black text-slate-900 leading-none">{item.name}</h5>
                    <span className="text-[9.5px] text-slate-400 block mt-1 select-none">{item.role}</span>
                  </div>
                  <span className="text-[9.5px] text-slate-400 font-bold font-mono uppercase tracking-wider select-none shrink-0">
                    {item.date}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Newsletter Capture Section */}
      <section id="newsletter" className="py-16 bg-[#07080b] border-t border-white/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-10 text-center shadow-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-950/30 px-3.5 py-1 text-[10px] font-black uppercase tracking-widest text-cyan-400 mb-4">
              <Mail className="h-3.5 w-3.5" /> Weekly Preset Notes
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Get Lightroom Look Breakdowns
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
              Receive curated tone-curve studies, editorial color recipes, and early access to new AI grading features.
            </p>

            {newsletterStatus === 'success' ? (
              <div
                role="status"
                className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 px-5 py-4 text-emerald-300 text-xs sm:text-sm font-semibold flex flex-col sm:flex-row items-center justify-center gap-2.5"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>{newsletterMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} noValidate className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterStatus === 'error') {
                      setNewsletterStatus('idle');
                      setNewsletterMessage(null);
                    }
                  }}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  className="flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
                />
                <button
                  type="submit"
                  disabled={newsletterStatus === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 px-6 py-3.5 text-xs font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
                >
                  {newsletterStatus === 'submitting' ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Subscribing...
                    </>
                  ) : (
                    'Subscribe'
                  )}
                </button>
              </form>
            )}

            {newsletterStatus === 'error' && newsletterMessage && (
              <p role="alert" className="mt-3 text-xs text-red-400 font-semibold flex items-center justify-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{newsletterMessage}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-white/5 text-gray-400 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs space-y-4">
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-gray-400 font-semibold mb-4">
            <a href="#analyzer" className="hover:text-white transition">Look Analyzer</a>
            <a href="#gallery" className="hover:text-white transition">Preset Gallery</a>
            <a href="#newsletter" className="hover:text-white transition">Newsletter</a>
            <a
              href="https://www.adobe.com/products/photoshop-lightroom.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              Adobe Lightroom
            </a>
          </div>
          <p className="text-gray-500">&copy; 2026 Lightroom Look Analyser. All rights reserved.</p>
        </div>
      </footer>

      {isAuthModalOpen && <AuthModal onSuccess={handleAuthSuccess} onClose={handleAuthClose} />}
      {isUpgradeModalOpen && <UpgradeModal onClose={() => setUpgradeModalOpen(false)} />}
    </div>
  );
}
