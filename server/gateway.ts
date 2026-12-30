import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";
import { applyHealth, applyReport, execute, meter, notify, runClock, sanitizePatch, visibleState, type Result } from "../lib/core/engine";
import type { Command, DeviceState, DeviceWrite, HomeState } from "../lib/core/types";
import { authenticate, AuthError, inviteMember, listMembers, removeMember, type Session } from "./auth";
import { config } from "./config";
import { db, messaging } from "./firebase";
import { connectBus, startSimulator } from "./mqtt";
import * as passkeys from "./passkeys";
import { loadState, saveState } from "./store";

export async function startGateway() {
  let state: HomeState = await loadState();
  const clients = new Map<WebSocket, { session: Session; token: string }>();
  const pushTokens = new Set<string>();
  if (db) (await db.collection("pushTokens").where("homeId", "==", config.homeId).get()).forEach((d) => pushTokens.add(d.id));

  let saveTimer: NodeJS.Timeout | undefined;
  let castTimer: NodeJS.Timeout | undefined;
  let saving = Promise.resolve();
  const persist = () => (saving = saving.then(() => saveState(state)).catch((e) => console.error("[store]", e.message)));

  const send = (ws: WebSocket, msg: object) => ws.readyState === ws.OPEN && ws.send(JSON.stringify(msg));
  const snapshot = (s: Session) => ({ type: "state", role: s.role, state: visibleState(state, s.role) });

  function commit(next: HomeState) {
    if (next === state) return;
    const seen = new Set(state.notifications.map((n) => n.id));
    const alerts = next.notifications.filter((n) => !seen.has(n.id) && n.level === "critical");
    state = next;
    for (const a of alerts) void push(a.title, a.body);
    castTimer ??= setTimeout(() => {
      castTimer = undefined;
      for (const [ws, c] of clients) {
        if (c.session.expiresAt && c.session.expiresAt < Date.now()) ws.close(4001, "Access expired");
        else send(ws, snapshot(c.session));
      }
    }, 50);
    saveTimer ??= setTimeout(() => { saveTimer = undefined; void persist(); }, db ? 3000 : 800);
  }

  async function push(title: string, body: string) {
    if (!messaging || !db || !pushTokens.size) return;
    // Re-check roles at send time so removed members and guests get nothing.
    const docs = await Promise.all([...pushTokens].slice(0, 500).map(async (t) => {
      const uid = (await db!.collection("pushTokens").doc(t).get()).data()?.uid;
      const user = uid ? (await db!.collection("users").doc(uid).get()).data() : undefined;
      return user && user.homeId === config.homeId && user.role !== "guest" ? t : null;
    }));
    const tokens = docs.filter((t): t is string => !!t);
    if (tokens.length) await messaging.sendEachForMulticast({ tokens, notification: { title, body } }).catch((e) => console.error("[push]", e.message));
  }

  let solar = { watts: 0, at: 0 };
  const bus = await connectBus((id, raw, online) => {
    const device = state.devices.find((d) => d.id === id);
    if (!device) return;
    // Trust only known fields from devices, plus the read-only sensor readings.
    const report: DeviceState = sanitizePatch(device.type, raw);
    if (device.type === "sensor" && typeof raw.motion === "boolean") report.motion = raw.motion;
    if (device.type === "thermostat" && typeof raw.temperature === "number") report.temperature = raw.temperature;
    apply(applyReport(state, id, report, online));
    commit(applyHealth(state, id, raw));
  }, (watts) => { solar = { watts, at: Date.now() }; });

  async function dispatch(writes: DeviceWrite[]) {
    await Promise.all(writes.map((w) => bus.publish(w)));
  }
  function apply(r: Result) {
    commit(r.state);
    void dispatch(r.writes).catch((e) => console.error("[mqtt]", e.message));
  }

  async function command(session: Session, cmd: Command) {
    const r = execute(state, cmd, session);
    if (r.error) throw new Error(r.error);
    let next = r.state;
    if (cmd.type === "device.add" && !config.simulate) {
      // Real hardware: show the device as waiting until it first reports.
      const known = new Set(state.devices.map((d) => d.id));
      next = { ...next, devices: next.devices.map((d) => (known.has(d.id) ? d : { ...d, online: false, waiting: true })) };
    }
    commit(next);
    await dispatch(r.writes);
  }

  const simulator = config.simulate ? await startSimulator(bus.url, () => state.devices) : null;

  let minute = "";
  const clock = setInterval(() => {
    const now = new Date();
    const m = now.toTimeString().slice(0, 5);
    if (m !== minute) { minute = m; apply(runClock(state, now)); }
  }, 5000);
  const metering = setInterval(() => {
    // Simulated sunshine belongs to the sample home only.
    const fake = config.simulate && state.home?.sample === false;
    commit(meter(state, 30, new Date(), !fake && Date.now() - solar.at < 300_000 ? solar.watts : 0));
  }, 30_000);

  // ---- REST ----
  const attempts = new Map<string, { n: number; reset: number }>();
  const limited = (ip: string) => {
    const a = attempts.get(ip);
    if (!a || a.reset < Date.now()) { attempts.set(ip, { n: 1, reset: Date.now() + 60_000 }); return false; }
    return ++a.n > 240;
  };
  const originOk = (o?: string) => !o || config.origins.includes(o);
  const readBody = async (req: IncomingMessage): Promise<any> => {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 32_000) throw new Error("Request too large");
    }
    return raw ? JSON.parse(raw) : {};
  };

  async function route(req: IncomingMessage, res: ServerResponse) {
    const origin = req.headers.origin;
    const json = (status: number, body: unknown) => {
      res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }).end(JSON.stringify(body));
    };
    if (!originOk(origin)) return json(403, { error: "Origin not allowed. Add it to APP_ORIGINS." });
    if (origin) {
      res.setHeader("access-control-allow-origin", origin);
      res.setHeader("access-control-allow-headers", "authorization,content-type");
      res.setHeader("access-control-allow-methods", "GET,POST,PATCH,DELETE");
      res.setHeader("vary", "origin");
    }
    if (req.method === "OPTIONS") return void res.writeHead(204).end();
    if (limited(req.socket.remoteAddress ?? "")) return json(429, { error: "Too many requests" });
    const path = new URL(req.url ?? "/", "http://x").pathname;
    const is = (method: string, p: string) => req.method === method && path === p;
    if (is("GET", "/health")) return json(200, { ok: true, demo: config.demo, devices: state.devices.length });

    const token = req.headers.authorization?.replace(/^Bearer /, "") ?? "";
    if (is("POST", "/api/passkeys/login/options")) return json(200, await passkeys.loginOptions());
    if (is("POST", "/api/passkeys/login/verify")) return json(200, await passkeys.loginVerify(await readBody(req)));
    if (is("POST", "/api/passkeys/register/options")) return json(200, await passkeys.registerOptions(token));
    if (is("POST", "/api/passkeys/register/verify")) return json(200, await passkeys.registerVerify(token, await readBody(req)));

    const session = await authenticate(token);
    const view = visibleState(state, session.role);
    const [, , resource, id, action] = path.split("/");
    if (is("GET", "/api/state")) return json(200, view);
    if (is("GET", "/api/devices")) return json(200, view.devices);
    if (resource === "devices" && id) {
      const device = view.devices.find((d) => d.id === id);
      if (!device) return json(404, { error: "Device not found" });
      if (req.method === "GET") return json(200, device);
      if (req.method === "PATCH") { await command(session, { type: "device.set", id, patch: await readBody(req) }); return json(202, { accepted: true }); }
    }
    if (is("POST", "/api/commands")) { await command(session, await readBody(req)); return json(202, { accepted: true }); }
    if (req.method === "POST" && resource === "scenes" && id && action === "run") { await command(session, { type: "scene.run", id }); return json(202, { accepted: true }); }
    if (is("POST", "/api/push/register")) {
      const { pushToken } = await readBody(req);
      if (session.role === "guest" || typeof pushToken !== "string" || !db) return json(400, { error: "Push needs Firebase and a household account" });
      const safe = pushToken.replaceAll("/", "").slice(0, 500);
      await db.collection("pushTokens").doc(safe).set({ uid: session.uid, homeId: config.homeId });
      pushTokens.add(safe);
      return json(200, { ok: true });
    }
    if (resource === "users") {
      if (session.role !== "owner") return json(403, { error: "Owner access required" });
      if (is("GET", "/api/users")) return json(200, await listMembers());
      if (is("POST", "/api/users")) {
        const member = await inviteMember(await readBody(req));
        for (const [ws, c] of clients) if (c.session.email === member.email) ws.close(4000, "Access changed");
        return json(201, member);
      }
      if (req.method === "DELETE" && id) {
        const email = decodeURIComponent(id);
        await removeMember(email);
        for (const [ws, c] of clients) if (c.session.email === email.toLowerCase()) ws.close(4001, "Access removed");
        return json(200, { ok: true });
      }
    }
    if (is("GET", "/api/setup")) {
      if (session.role !== "owner") return json(403, { error: "Owner access required" });
      return json(200, { homeId: config.homeId, simulate: config.simulate, brokerUrl: config.mqttPublicUrl ?? null });
    }
    if (is("POST", "/api/system")) {
      if (session.role !== "owner") return json(403, { error: "Owner access required" });
      const { action } = await readBody(req);
      if (action === "all-off") {
        for (const d of state.devices) if (["light", "ac", "plug", "speaker"].includes(d.type) && d.online) await command(session, { type: "device.set", id: d.id, patch: { on: false } });
      } else if (action === "test-alert") commit(notify(state, "Test alert", `Sent by ${session.name}.`, "critical"));
      else return json(400, { error: "Unknown action" });
      return json(200, { ok: true });
    }
    return json(404, { error: "Not found" });
  }

  const server = createServer((req, res) => {
    route(req, res).catch((e: Error) => {
      if (!res.headersSent) res.writeHead(e instanceof AuthError ? 401 : 400, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: e.message }));
    });
  });

  // ---- WebSocket ----
  const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 16_384, verifyClient: ({ origin }: { origin: string }) => originOk(origin) });
  wss.on("error", () => {}); // listen errors are reported by the HTTP server below
  wss.on("connection", (ws) => {
    const deadline = setTimeout(() => ws.close(4001, "Sign in required"), 8000);
    ws.on("error", () => ws.close());
    ws.on("message", async (data) => {
      let msg: any;
      try { msg = JSON.parse(data.toString()); } catch { return ws.close(1003, "Invalid JSON"); }
      try {
        if (msg?.type === "auth") {
          const session = await authenticate(msg.token);
          clearTimeout(deadline);
          clients.set(ws, { session, token: msg.token });
          return send(ws, snapshot(session));
        }
        const client = clients.get(ws);
        if (!client || msg?.type !== "command") throw new AuthError("Sign in required");
        if (typeof msg.token === "string") client.token = msg.token;
        client.session = await authenticate(client.token); // pick up revoked or changed access
        await command(client.session, msg.command);
        send(ws, { type: "ack", reqId: msg.reqId, ok: true });
      } catch (e) {
        send(ws, { type: "ack", reqId: msg?.reqId, ok: false, error: (e as Error).message });
        if (e instanceof AuthError) ws.close(4001, e.message.slice(0, 100));
      }
    });
    ws.on("close", () => { clearTimeout(deadline); clients.delete(ws); });
  });

  await new Promise<void>((resolve, reject) => server.once("error", reject).listen(config.port, config.host, resolve));
  const port = (server.address() as { port: number }).port;
  console.log(`[gateway] http://${config.host}:${port}  mqtt ${bus.url}  ${config.demo ? "DEMO MODE (no sign-in checks)" : "Firebase"}`);

  return {
    port,
    getState: () => state,
    async close() {
      clearInterval(clock); clearInterval(metering); clearTimeout(saveTimer); clearTimeout(castTimer);
      for (const ws of wss.clients) ws.terminate();
      await simulator?.close();
      await bus.close();
      server.close();
      await persist();
    },
  };
}
