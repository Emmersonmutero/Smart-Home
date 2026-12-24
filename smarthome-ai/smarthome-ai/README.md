# SmartHome AI

Smart home dashboard (Next.js + TypeScript) with a Node gateway for REST, WebSocket and MQTT.

## Run locally

Needs Node 22.19 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and choose **Sign in → Explore the demo home**. No accounts or keys needed: the gateway starts its own MQTT broker and simulated devices.

`npm test`, `npm run typecheck` and `npm run build` check the project.

## Install as an app

The deployed site (HTTPS) installs like an app, with its own icon and window:

- **Android, Windows, Mac, Linux (Chrome or Edge):** press **Install app** on the home page or Profile.
- **iPhone and iPad:** open the site in Safari, tap Share, then **Add to Home Screen**.

The first install needs a browser; after that it opens from its icon. To test locally use `npm run build && npm start`.

## How it fits together

```
Browser ──WebSocket/REST──> Gateway (server/) ──MQTT──> Devices or simulator
   │                            │
   └─ Firebase Auth/Storage     └─ Firebase Admin: Firestore, token checks, push
```

A command is checked for permission, published to MQTT, and shown as applied only when the device reports back.

| Folder | Contents |
|---|---|
| `app/` | Pages |
| `components/` | UI, floor plan, charts, device cards |
| `lib/core/` | Device rules, permissions, automations, assistant (shared by browser and gateway) |
| `lib/client/` | Auth, live state, push |
| `server/` | Gateway, auth, passkeys, MQTT, persistence |
| `tests/` | Core and gateway tests |

## Demo mode vs real use

**Demo mode has no security.** It trusts whatever role the browser claims, so the gateway listens only on your own machine. Never connect it to real devices.

Demo mode also: keeps accounts in the browser, shows the phone code on screen, sends no email or SMS, has no Google sign-in, and uses sample energy and solar history. Camera feeds are simulated.

## Firebase setup

1. Create a project. Enable Authentication (Email/Password, Google, Phone), Firestore and Storage (Storage and SMS need a billing plan).
2. Copy `.env.example` to `.env.local`. Fill in the `NEXT_PUBLIC_FIREBASE_*` values, `FIREBASE_SERVICE_ACCOUNT` (on one line) and `OWNER_EMAIL`.
3. `npx firebase-tools deploy --only firestore:rules,storage`
4. Register with the owner email, click the verification link, and sign in.

The owner invites family and guests from **Admin**. They register with that email and verify it. Phone-only sign-in can't be invited, since invitations are by email.

For push, add the web push certificate key as `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.

## Connect real devices

Set `MQTT_URL` to your broker (requires Firebase). Devices use these topics:

| Topic | Direction | Payload |
|---|---|---|
| `smarthome/{HOME_ID}/devices/{id}/set` | gateway → device | `{"on":true,"brightness":60}` |
| `smarthome/{HOME_ID}/devices/{id}/state` | device → gateway | same fields; sensors send `{"motion":true}`, thermostats `{"temperature":22.5}` |
| `smarthome/{HOME_ID}/devices/{id}/availability` | device → gateway | `online` or `offline` |
| `smarthome/{HOME_ID}/solar` | inverter → gateway | `{"watts":850}`, at least every 5 minutes |

State messages may also carry `battery` and `signal` (0-100).

Device ids come from the app (`GET /api/devices`). Give each device its own broker login limited to its own topics, and use TLS. A real camera needs a `streamUrl` (MJPEG) on its device record; there is no video server here.

## REST API

All need `Authorization: Bearer <Firebase ID token>` (demo: `demo:owner:Name`), except `/health`.

| Method and path | Purpose |
|---|---|
| `GET /health` | Status |
| `GET /api/state`, `GET /api/devices`, `GET /api/devices/:id` | Read |
| `PATCH /api/devices/:id` | Control a device |
| `POST /api/scenes/:id/run` | Run an automation |
| `POST /api/commands` | Any command in `lib/core/types.ts` |
| `GET/POST /api/users`, `DELETE /api/users/:email` | Members (owner) |
| `POST /api/system` | `all-off`, `test-alert` (owner) |

## Deploy

**Gateway on Render:** create a Blueprint from `render.yaml` and set the variables. Run a single instance. Set `TZ` so schedules use your local time.

**Web on Vercel:** import the repo, add the `NEXT_PUBLIC_*` variables including `NEXT_PUBLIC_GATEWAY_URL`.

**Or Firebase Hosting:** put the variables in `.env.local`, then `npm run deploy:hosting`.

Then set `APP_ORIGINS` (full web URL) and `RP_ID` (its domain) on the gateway. Without `NEXT_PUBLIC_GATEWAY_URL`, a deployed site simulates a home inside the browser.

## Limits

- One gateway serves one home.
- Schedules and automations run only while the gateway is running.
- The assistant matches a fixed set of phrases; it is not a large language model.
- Offline mode shows the last known state. Lock, alarm and scene commands are never queued.
- Pricing on the landing page is a placeholder; there are no payments.
- This is not a certified alarm system and it does not contact emergency services.
