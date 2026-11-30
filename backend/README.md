# Contact email on Render

The contact API sends through Resend's HTTPS API, using Node's built-in fetch. It does not use SMTP or expose a mail API key to the frontend. Render free web services block outbound SMTP ports 25, 465, and 587: https://render.com/articles/can-i-send-email-over-smtp-from-render

## One-time email setup

1. Create a Resend account, add `yosephkiros.com` as a sending domain, and add the DNS records shown by Resend in Porkbun. Copy the exact host/type/value combinations. Preserve the website's ALIAS/CNAME and existing email forwarding MX records. You only need sending enabled; do not enable receiving or replace existing root MX records. Verify the sending domain in Resend: https://resend.com/docs/dashboard/domains/introduction
2. Create a Resend API key with permission to send from this domain. Store it only in backend environment variables; never use a `VITE_` variable for secrets.
3. In the existing Render backend service (`portfolio-l3yc`), set:

   | Variable | Value |
   | --- | --- |
   | `RESEND_API_KEY` | Your Resend API key |
   | `CONTACT_FROM_EMAIL` | `Yoseph Portfolio <contact@yosephkiros.com>` |
   | `CONTACT_TO_EMAIL` | `yosephkiros@outlook.com` |

   `EMAIL_USER` and `EMAIL_PASS` are no longer used. Sender addresses must belong to a verified Resend domain.
4. Backend Render settings: Root Directory `backend`; Build Command `npm ci`; Start Command `npm start`; Node.js 22 or newer. The server binds `0.0.0.0` and Render's `PORT`. Use `/` as Render's liveness health path so incomplete email setup does not make the deployment fail. `/health` returns 200 when the required environment variables are present, or 503 when missing. This check does not verify the key or DNS with Resend.
5. Frontend Render settings: Root Directory `frontend`; Build Command `npm ci && npm run build`; Publish Directory `dist`. Set `VITE_CONTACT_ENDPOINT=https://portfolio-l3yc.onrender.com/send` (already the default). Rebuild the frontend after changing any `VITE_` variable.
6. Deploy both services. Visit the backend's `/health`, then send a message from the live contact form and confirm arrival in Outlook and in Resend's email log. A 200 response confirms provider acceptance, not final inbox delivery. Check Resend for later bounces or rejections.

Free Render services can take about a minute to wake up. The frontend waits up to two minutes and shows a startup message after ten seconds. It preserves the draft on errors and reuses an idempotency key when retrying identical content, to avoid duplicate emails after an uncertain response. Do not change the message before retrying if you want it deduplicated. Resend idempotency lasts 24 hours.

Only configured frontend origins may make browser requests. Override `CONTACT_ALLOWED_ORIGINS` with a comma-separated list if the frontend URL changes. Public requests are limited to five attempts per IP per 15 minutes in memory (resets on restart; not a distributed quota).

## Local development and tests

Copy `.env.example` to `.env`, fill in backend credentials, and run `npm start` in `backend`. For the frontend, set `VITE_CONTACT_ENDPOINT=http://localhost:5000/send` in `frontend/.env.local`, then restart Vite. The default endpoint continues to use the hosted backend.

Run `npm test` in `backend`. Tests mock Resend and send no actual emails. They cover validation, CORS preflight, provider acceptance/rejection, missing configuration, rate limits, and retry keys.
