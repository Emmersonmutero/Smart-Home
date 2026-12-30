import { existsSync } from "node:fs";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
const env = process.env;

export const hasFirebase = !!(env.FIREBASE_SERVICE_ACCOUNT || env.GOOGLE_APPLICATION_CREDENTIALS);
const production = env.NODE_ENV === "production" || !!env.RENDER;
if (!hasFirebase && production && env.ALLOW_DEMO !== "true") {
  throw new Error("Refusing to start: no Firebase credentials in production. Set FIREBASE_SERVICE_ACCOUNT, or ALLOW_DEMO=true for a public demo with no real devices.");
}
if (!hasFirebase && env.MQTT_URL && env.ALLOW_DEMO_MQTT !== "true") {
  throw new Error("Refusing to connect demo mode (no sign-in checks) to an external MQTT broker. Configure Firebase first.");
}

const withoutLogin = (url?: string) => url?.replace(/\/\/[^/@]*@/, "//");

export const config = {
  mqttPublicUrl: withoutLogin(env.MQTT_PUBLIC_URL || env.MQTT_URL),
  demo: !hasFirebase,
  port: Number(env.PORT || env.GATEWAY_PORT || 4001),
  // Demo mode trusts the client, so it only listens on this machine unless told otherwise.
  host: env.HOST || (hasFirebase || env.ALLOW_DEMO === "true" ? "0.0.0.0" : "127.0.0.1"),
  homeId: env.HOME_ID || "home",
  origins: (env.APP_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000").split(",").map((s) => s.trim().replace(/\/$/, "")),
  rpId: env.RP_ID || "localhost",
  ownerEmail: env.OWNER_EMAIL?.toLowerCase(),
  mqttUrl: env.MQTT_URL,
  mqttUsername: env.MQTT_USERNAME,
  mqttPassword: env.MQTT_PASSWORD,
  mqttPort: Number(env.MQTT_PORT || 0),
  simulate: env.SIMULATE_DEVICES ? env.SIMULATE_DEVICES === "true" : !env.MQTT_URL,
};
