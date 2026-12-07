import {
  cleanString,
  enforceRateLimit,
  jsonResponse,
  makeId,
  methodNotAllowed,
  readJson,
  type PagesContext
} from './_lib';

type AnalyzePayload = {
  fileName?: unknown;
  fileSize?: unknown;
  fileType?: unknown;
  metrics?: {
    brightness?: unknown;
    contrast?: unknown;
    saturation?: unknown;
    warmth?: unknown;
    highlights?: unknown;
    shadows?: unknown;
    tint?: unknown;
    red?: unknown;
    orange?: unknown;
    yellow?: unknown;
    green?: unknown;
    aqua?: unknown;
    blue?: unknown;
    purple?: unknown;
    magenta?: unknown;
  };
};

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic']);

const readMetric = (value: unknown, fallback: number) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
};

const signed = (value: number, suffix = '') => `${value > 0 ? '+' : ''}${value}${suffix}`;

const pushSetting = (
  settings: Record<string, string>,
  notes: string[],
  key: string,
  value: string,
  note: string
) => {
  settings[key] = value;
  notes.push(note);
};

const buildLookResult = (
  fileName: string,
  fileSize: number,
  fileType: string,
  metrics: NonNullable<AnalyzePayload['metrics']> | undefined
) => {
  const lowerName = fileName.toLowerCase();
  const isLarge = fileSize > 3 * 1024 * 1024;
  const isWebp = fileType === 'image/webp';
  const nameSuggestsWarmth = /(gold|sun|warm|beach|summer|girl)/.test(lowerName);
  const nameSuggestsMoody = /(night|dark|shadow|cinema|film)/.test(lowerName);
  const brightness = readMetric(metrics?.brightness, nameSuggestsMoody ? 0.35 : 0.52);
  const contrast = readMetric(metrics?.contrast, nameSuggestsMoody ? 0.68 : 0.48);
  const saturation = readMetric(metrics?.saturation, isLarge || isWebp ? 0.42 : 0.5);
  const warmth = readMetric(metrics?.warmth, nameSuggestsWarmth ? 0.68 : 0.52);
  const highlights = readMetric(metrics?.highlights, 0.2);
  const shadows = readMetric(metrics?.shadows, nameSuggestsMoody ? 0.42 : 0.24);
  const tint = readMetric(metrics?.tint, 0.52);
  const red = readMetric(metrics?.red, 0);
  const orange = readMetric(metrics?.orange, 0);
  const yellow = readMetric(metrics?.yellow, 0);
  const green = readMetric(metrics?.green, 0);
  const aqua = readMetric(metrics?.aqua, 0);
  const blue = readMetric(metrics?.blue, 0);
  const purple = readMetric(metrics?.purple, 0);
  const magenta = readMetric(metrics?.magenta, 0);
  const warmColorShare = red + orange + yellow;
  const coolColorShare = green + aqua + blue + purple;
  const preset =
    brightness < 0.42 || nameSuggestsMoody
      ? 'Cinematic Low Key'
      : contrast < 0.38 || isLarge || isWebp
        ? 'Soft Film Matte'
        : 'Clean Editorial';
  const result: Record<string, string> = { preset };
  const notes: string[] = [];

  if (brightness < 0.38) {
    pushSetting(
      result,
      notes,
      'exposure',
      signed(0.4),
      'The photo is genuinely dark, so exposure gets a clear lift.'
    );
  } else if (brightness < 0.46) {
    pushSetting(
      result,
      notes,
      'exposure',
      signed(0.2),
      'The frame is a little dim, so exposure only needs a small lift.'
    );
  } else if (brightness > 0.76) {
    pushSetting(
      result,
      notes,
      'exposure',
      signed(-0.25),
      'The image is very bright already, so exposure is pulled down instead of raised.'
    );
  }

  if (highlights > 0.28) {
    pushSetting(
      result,
      notes,
      'highlights',
      signed(-45),
      'Bright areas are close to clipping, so highlights need strong recovery.'
    );
  } else if (highlights > 0.14 || brightness > 0.7) {
    pushSetting(
      result,
      notes,
      'highlights',
      signed(-22),
      'The brightest tones need protection, but not a heavy highlight correction.'
    );
  }

  if (shadows > 0.34) {
    pushSetting(
      result,
      notes,
      'shadows',
      signed(32),
      'Shadow detail is blocked up, so the darker areas need opening.'
    );
  } else if (shadows > 0.22 && brightness < 0.5) {
    pushSetting(
      result,
      notes,
      'shadows',
      signed(18),
      'Some darker areas need help, so shadows get a controlled lift.'
    );
  }

  if (contrast < 0.3) {
    pushSetting(
      result,
      notes,
      'contrast',
      signed(24),
      'The image is flat, so contrast is added for stronger separation.'
    );
  } else if (contrast > 0.72) {
    pushSetting(
      result,
      notes,
      'contrast',
      signed(-12),
      'Contrast is already aggressive, so it is softened for a cleaner edit.'
    );
  }

  if (saturation < 0.3) {
    pushSetting(
      result,
      notes,
      'vibrance',
      signed(22),
      warmColorShare > coolColorShare
        ? 'The warm colors are present but quiet, so vibrance is lifted to bring life back into skin, amber, and sunset tones.'
        : 'The cool colors are present but quiet, so vibrance is lifted to restore blues and greens without making the whole image loud.'
    );
    if (orange > 0.08 || red > 0.08) {
      pushSetting(
        result,
        notes,
        'orange saturation',
        signed(8),
        'Orange and red tones carry the image, so a small orange saturation lift will make the photo feel cleaner and healthier.'
      );
    }
    if (blue > 0.08 || aqua > 0.08) {
      pushSetting(
        result,
        notes,
        'blue saturation',
        signed(10),
        'Blue or aqua areas are muted, so a targeted blue saturation lift adds color without affecting faces or warm highlights.'
      );
    }
  } else if (saturation > 0.68) {
    pushSetting(
      result,
      notes,
      'vibrance',
      signed(-8),
      'Color is already strong, so vibrance is reduced to avoid an overcooked look.'
    );
  }

  if (green > 0.16 && green > orange + 0.05) {
    pushSetting(
      result,
      notes,
      'green saturation',
      signed(-12),
      'Greens dominate the palette, so reducing green saturation keeps foliage or background color from overpowering the subject.'
    );
    pushSetting(
      result,
      notes,
      'green hue',
      signed(-8),
      'Shift greens slightly toward a deeper olive tone for a cleaner editorial look.'
    );
  }

  if (yellow > 0.14 && brightness > 0.58) {
    pushSetting(
      result,
      notes,
      'yellow luminance',
      signed(-10),
      'Bright yellows are pulling attention, so lowering yellow luminance helps the color sit inside the image.'
    );
  }

  if (blue > 0.16 && brightness < 0.48) {
    pushSetting(
      result,
      notes,
      'blue luminance',
      signed(12),
      'Blue areas are dark, so lifting blue luminance helps skies, denim, or cool shadows separate more cleanly.'
    );
  } else if (blue > 0.2 && brightness > 0.62) {
    pushSetting(
      result,
      notes,
      'blue luminance',
      signed(-8),
      'Blue areas are already bright, so reducing blue luminance adds depth without darkening the whole photo.'
    );
  }

  if (warmColorShare > 0.28 && warmth > 0.58) {
    pushSetting(
      result,
      notes,
      'color grading shadows',
      '+4 blue',
      'The image is warm overall, so a small blue shadow grade adds separation and keeps the edit from turning orange.'
    );
  } else if (coolColorShare > 0.28 && warmth < 0.46) {
    pushSetting(
      result,
      notes,
      'color grading highlights',
      '+5 gold',
      'The image leans cool, so a soft golden highlight grade adds polish without changing the whole white balance.'
    );
  }

  if (magenta + purple > 0.16 && tint > 0.54) {
    pushSetting(
      result,
      notes,
      'magenta saturation',
      signed(-10),
      'Magenta and purple are already noticeable, so pulling them back keeps skin and highlights cleaner.'
    );
  }

  const warmthDelta = 0.50 - warmth;
  if (Math.abs(warmthDelta) > 0.02) {
    const tempVal = Math.round(warmthDelta * (warmthDelta > 0 ? 100 : 80));
    if (tempVal !== 0) {
      pushSetting(
        result,
        notes,
        'temperature',
        `${signed(tempVal)} ${tempVal > 0 ? 'warm' : 'cool'}`,
        tempVal > 0
          ? `The photo reads cool (${Math.round(warmth * 100)}% warmth ratio), so temperature is warmed up.`
          : `The photo is already warm (${Math.round(warmth * 100)}%), so temperature is cooled slightly.`
      );
    }
  }

  const tintDelta = 0.50 - tint;
  if (Math.abs(tintDelta) > 0.02) {
    const tintVal = Math.round(tintDelta * 80);
    if (tintVal !== 0) {
      pushSetting(
        result,
        notes,
        'tint',
        `${signed(tintVal)} ${tintVal > 0 ? 'magenta' : 'green'}`,
        tintVal > 0
          ? `The color balance leans green (${Math.round(tint * 100)}% tint ratio), so tint moves toward magenta.`
          : `The color balance leans magenta (${Math.round(tint * 100)}%), so tint moves back toward green.`
      );
    }
  }

  if (notes.length === 0) {
    notes.push('This image is already well balanced, so no exposure, color, or white-balance correction is necessary.');
    result.finish = 'No major correction needed';
  }

  return {
    result,
    breakdown: notes.join(' '),
    measurements: {
      brightness,
      contrast,
      saturation,
      warmth,
      highlights,
      shadows,
      tint,
      red,
      orange,
      yellow,
      green,
      aqua,
      blue,
      purple,
      magenta
    }
  };
};

