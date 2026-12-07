import {
  cleanString,
  enforceRateLimit,
  jsonResponse,
  methodNotAllowed,
  readJson,
  type PagesContext
} from './_lib';

type CheckoutPayload = {
  plan?: unknown;
};

const validPlans = new Set(['starter']);

const getPaymentLink = (value?: string) => {
  const link = value?.trim();
  if (!link) return null;

  try {
    const url = new URL(link);
    if (url.protocol !== 'https:' || !url.hostname.endsWith('stripe.com')) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
};

export const onRequest = async ({ request, env }: PagesContext): Promise<Response> => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST']);
  }

  const rateLimitResponse = await enforceRateLimit(request, env, 'checkout', 10, 60);
  if (rateLimitResponse) return rateLimitResponse;

  const payload = await readJson<CheckoutPayload>(request);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Send the checkout request as JSON.' }, { status: 400 });
  }

  const plan = cleanString(payload.plan, 40).toLowerCase();
  if (!validPlans.has(plan)) {
    return jsonResponse({ ok: false, error: 'Choose a valid plan.' }, { status: 400 });
  }

  const paymentLink = getPaymentLink(env.STRIPE_PAYMENT_LINK_URL);
  if (!paymentLink) {
    return jsonResponse(
      {
        ok: false,
        error: 'Stripe payment is not configured yet. Add STRIPE_PAYMENT_LINK_URL in Cloudflare Pages.'
      },
      { status: 503 }
    );
  }

  return jsonResponse({
    ok: true,
    provider: 'stripe',
    checkoutUrl: paymentLink
  });
};
