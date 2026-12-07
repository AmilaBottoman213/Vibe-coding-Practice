export type KVNamespaceLike = {
  get: (key: string) => Promise<string | null>;
  put: (
    key: string,
    value: string,
    options?: {
      expirationTtl?: number;
      metadata?: Record<string, unknown>;
    }
  ) => Promise<void>;
};

export type AppEnv = {
  newsletter_subscriptions: KVNamespaceLike;
  STRIPE_PAYMENT_LINK_URL?: string;
};

export type PagesContext = {
  request: Request;
  env: AppEnv;
};

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const jsonResponse = (body: Record<string, unknown>, init?: ResponseInit) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...init?.headers
    }
  });

export const methodNotAllowed = (allowed: string[]) =>
  jsonResponse(
    { ok: false, error: `Method not allowed. Use ${allowed.join(', ')}.` },
    {
      status: 405,
      headers: {
        allow: allowed.join(', ')
      }
    }
  );

export const readJson = async <T>(request: Request): Promise<T | null> => {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return null;
  }

  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
};

export const cleanString = (value: unknown, maxLength: number) => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
};

export const getClientKey = (request: Request) => {
  const forwardedFor = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for');
  return forwardedFor?.split(',')[0]?.trim() || 'anonymous';
};

export const enforceRateLimit = async (
  request: Request,
  env: AppEnv,
  namespace: string,
  limit: number,
  windowSeconds: number
) => {
  const key = `rate:${namespace}:${getClientKey(request)}`;
  const current = Number(await env.newsletter_subscriptions.get(key)) || 0;

  if (current >= limit) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please try again shortly.' },
      { status: 429 }
    );
  }

  await env.newsletter_subscriptions.put(key, String(current + 1), {
    expirationTtl: windowSeconds
  });

  return null;
};

export const makeId = (prefix: string) => {
  const randomPart = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}:${Date.now()}:${randomPart}`;
};