export const onRequest = async ({ request, env }: PagesContext): Promise<Response> => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST']);
  }

  const rateLimitResponse = await enforceRateLimit(request, env, 'analyze', 20, 60);
  if (rateLimitResponse) return rateLimitResponse;

  const payload = await readJson<AnalyzePayload>(request);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Send the image details as JSON.' }, { status: 400 });
  }

  const fileName = cleanString(payload.fileName, 180);
  const fileType = cleanString(payload.fileType, 80).toLowerCase();
  const fileSize = typeof payload.fileSize === 'number' ? payload.fileSize : 0;

  if (!fileName) {
    return jsonResponse({ ok: false, error: 'Missing image filename.' }, { status: 400 });
  }

  if (!allowedImageTypes.has(fileType)) {
    return jsonResponse({ ok: false, error: 'Upload a JPG, PNG, WEBP, GIF, or HEIC image.' }, { status: 400 });
  }

  if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > 15 * 1024 * 1024) {
    return jsonResponse({ ok: false, error: 'Image must be smaller than 15MB.' }, { status: 400 });
  }

  const createdAt = new Date().toISOString();
  const { result, breakdown, measurements } = buildLookResult(
    fileName,
    fileSize,
    fileType,
    payload.metrics
  );
  const analysis = {
    fileName,
    fileSize,
    fileType,
    result,
    breakdown,
    measurements,
    createdAt,
    userAgent: request.headers.get('user-agent') ?? null
  };

  const key = makeId('analysis');
  await env.newsletter_subscriptions.put(key, JSON.stringify(analysis), {
    metadata: {
      fileName,
      fileType,
      createdAt,
      preset: result.preset
    }
  });

  return jsonResponse({
    ok: true,
    id: key,
    result,
    breakdown,
    measurements
  });
};
