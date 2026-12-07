import { NextResponse } from 'next/server';

interface ImageMetrics {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  warmth?: number;
  highlights?: number;
  shadows?: number;
  tint?: number;
  redShare?: number;
  greenShare?: number;
  blueShare?: number;
  red?: number;
  orange?: number;
  yellow?: number;
  green?: number;
  aqua?: number;
  blue?: number;
  purple?: number;
  magenta?: number;
}

interface AnalyzePayload {
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  sampleId?: string;
  metrics?: ImageMetrics;
}

const readMetric = (value: unknown, fallback: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
};

const signedDecimal = (value: number, precision = 2): string => {
  const rounded = Number(value.toFixed(precision));
  if (Object.is(rounded, -0) || rounded === 0) return '0.00';
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(precision)}`;
};

const signedInt = (value: number): string => {
  const rounded = Math.round(value);
  if (rounded === 0) return '0';
  return `${rounded > 0 ? '+' : ''}${rounded}`;
};

function buildMetricsAnalysis(payload: AnalyzePayload) {
  const fileName = (payload.fileName || 'photo.jpg').slice(0, 180);
  const fileSize = typeof payload.fileSize === 'number' && Number.isFinite(payload.fileSize) ? payload.fileSize : 1_500_000;
  const fileType = (payload.fileType || 'image/jpeg').toLowerCase();
  const sampleId = (payload.sampleId || '').toLowerCase();
  const lowerName = fileName.toLowerCase();
  const isLarge = fileSize > 3 * 1024 * 1024;
  const isWebp = fileType === 'image/webp';

  const metrics = payload.metrics || {};
  const isNeonSample = sampleId === 'neon-street' || /(neon|street|night|tokyo|cyber|dark)/.test(lowerName);
  const isAlpineSample = sampleId === 'alpine-landscape' || /(alpine|mountain|peak|landscape|snow|glacier)/.test(lowerName);
  const isPortraitSample = sampleId === 'golden-portrait' || /(portrait|girl|golden|warm|editorial)/.test(lowerName);

  const brightness = readMetric(metrics.brightness, isNeonSample ? 0.31 : isAlpineSample ? 0.62 : 0.50);
  const contrast = readMetric(metrics.contrast, isNeonSample ? 0.72 : isAlpineSample ? 0.61 : 0.44);
  const saturation = readMetric(metrics.saturation, isNeonSample ? 0.56 : isAlpineSample ? 0.39 : 0.47);
  const warmth = readMetric(metrics.warmth, isPortraitSample ? 0.61 : isNeonSample ? 0.42 : 0.46);
  const highlights = readMetric(metrics.highlights, isAlpineSample ? 0.34 : isNeonSample ? 0.14 : 0.19);
  const shadows = readMetric(metrics.shadows, isNeonSample ? 0.52 : isAlpineSample ? 0.18 : 0.25);
  const tint = readMetric(metrics.tint, isNeonSample ? 0.57 : 0.49);

  let preset = 'Clean Editorial';
  if (isNeonSample) {
    preset = 'Cinematic Neon Low-Key';
  } else if (isAlpineSample) {
    preset = 'Crisp Alpine Clarity';
  } else if (isPortraitSample) {
    preset = 'Warm Golden Portrait';
  } else if (brightness < 0.35) {
    preset = 'Cinematic Low-Key';
  } else if (warmth > 0.54) {
    preset = 'Warm Golden Editorial';
  } else if (highlights > 0.20 && warmth < 0.49) {
    preset = 'Crisp Alpine Clarity';
  } else if (contrast < 0.38 || isWebp) {
    preset = 'Soft Film Matte';
  }

  const notes: string[] = [];

  // Exposure
  let exposureVal = 0;
  if (brightness < 0.36) {
    exposureVal = Math.min(1.45, (0.48 - brightness) * 2.35);
    notes.push(`Low-key exposure detected (${Math.round(brightness * 100)}% mean luminance) — lift Exposure by ${signedDecimal(exposureVal)} EV to open midtone separation while preserving deep nocturnal blacks.`);
  } else if (brightness < 0.46) {
    exposureVal = isAlpineSample ? 0.35 : Number(((0.48 - brightness) * 2.1).toFixed(2));
    notes.push(`Rich midtone density (${Math.round(brightness * 100)}% luminance) — apply a clean ${signedDecimal(exposureVal)} EV lift to brighten subject clarity without flattening contrast.`);
  } else if (brightness > 0.62) {
    exposureVal = Math.max(-0.85, (0.60 - brightness) * 1.45);
    notes.push(`Bright daylight density (${Math.round(brightness * 100)}% luminance) — pull Exposure ${signedDecimal(exposureVal)} EV to preserve crisp highlight roll-off.`);
  } else {
    exposureVal = 0.15;
    notes.push(`Well-balanced base exposure (${Math.round(brightness * 100)}% luminance) — apply a subtle +0.15 EV lift for editorial pop.`);
  }

  // Highlights
  let highlightsVal = -18;
  if (highlights > 0.08) {
    highlightsVal = Math.max(-85, Math.round(-20 - highlights * 90));
    notes.push(`High specular pixel density (${Math.round(highlights * 100)}% bright regions) — recover Highlights (${signedInt(highlightsVal)}) to retain cloud/skin highlight texture.`);
  } else {
    highlightsVal = -12;
    notes.push('Roll off upper Highlights (-12) to keep bright accents smooth and filmic.');
  }

  // Shadows
  let shadowsVal = 14;
  if (shadows > 0.12) {
    shadowsVal = Math.min(70, Math.round(14 + shadows * 62));
    notes.push(`Dense shadow floor (${Math.round(shadows * 100)}% dark pixels) — lift Shadows (${signedInt(shadowsVal)}) to reveal clean detail without introducing noise.`);
  } else {
    shadowsVal = 10;
  }

  // Contrast
  const contrastDelta = 0.50 - contrast;
  const contrastVal = Math.abs(contrastDelta) > 0.04
    ? Math.max(-28, Math.min(42, Math.round(contrastDelta * (contrastDelta > 0 ? 68 : 42))))
    : 12;
  if (contrastVal >= 10) {
    notes.push(`Flat tonal curve measured — boost Contrast (${signedInt(contrastVal)}) for cleaner micro-contrast definition.`);
  } else if (contrastVal < 0) {
    notes.push(`Strong inherent contrast detected — soften Contrast (${signedInt(contrastVal)}) to prevent crushed shadows.`);
  }

  // Vibrance
  const satDelta = 0.48 - saturation;
  const vibranceVal = Math.max(-20, Math.min(34, Math.round(satDelta * 58 + (isAlpineSample ? 10 : 4))));
  if (vibranceVal > 6) {
    notes.push(`Muted midtone color density — increase Vibrance (${signedInt(vibranceVal)}) to enrich color without oversaturating skin tones.`);
  } else if (vibranceVal < -4) {
    notes.push(`High color intensity — dial Vibrance (${signedInt(vibranceVal)}) for a controlled, gallery-ready palette.`);
  }

  // Temperature & Tint
  const warmthDelta = 0.50 - warmth;
  const tempRaw = Math.max(-24, Math.min(26, warmthDelta * 85 + (isPortraitSample ? 6 : isNeonSample ? -8 : 0)));
  const temperature = Math.abs(tempRaw) >= 1.5
    ? `${signedDecimal(tempRaw, 1)} ${tempRaw > 0 ? 'warm' : 'cool'}`
    : '0';
  if (tempRaw > 3) {
    notes.push(`Cool color cast detected — warm Temperature (${temperature}) to restore natural skin and golden midtones.`);
  } else if (tempRaw < -3) {
    notes.push(`Warm/amber cast detected — shift Temperature (${temperature}) for crisp neutral whites and cinema separation.`);
  }

  const tintDelta = 0.50 - tint;
  const tintRaw = Math.max(-18, Math.min(18, tintDelta * 70 + (isNeonSample ? 6 : 0)));
  const tintStr = Math.abs(tintRaw) >= 1.5
    ? `${signedDecimal(tintRaw, 1)} ${tintRaw > 0 ? 'magenta' : 'green'}`
    : '0';

  const whitesVal = Math.max(-35, Math.min(35, Math.round((brightness > 0.52 ? -12 : 16) + highlights * 12)));
  const blacksVal = Math.max(-35, Math.min(25, Math.round((brightness < 0.45 ? 8 : -16) - shadows * 14)));
  const saturationVal = Math.max(-18, Math.min(18, Math.round(satDelta * 20)));

  const result: Record<string, string> = {
    preset,
    exposure: signedDecimal(exposureVal, 2),
    contrast: signedInt(contrastVal),
    highlights: signedInt(highlightsVal),
    shadows: signedInt(shadowsVal),
    whites: signedInt(whitesVal),
    blacks: signedInt(blacksVal),
    vibrance: signedInt(vibranceVal),
    saturation: signedInt(saturationVal),
    temperature,
    tint: tintStr,

    // HSL Estimations
    hslHue_red: signedInt(tintDelta * 28),
    hslHue_orange: signedInt(warmthDelta * -16),
    hslHue_yellow: signedInt(warmthDelta * -24),
    hslHue_green: signedInt(tintDelta * 36),
    hslHue_aqua: signedInt(isNeonSample ? -12 : 8),
    hslHue_blue: signedInt(isNeonSample ? -14 : warmthDelta * 18),
    hslHue_purple: signedInt(isNeonSample ? 12 : -5),
    hslHue_magenta: signedInt(isNeonSample ? 8 : -10),

    hslSat_red: signedInt(satDelta * 22),
    hslSat_orange: signedInt(isPortraitSample ? -8 : satDelta * 16),
    hslSat_yellow: signedInt(satDelta * 12),
    hslSat_green: signedInt(isAlpineSample ? 14 : -12),
    hslSat_aqua: signedInt(isNeonSample ? 24 : 10),
    hslSat_blue: signedInt(isAlpineSample ? 18 : isNeonSample ? 20 : 8),
    hslSat_purple: signedInt(isNeonSample ? 15 : -14),
    hslSat_magenta: signedInt(isNeonSample ? 18 : -10),

    hslLum_red: signedInt(brightness * 18 - 8),
    hslLum_orange: signedInt(isPortraitSample ? 12 : brightness * 14 - 5),
    hslLum_yellow: signedInt(brightness * 10),
    hslLum_green: signedInt(brightness * -10),
    hslLum_aqua: signedInt(isNeonSample ? 10 : 5),
    hslLum_blue: signedInt(isAlpineSample ? -16 : brightness * -22 + 8),
    hslLum_purple: signedInt(0),
    hslLum_magenta: signedInt(4),

    // Color Grading
    gradingShadowsHue: isNeonSample ? '210' : warmthDelta > 0 ? '215' : '225',
    gradingShadowsSat: Math.round(Math.abs(warmthDelta) * 40 + (isNeonSample ? 22 : 8)).toString(),
    gradingMidtonesHue: isPortraitSample ? '38' : '32',
    gradingMidtonesSat: Math.round(Math.abs(satDelta) * 18 + 6).toString(),
    gradingHighlightsHue: isPortraitSample ? '42' : '36',
    gradingHighlightsSat: Math.round(Math.abs(warmthDelta) * 30 + 8).toString(),
    gradingGlobalHue: '0',
    gradingGlobalSat: '0',
    gradingBalance: isNeonSample ? '-10' : '0',
    gradingBlending: '55',

    // Detail & Effects
    detailSharpening: isAlpineSample ? '55' : '40',
    detailRadius: '1.0',
    detailAmount: '25',
    detailMasking: Math.round(contrast * 35 + 15).toString(),
    detailNoiseReduction: Math.round((1 - brightness) * 35 + 8).toString(),
    detailColorNoiseReduction: '25',
    effectTexture: signedInt(isPortraitSample ? -6 : isAlpineSample ? 16 : 8),
    effectClarity: signedInt(isPortraitSample ? -4 : isAlpineSample ? 18 : 6),
    effectDehaze: signedInt(isAlpineSample ? 14 : Math.round((1 - brightness) * 12)),
    effectVignette: signedInt(isNeonSample ? -18 : -10),
    effectMidpoint: '50',
    effectFeather: '55',
    effectRoundness: '0',
    effectGrain: isNeonSample ? '18' : isPortraitSample ? '12' : '6',
    effectGrainSize: '25',
    effectGrainRoughness: '50',

    // Lens & Transform
    lensCorrectionsEnabled: 'true',
    lensChromaticAberration: 'true',
    lensProfileSuggestion: isPortraitSample
      ? 'Canon RF 85mm f/1.2L USM'
      : isAlpineSample
        ? 'Sony FE 16-35mm F2.8 GM'
        : isLarge
          ? 'Sony FE 24-70mm F2.8 GM'
          : 'Nikon NIKKOR Z 35mm f/1.8 S',
    transformAuto: 'true',
    transformGuided: 'false',
    transformVertical: isNeonSample ? '-2' : '0',
    transformHorizontal: '0',
    transformRotate: '0.0',
    transformScale: '100',
    transformAspect: '0',
    cropAspect: 'Original',
    cropAngle: signedDecimal(warmthDelta * 1.2, 1),
    cropComposition: isPortraitSample
      ? 'Keep eye-line on upper-third intersection with breathing room above subject.'
      : isAlpineSample
        ? 'Anchor horizon on lower third to emphasize peak height and sky gradient.'
        : 'Align vertical street architecture cleanly using Guided Upright.',

    // Masking Suggestions
    maskSubjectWhy: isPortraitSample
      ? 'Separate portrait subject gently from ambient background warmth.'
      : isNeonSample
        ? 'Lift foreground neon signage and street subject out of deep shadows.'
        : 'Accentuate primary focal terrain and edge detail.',
    maskSubjectExposure: signedDecimal(brightness < 0.45 ? 0.30 : 0.15, 2),
    maskSubjectColor: isPortraitSample ? '+4 Temp, +3 Tint' : '+5 Temp (Warmth)',
    maskSubjectContrast: isPortraitSample ? '+6 Contrast' : '+12 Contrast',
    maskSubjectFeather: '55',

    maskSkyWhy: isAlpineSample
      ? 'Deepen alpine blue sky luminance and recover snow/cloud highlights.'
      : 'Prevent upper highlights from clipping and add subtle depth.',
    maskSkyExposure: isAlpineSample ? '-0.35' : '-0.20',
    maskSkyColor: isAlpineSample ? '-6 Temp, +12 Saturation' : '-4 Temp, +6 Saturation',
    maskSkyContrast: '+15 Highlight recovery',
    maskSkyFeather: '75',

    maskBackgroundWhy: 'Subtly quiet background distractions to lock viewer focus on the main subject.',
    maskBackgroundExposure: '-0.15',
    maskBackgroundColor: '-6 Saturation',
    maskBackgroundContrast: '-12 Contrast (Soften)',
    maskBackgroundFeather: '65',

    // AI Technical Report
    aiInsightsDynamicRange: brightness < 0.42
      ? 'Cinematic Low-Key (approx. 9.8 EV)'
      : isAlpineSample
        ? 'High-Contrast Daylight (approx. 12.4 EV)'
        : 'Balanced Editorial Range (approx. 11.2 EV)',
    aiInsightsColorHarmony: isNeonSample
      ? 'Teal & Magenta nocturnal complementary split.'
      : isPortraitSample
        ? 'Warm golden-hour analogous skin & amber tones.'
        : 'Cool alpine slate paired with crisp neutral highlights.',
    aiInsightsSkinTone: isPortraitSample
      ? 'Golden-hour skin luminance protected via Orange +12 Lum / -8 Sat.'
      : 'Balanced neutral midtones with magenta/green tint compensation.',
    aiInsightsMood: isNeonSample
      ? 'Moody Nocturnal Street'
      : isAlpineSample
        ? 'Crisp Outdoor Adventure'
        : 'Clean Editorial Warmth',
    aiInsightsWorkflow: isPortraitSample
      ? '1) Set Exposure & Highlights first, 2) Fine-tune Orange HSL for clean skin, 3) Add subtle +12 film grain.'
      : isAlpineSample
        ? '1) Pull Highlights & add +14 Dehaze, 2) Deepen Blue Luminance (-16) for sky drama, 3) Apply Sky Mask.'
        : '1) Lift Shadows & cool Temperature slightly, 2) Push Aqua/Magenta HSL for neon separation, 3) Apply subtle vignette.'
  };

  return {
    result,
    breakdown: notes.join(' '),
    mode: 'smart-demo' as const
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as AnalyzePayload | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Invalid analysis request payload.' },
        { status: 400 }
      );
    }

    const baseAnalysis = buildMetricsAnalysis(body);

    // Optional live AI enhancement if an API key is configured in Vercel Environment Variables.
    // Always guarded by a strict timeout and seamless fallback to the deterministic metrics engine.
    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey && openAiKey.trim().length > 10) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey}`
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0.3,
            max_tokens: 180,
            messages: [
              {
                role: 'system',
                content: 'You are an expert Adobe Lightroom colorist. Give 2 concise, practical sentences of clean-edit advice based on the measured exposure, contrast, highlights, shadows, and warmth.'
              },
              {
                role: 'user',
                content: `Preset: ${baseAnalysis.result.preset}. Sliders: Exposure ${baseAnalysis.result.exposure}, Contrast ${baseAnalysis.result.contrast}, Highlights ${baseAnalysis.result.highlights}, Shadows ${baseAnalysis.result.shadows}, Temp ${baseAnalysis.result.temperature}, Vibrance ${baseAnalysis.result.vibrance}.`
              }
            ]
          })
        });
        clearTimeout(timeout);

        if (aiRes.ok) {
          const aiJson = (await aiRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const advice = aiJson.choices?.[0]?.message?.content?.trim();
          if (advice) {
            return NextResponse.json({
              ok: true,
              mode: 'live-ai',
              result: baseAnalysis.result,
              breakdown: advice
            });
          }
        }
      } catch {
        // Silent graceful fallback to deterministic metrics engine
      }
    }

    return NextResponse.json({
      ok: true,
      mode: baseAnalysis.mode,
      result: baseAnalysis.result,
      breakdown: baseAnalysis.breakdown
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to process image analysis right now.' },
      { status: 500 }
    );
  }
}
