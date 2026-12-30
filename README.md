# SmartHome Pro

Smart home dashboard (Next.js 16 + React 19 + TypeScript + Tailwind 4) with a Node gateway for REST, WebSocket, and MQTT, plus a GSAP-animated landing page and a sample store wired to Stripe test mode.

## Run locally

Needs Node 22.19 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and choose **Sign in → Explore the demo home**. No accounts or keys are needed: the gateway starts its own MQTT broker and simulated devices, and deployed builds with no environment variables simulate a home directly in the browser.

Checks:

```bash
npm run typecheck
npm test
npm run build
```

## Install as an app (PWA)

The deployed site (HTTPS) installs like an app:

- **Android, Windows, Mac, Linux (Chrome or Edge):** press **Install app** on the landing page or Profile.
- **iPhone and iPad:** open in Safari, tap **Share**, then **Add to Home Screen**.

The service worker caches static same-origin pages and assets for offline viewing and never caches `/api/` or payment/checkout responses.

## Sample store & Stripe (Test mode only)

Products in `lib/products.ts` are **sample catalog data** with placeholder prices. `app/api/stripe/checkout/route.ts` looks up prices on the server by product ID, validates positive integer quantities, and rejects live `sk_live_` Stripe keys so checkout only runs in test mode (`sk_test_...`).

## Environment variables

All variables are optional for browser demo mode. See `.env.example` for the full list covering Firebase, the Node gateway, MQTT, and Stripe test mode.

## Limits

- Demo mode has no security and stores data in the browser. Never connect it to real devices.
- The built-in assistant matches a fixed set of phrases locally; it is not a large language model and does not learn preferences.
- Offline mode shows the last known state. Lock, alarm, and scene commands are never queued offline.
- `/privacy` and `/terms` are drafts pending owner review.
- This is not a certified alarm system and does not contact emergency services.

## Set up a home

1. Sign in as the owner and choose **Set up my home** on the dashboard (`/setup`). Name the home, pick rooms, and start empty.
2. In **Rooms**, add each device. Rooms can be renamed, and removed once empty.
3. With real hardware, give the installer the **Connect** details shown for each device. It shows "Waiting for device" until it first reports.

Without a gateway this is a simulation saved in that browser. One gateway serves one home.

