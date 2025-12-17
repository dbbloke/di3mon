export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const { priceId, successUrl, cancelUrl } = body || {};

    if (!priceId) {
      return json({ error: 'Missing priceId' }, 400);
    }

    const stripeKey = env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return json({ error: 'STRIPE_SECRET_KEY is not configured' }, 500);
    }

    const params = new URLSearchParams();
    params.append('mode', 'subscription');
    params.append('line_items[0][price]', priceId);
    params.append('line_items[0][quantity]', '1');
    params.append('success_url', successUrl || `${request.url}`);
    params.append('cancel_url', cancelUrl || `${request.url}`);

    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('Stripe error', error);
      return json({ error: 'Stripe request failed' }, 500);
    }

    const session = await response.json();
    return json({ url: session.url });
  } catch (error) {
    console.error(error);
    return json({ error: 'Invalid request' }, 400);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
