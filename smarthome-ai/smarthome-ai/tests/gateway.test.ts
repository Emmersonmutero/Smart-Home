import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import WebSocket from "ws";

process.chdir(mkdtempSync(join(tmpdir(), "shai-")));
process.env.PORT = "0";
let gw: Awaited<ReturnType<typeof import("../server/gateway").startGateway>>;
let base = "";
before(async () => {
  gw = await (await import("../server/gateway")).startGateway();
  base = `http://127.0.0.1:${gw.port}`;
});
after(() => gw.close());

const as = (role: string) => ({ authorization: `Bearer demo:${role}:Test`, "content-type": "application/json" });
const until = async (fn: () => boolean) => {
  for (let i = 0; i < 100 && !fn(); i++) await new Promise((r) => setTimeout(r, 30));
  assert.ok(fn(), "timed out");
};

test("REST command travels through MQTT to the device and back", async () => {
  const res = await fetch(`${base}/api/devices/light-bed`, { method: "PATCH", headers: as("owner"), body: JSON.stringify({ on: true }) });
  assert.equal(res.status, 202);
  await until(() => gw.getState().devices.find((d) => d.id === "light-bed")!.state.on === true);
});

test("rejects anonymous, guest and cross-origin requests", async () => {
  assert.equal((await fetch(`${base}/api/state`)).status, 401);
  assert.equal((await fetch(`${base}/api/devices/lock-front`, { method: "PATCH", headers: as("guest"), body: '{"locked":false}' })).status, 404);
  assert.equal((await fetch(`${base}/api/users`, { headers: as("family") })).status, 403);
  assert.equal((await fetch(`${base}/api/state`, { headers: { ...as("owner"), origin: "https://evil.example" } })).status, 403);
});

test("WebSocket authenticates, streams state and acks commands", async () => {
  const ws = new WebSocket(`ws://127.0.0.1:${gw.port}/ws`, { origin: "http://localhost:3000" });
  const messages: any[] = [];
  ws.on("message", (d) => messages.push(JSON.parse(d.toString())));
  await new Promise((r) => ws.once("open", r));
  ws.send(JSON.stringify({ type: "auth", token: "demo:owner:Test" }));
  await until(() => messages.some((m) => m.type === "state"));
  ws.send(JSON.stringify({ type: "command", reqId: "1", command: { type: "alarm.set", mode: "home" } }));
  await until(() => messages.some((m) => m.type === "ack" && m.ok));
  await until(() => messages.some((m) => m.type === "state" && m.state.alarm === "home"));
  ws.close();
});
