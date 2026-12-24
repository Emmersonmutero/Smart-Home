import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { DEMO, GATEWAY_URL, VAPID_KEY } from "./env";
import { fbApp } from "./firebase";

export async function enablePush(idToken: () => Promise<string>): Promise<string> {
  if (typeof Notification === "undefined") throw new Error("This browser doesn't support notifications");
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Notifications are blocked in your browser settings");
  const registration = await navigator.serviceWorker.register("/sw.js");
  if (DEMO || !VAPID_KEY || !GATEWAY_URL || !(await isSupported())) return "Alerts on while the app is open";
  const pushToken = await getToken(getMessaging(fbApp()), { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });
  const res = await fetch(`${GATEWAY_URL}/api/push/register`, { method: "POST", headers: { authorization: `Bearer ${await idToken()}`, "content-type": "application/json" }, body: JSON.stringify({ pushToken }) });
  if (!res.ok) throw new Error((await res.json()).error);
  return "Push notifications on";
}
