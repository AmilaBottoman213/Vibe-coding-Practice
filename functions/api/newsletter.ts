import {
  cleanString,
  emailPattern,
  enforceRateLimit,
  jsonResponse,
  methodNotAllowed,
  readJson,
  type PagesContext
} from './_lib';

type NewsletterPayload = {
  email?: unknown;
};

export const onRequest = async ({ request, env }: PagesContext): Promise<Response> => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST']);
  }

  const rateLimitResponse = await enforceRateLimit(request, env, 'newsletter', 10, 60);
  if (rateLimitResponse) return rateLimitResponse;

  const payload = await readJson<NewsletterPayload>(request);
  if (!payload) {
    return jsonResponse(
      { ok: false, error: 'Send the subscription as JSON.' },
      { status: 400 }
    );
  }

  const email = cleanString(payload.email, 254).toLowerCase();

  if (!email || !emailPattern.test(email)) {
    return jsonResponse(
      { ok: false, error: 'Enter a valid email address.' },
      { status: 400 }
    );
  }

  const subscribedAt = new Date().toISOString();
  const subscription = {
    email,
    subscribedAt,
    source: 'lightroom-look-analyzer',
    referrer: request.headers.get('referer') ?? null,
    userAgent: request.headers.get('user-agent') ?? null
  };

  await env.newsletter_subscriptions.put(
    `email:${email}`,
    JSON.stringify(subscription),
    {
      metadata: {
        email,
        subscribedAt,
        source: subscription.source
      }
    }
  );

  return jsonResponse({
    ok: true,
    message: 'Subscribed successfully.'
  });
};
