const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const firebaseConfig = config.apiKey && config.projectId ? config : null;
export const DEMO = !firebaseConfig;
export const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
/** Empty string means: no gateway, simulate the home inside the browser. */
export const GATEWAY_URL = (process.env.NEXT_PUBLIC_GATEWAY_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:4001" : "")).replace(/\/$/, "");
