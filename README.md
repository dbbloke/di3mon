# D13mon on Cloudflare Pages & Workers

Static marketing page served from Cloudflare Pages with two Worker-backed endpoints:
- `/api/create-checkout-session` creates a Stripe Checkout session for subscriptions.
- `/api/send-contact-email` relays contact form messages through MailChannels email.

## Project structure
- `index.html` / `styles.css` – static site assets.
- `functions/api/create-checkout-session.js` – Stripe Checkout session creator.
- `functions/api/send-contact-email.js` – MailChannels contact email sender.

## Deployment (Cloudflare Pages)
1. Install the Cloudflare CLI if you want to test locally: `npm create cloudflare@latest` or `npm install -g wrangler`.
2. Connect the repository to a Pages project.
3. Set build command to `-` (no build) and output directory to the repository root.
4. Add the following environment variables in **Pages > Settings > Environment Variables**:
   - `STRIPE_SECRET_KEY` – Stripe secret key capable of creating Checkout sessions.
   - `CONTACT_EMAIL` – Destination email for contact messages.
   - `FROM_EMAIL` – Sender identity for MailChannels (use a domain you control).
5. Deploy. Functions are automatically picked up from `/functions` when using Pages.

## Stripe integration
- Update `PRICE_ID_PLACEHOLDER` in `index.html` with a live or test mode Stripe Price ID.
- The worker creates a subscription-mode Checkout Session and redirects the user to Stripe.
- Success and cancel URLs are derived from the current origin but can be overridden in the request payload.

## MailChannels integration
- Uses MailChannels Transactional (available to Cloudflare Workers) to send plain-text emails.
- Requires `CONTACT_EMAIL` and `FROM_EMAIL` environment variables.

## Local testing
- With Wrangler installed, run `npx wrangler pages dev .` to serve the static site and functions locally.
- In test mode you can pass a dummy Stripe key if you do not intend to hit live APIs; the endpoint will return a 500 if Stripe rejects the request.

## Notes
- This template does not copy proprietary assets from d13mon.com; feel free to customize the content and styling.
- Never commit live API secrets. Use Cloudflare Pages environment variables instead.
