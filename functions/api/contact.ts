import {
  cleanString,
  emailPattern,
  enforceRateLimit,
  jsonResponse,
  makeId,
  methodNotAllowed,
  readJson,
  type PagesContext
} from './_lib';

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
};

export const onRequest = async ({ request, env }: PagesContext): Promise<Response> => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST']);
  }

  const rateLimitResponse = await enforceRateLimit(request, env, 'contact', 5, 60);
  if (rateLimitResponse) return rateLimitResponse;

  const payload = await readJson<ContactPayload>(request);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Send the contact request as JSON.' }, { status: 400 });
  }

  const name = cleanString(payload.name, 80);
  const email = cleanString(payload.email, 254).toLowerCase();
  const message = cleanString(payload.message, 2000);

  if (name.length < 2) {
    return jsonResponse({ ok: false, error: 'Enter your name.' }, { status: 400 });
  }

  if (!emailPattern.test(email)) {
    return jsonResponse({ ok: false, error: 'Enter a valid email address.' }, { status: 400 });
  }

  if (message.length < 10) {
    return jsonResponse({ ok: false, error: 'Tell me a little more about the project.' }, { status: 400 });
  }

  const createdAt = new Date().toISOString();
  const contactRequest = {
    name,
    email,
    message,
    createdAt,
    referrer: request.headers.get('referer') ?? null,
    userAgent: request.headers.get('user-agent') ?? null
  };

  const key = makeId('contact');
  await env.newsletter_subscriptions.put(key, JSON.stringify(contactRequest), {
    metadata: {
      email,
      name,
      createdAt,
      source: 'contact-form'
    }
  });

  return jsonResponse({
    ok: true,
    message: 'Message received. I will get back to you soon.',
    id: key
  });
};
