const MAILCHANNELS_API = 'https://api.mailchannels.net/tx/v1/send';

export async function onRequestPost({ request, env }) {
  try {
    const { name, email, message } = await request.json();
    if (!name || !email || !message) {
      return json({ error: 'Missing name, email, or message' }, 400);
    }

    const to = env.CONTACT_EMAIL;
    const from = env.FROM_EMAIL || env.CONTACT_EMAIL;
    if (!to || !from) {
      return json({ error: 'CONTACT_EMAIL and FROM_EMAIL must be configured' }, 500);
    }

    const content = `New contact submission from ${name}\nEmail: ${email}\n\n${message}`;

    const mailRequest = {
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from, name: 'D13mon Contact' },
      subject: 'New contact form submission',
      content: [{ type: 'text/plain', value: content }]
    };

    const response = await fetch(MAILCHANNELS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mailRequest)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('MailChannels error', error);
      return json({ error: 'Failed to send email' }, 502);
    }

    return json({ ok: true });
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
