import { jsonResponse, methodNotAllowed, type PagesContext } from './_lib';

export const onRequest = async ({ request, env }: PagesContext): Promise<Response> => {
  if (request.method !== 'GET') {
    return methodNotAllowed(['GET']);
  }

  return jsonResponse({
    ok: true,
    service: 'lightroom-look-analyzer-api',
    storage: 'cloudflare-kv',
    payments: env.STRIPE_PAYMENT_LINK_URL ? 'stripe-payment-link-ready' : 'stripe-payment-link-missing',
    routes: ['/api/newsletter', '/api/contact', '/api/analyze', '/api/checkout'],
    checkedAt: new Date().toISOString()
  });
};
