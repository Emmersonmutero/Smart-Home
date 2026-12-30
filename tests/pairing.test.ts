import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import mqtt from "mqtt";

// A gateway with no simulator, standing in for real hardware.
process.chdir(mkdtempSync(join(tmpdir(), "shai-pair-")));
process.env.PORT = "0";
process.env.MQTT_PORT = "18837";
process.env.SIMULATE_DEVICES = "false";
let gw: Awaited<ReturnType<typeof import("../server/gateway").startGateway>>;
before(async () => { gw = await (await import("../server/gateway")).startGateway(); });
after(() => gw.close());

test("a new device waits until its hardware reports", async () => {
  const headers = { authorization: "Bearer demo:owner:Test", "content-type": "application/json" };
  const base = `http://127.0.0.1:${gw.port}`;
  await fetch(`${base}/api/commands`, { method: "POST", headers, body: JSON.stringify({ type: "device.add", name: "Hall light", deviceType: "light", roomId: "living" }) });
  const added = gw.getState().devices.find((d) => d.name === "Hall light")!;
  assert.equal(added.waiting, true);
  assert.equal(added.online, false);

  const setup = await (await fetch(`${base}/api/setup`, { headers })).json();
  assert.equal(setup.simulate, false);

  const device = await mqtt.connectAsync("mqtt://127.0.0.1:18837");
  await device.publishAsync(`smarthome/${setup.homeId}/devices/${added.id}/state`, '{"on":true}', { qos: 1 });
  await new Promise((r) => setTimeout(r, 300));
  const now = gw.getState().devices.find((d) => d.id === added.id)!;
  assert.equal(now.online, true);
  assert.equal(now.waiting, undefined);
  await device.endAsync();
});
