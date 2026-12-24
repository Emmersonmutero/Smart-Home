import { createServer } from "node:net";
import { Aedes } from "aedes";
import mqtt, { type MqttClient } from "mqtt";
import type { Device, DeviceState, DeviceWrite } from "../lib/core/types";
import { sampleSolarWatts } from "../lib/core/engine";
import { config } from "./config";

export const topic = (id: string, leaf: "set" | "state" | "availability") => `smarthome/${config.homeId}/devices/${id}/${leaf}`;

export const solarTopic = `smarthome/${config.homeId}/solar`;

/** Embedded broker for local development; loopback only. */
async function startBroker(): Promise<{ url: string; close: () => void }> {
  const aedes = await Aedes.createBroker();
  const server = createServer(aedes.handle);
  await new Promise<void>((resolve, reject) => server.once("error", reject).listen(config.mqttPort, "127.0.0.1", resolve));
  const { port } = server.address() as { port: number };
  return { url: `mqtt://127.0.0.1:${port}`, close: () => { aedes.close(); server.close(); } };
}

export interface Bus {
  url: string;
  publish: (write: DeviceWrite) => Promise<void>;
  close: () => Promise<void>;
}

export async function connectBus(
  onReport: (id: string, state: DeviceState & { battery?: number; signal?: number }, online: boolean) => void,
  onSolar: (watts: number) => void,
): Promise<Bus> {
  const broker = config.mqttUrl ? null : await startBroker();
  const url = config.mqttUrl ?? broker!.url;
  const client: MqttClient = await mqtt.connectAsync(url, { username: config.mqttUsername, password: config.mqttPassword });
  client.on("error", (e) => console.error("[mqtt]", e.message));
  client.on("message", (t, payload) => {
    if (t === solarTopic) {
      try { const w = JSON.parse(payload.toString()).watts; if (typeof w === "number" && w >= 0 && w < 100_000) onSolar(w); } catch { console.warn("[mqtt] ignored malformed solar payload"); }
      return;
    }
    const [, , , id, leaf] = t.split("/");
    if (!id) return;
    if (leaf === "availability") return onReport(id, {}, payload.toString() === "online");
    try {
      const body = JSON.parse(payload.toString());
      if (body && typeof body === "object" && !Array.isArray(body)) onReport(id, body, true);
    } catch { console.warn(`[mqtt] ignored malformed payload on ${t}`); }
  });
  await client.subscribeAsync([topic("+", "state"), topic("+", "availability"), solarTopic]);
  return {
    url,
    // Commands are never retained: a device must not replay an old "unlock" after reconnecting.
    publish: async ({ id, patch }) => { await client.publishAsync(topic(id, "set"), JSON.stringify(patch), { qos: 1, retain: false }); },
    close: async () => { await client.endAsync(); broker?.close(); },
  };
}

/** Pretend hardware: listens for commands and reports state like a real device would. */
export async function startSimulator(url: string, devices: () => Device[]) {
  const client = await mqtt.connectAsync(url, { username: config.mqttUsername, password: config.mqttPassword });
  await client.subscribeAsync(topic("+", "set"));
  const report = (id: string, state: DeviceState) => client.publish(topic(id, "state"), JSON.stringify(state));
  client.on("message", (t, payload) => {
    const id = t.split("/")[3]!;
    if (devices().some((d) => d.id === id)) setTimeout(() => report(id, JSON.parse(payload.toString())), 120);
  });
  const timer = setInterval(() => {
    void client.publish(solarTopic, JSON.stringify({ watts: Math.round(sampleSolarWatts()) }));
    for (const d of devices()) {
      if (d.type === "thermostat") {
        const t = d.state.temperature ?? 22;
        const drift = ((d.state.target ?? 22) - t) * 0.04 + (Math.random() - 0.5) * 0.2;
        report(d.id, { temperature: +(t + drift).toFixed(1) });
      }
      if (d.type === "sensor") {
        const motion = !d.state.motion && Math.random() < 0.03;
        if (motion || d.state.motion) report(d.id, { motion });
      }
    }
  }, 5000);
  return { close: async () => { clearInterval(timer); await client.endAsync(); } };
}
