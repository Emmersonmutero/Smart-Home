import { DEFAULT_ROOMS, DEVICE_DEFAULTS, SCENES, dayKey, makeDevice } from "./seed";
import type { Action, Actor, Automation, Command, Device, DeviceState, DeviceType, DeviceWrite, HomeState, Notification, Role, SecurityLog } from "./types";

export const uid = () => Math.random().toString(36).slice(2, 10);

const GUEST_TYPES: DeviceType[] = ["light", "ac", "thermostat", "speaker", "curtain"];
export function can(role: Role, cmd: Command, state: HomeState): boolean {
  if (role === "owner") return true;
  if (role === "family") return !["device.add", "device.remove", "device.move", "home.setup", "room.add", "room.rename", "room.remove"].includes(cmd.type);
  if (cmd.type !== "device.set") return false;
  const d = state.devices.find((x) => x.id === cmd.id);
  return !!d && GUEST_TYPES.includes(d.type);
}

/** Guests never receive cameras, locks, sensors, logs or alerts. */
export function visibleState(state: HomeState, role: Role): HomeState {
  if (role !== "guest") return state;
  return { ...state, devices: state.devices.filter((d) => GUEST_TYPES.includes(d.type)), logs: [], notifications: [], automations: [], energy: [], alarm: "disarmed" };
}

const clamp = (v: unknown, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined;

/** Accept only the fields a device type supports, within range. Input is untrusted. */
export function sanitizePatch(type: DeviceType, patch: unknown): DeviceState {
  const p = (patch ?? {}) as Record<string, unknown>;
  const out: DeviceState = {};
  const allowed = new Set(Object.keys(DEVICE_DEFAULTS[type].state));
  if (type === "sensor") return out; // sensors are read-only
  for (const key of ["on", "locked", "recording"] as const) if (allowed.has(key) && typeof p[key] === "boolean") out[key] = p[key] as boolean;
  for (const key of ["brightness", "volume", "position"] as const) {
    const v = clamp(p[key], 0, 100);
    if (allowed.has(key) && v !== undefined) out[key] = Math.round(v);
  }
  const t = clamp(p.target, 16, 30);
  if (allowed.has("target") && t !== undefined) out.target = t;
  if (allowed.has("mode") && ["cool", "heat", "auto"].includes(p.mode as string)) out.mode = p.mode as DeviceState["mode"];
  if (allowed.has("color") && typeof p.color === "string" && /^#[0-9a-f]{6}$/i.test(p.color)) out.color = p.color;
  return out;
}

export function addLog(state: HomeState, message: string, actor: string, level: SecurityLog["level"] = "info"): HomeState {
  return { ...state, logs: [{ id: uid(), at: Date.now(), level, message, actor }, ...state.logs].slice(0, 100) };
}
export function notify(state: HomeState, title: string, body: string, level: Notification["level"] = "info"): HomeState {
  return { ...state, notifications: [{ id: uid(), at: Date.now(), level, title, body, read: false }, ...state.notifications].slice(0, 50) };
}

export function writesFor(state: HomeState, actions: Action[]): DeviceWrite[] {
  const merged = new Map<string, DeviceState>();
  for (const a of actions)
    for (const d of state.devices)
      if (d.type === a.deviceType && (!a.roomId || d.roomId === a.roomId))
        merged.set(d.id, { ...merged.get(d.id), ...sanitizePatch(d.type, a.patch) });
  return [...merged].map(([id, patch]) => ({ id, patch }));
}

export interface Result { state: HomeState; writes: DeviceWrite[]; error?: string }

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const text = (v: unknown, max = 40) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validAutomation(a: Automation): boolean {
  if (!a || !text(a.name) || !Array.isArray(a.actions) || a.actions.length > 20) return false;
  const t = a.trigger;
  if (!t || !["manual", "time", "motion", "temperature"].includes(t.type)) return false;
  if (t.type === "time" && !TIME.test(t.at)) return false;
  if (t.type === "temperature" && !Number.isFinite(t.above)) return false;
  if (a.alarm && !["disarmed", "home", "away"].includes(a.alarm)) return false;
  return a.actions.every((x) => x && x.deviceType in DEVICE_DEFAULTS && typeof x.patch === "object");
}

export function runAutomation(state: HomeState, a: Automation, actor: string): Result {
  let next: HomeState = { ...state, automations: state.automations.map((x) => (x.id === a.id ? { ...x, lastRun: Date.now() } : x)) };
  if (a.alarm) next = { ...next, alarm: a.alarm };
  next = addLog(next, `${a.name} ran`, actor);
  return { state: next, writes: writesFor(next, a.actions) };
}

/**
 * Plan a command. Changes to home settings are returned in `state`; changes to physical
 * devices are returned as `writes`, to be applied only once the device confirms them.
 */
export function execute(state: HomeState, cmd: Command, actor: Actor): Result {
  const fail = (error: string): Result => ({ state, writes: [], error });
  const ok = (next: HomeState, writes: DeviceWrite[] = []): Result => ({ state: next, writes });
  if (!cmd || typeof cmd.type !== "string") return fail("Invalid command");
  if (!can(actor.role, cmd, state)) return fail(`Your ${actor.role} access does not allow this`);
  const device = "id" in cmd ? state.devices.find((d) => d.id === cmd.id) : undefined;
  const hasRoom = (id: string) => state.rooms.some((r) => r.id === id);
  const patchDevice = (fn: (d: Device) => Device) => ({ ...state, devices: state.devices.map((d) => (d.id === device!.id ? fn(d) : d)) });

  switch (cmd.type) {
    case "device.set": {
      if (!device) return fail("Device not found");
      if (!device.online) return fail(`${device.name} is offline`);
      const patch = sanitizePatch(device.type, cmd.patch);
      if (!Object.keys(patch).length) return fail("Nothing to change");
      const next = "locked" in patch ? addLog(state, `${device.name} ${patch.locked ? "lock" : "unlock"} requested`, actor.name, patch.locked ? "info" : "warning") : state;
      return ok(next, [{ id: device.id, patch }]);
    }
    case "device.add": {
      if (!text(cmd.name) || !(cmd.deviceType in DEVICE_DEFAULTS) || !hasRoom(cmd.roomId)) return fail("Enter a name, type and room");
      if (state.devices.length >= 200) return fail("Device limit reached");
      return ok(addLog({ ...state, devices: [...state.devices, makeDevice(`${cmd.deviceType}-${uid()}`, text(cmd.name), cmd.deviceType, cmd.roomId)] }, `Added ${text(cmd.name)}`, actor.name));
    }
    case "device.remove":
      if (!device) return fail("Device not found");
      return ok(addLog({ ...state, devices: state.devices.filter((d) => d.id !== device.id) }, `Removed ${device.name}`, actor.name));
    case "device.move":
      if (!device || !hasRoom(cmd.roomId)) return fail("Device or room not found");
      return ok(patchDevice((d) => ({ ...d, roomId: cmd.roomId })));
    case "schedule.add":
      if (!device || !TIME.test(cmd.time) || typeof cmd.on !== "boolean" || !("on" in device.state)) return fail("This device can't be scheduled");
      if (device.schedules.length >= 10) return fail("A device can have up to 10 schedules");
      return ok(patchDevice((d) => ({ ...d, schedules: [...d.schedules, { id: uid(), time: cmd.time, on: cmd.on }] })));
    case "schedule.remove":
      if (!device) return fail("Device not found");
      return ok(patchDevice((d) => ({ ...d, schedules: d.schedules.filter((s) => s.id !== cmd.scheduleId) })));
    case "room.add": {
      const name = text(cmd.name, 24);
      if (!name || state.rooms.length >= 20) return fail("Enter a room name");
      return ok({ ...state, rooms: [...state.rooms, { id: `room-${uid()}`, name, motionLights: false, nightOff: false }] });
    }
    case "home.setup": {
      if (state.home) return fail("This home is already set up");
      const name = text(cmd.name);
      const names = Array.isArray(cmd.rooms) ? cmd.rooms.map((r) => text(r, 24)).filter(Boolean) : [];
      if (!name || !names.length) return fail("Name your home and pick at least one room");
      if (names.length > 12 || new Set(names.map((n) => n.toLowerCase())).size !== names.length) return fail("Use up to 12 different room names");
      // Built-in rooms keep their ids so the ready-made scenes still find them.
      const rooms = names.map((n) => ({ id: (DEFAULT_ROOMS.find(([, d]) => d.toLowerCase() === n.toLowerCase())?.[0] ?? `room-${uid()}`) as string, name: n, motionLights: false, nightOff: false }));
      const ids = new Set(rooms.map((r) => r.id));
      const sample = cmd.keepSamples === true;
      // Nothing should start running by itself in a home the owner has just created.
      const automations = structuredClone(SCENES).map((a) => ({ ...a, enabled: sample, actions: a.actions.filter((x) => !x.roomId || ids.has(x.roomId)) }));
      return ok(addLog({
        ...state, home: { name, sample }, rooms, automations, alarm: "disarmed", emergency: false,
        devices: sample ? state.devices.filter((d) => ids.has(d.roomId)) : [],
        ...(!sample && { logs: [], notifications: [], energy: [] }),
      }, `${name} set up`, actor.name));
    }
    case "room.rename": {
      const name = text(cmd.name, 24);
      if (!name || !hasRoom(cmd.id)) return fail("Enter a room name");
      if (state.rooms.some((r) => r.id !== cmd.id && r.name.toLowerCase() === name.toLowerCase())) return fail("Another room has that name");
      return ok({ ...state, rooms: state.rooms.map((r) => (r.id === cmd.id ? { ...r, name } : r)) });
    }
    case "room.remove": {
      if (!hasRoom(cmd.id)) return fail("Room not found");
      if (state.rooms.length === 1) return fail("A home needs at least one room");
      if (state.devices.some((d) => d.roomId === cmd.id)) return fail("Move or remove this room's devices first");
      const automations = state.automations.map((a) => ({
        ...a,
        actions: a.actions.filter((x) => x.roomId !== cmd.id),
        ...(a.trigger.type === "motion" && a.trigger.roomId === cmd.id && { enabled: false, trigger: { type: "manual" as const } }),
      }));
      return ok({ ...state, automations, rooms: state.rooms.filter((r) => r.id !== cmd.id) });
    }
    case "room.set": {
      if (!hasRoom(cmd.id)) return fail("Room not found");
      const p: Record<string, boolean> = {};
      for (const k of ["motionLights", "nightOff"] as const) if (typeof cmd.patch?.[k] === "boolean") p[k] = cmd.patch[k]!;
      return ok({ ...state, rooms: state.rooms.map((r) => (r.id === cmd.id ? { ...r, ...p } : r)) });
    }
    case "scene.run": {
      const a = state.automations.find((x) => x.id === cmd.id);
      return a ? runAutomation(state, a, actor.name) : fail("Automation not found");
    }
    case "automation.save": {
      const a = cmd.automation;
      if (!validAutomation(a)) return fail("Automation is incomplete");
      const clean: Automation = { id: text(a.id) || uid(), name: text(a.name), description: text(a.description, 140), enabled: !!a.enabled, trigger: a.trigger, actions: a.actions, alarm: a.alarm, lastRun: a.lastRun };
      const exists = state.automations.some((x) => x.id === clean.id);
      if (!exists && state.automations.length >= 50) return fail("Automation limit reached");
      return ok({ ...state, automations: exists ? state.automations.map((x) => (x.id === clean.id ? clean : x)) : [...state.automations, clean] });
    }
    case "automation.remove":
      return ok({ ...state, automations: state.automations.filter((x) => x.id !== cmd.id) });
    case "alarm.set":
      if (!["disarmed", "home", "away"].includes(cmd.mode)) return fail("Unknown alarm mode");
      return ok(addLog({ ...state, alarm: cmd.mode }, `Alarm set to ${cmd.mode}`, actor.name));
    case "emergency.set": {
      const active = cmd.active === true;
      let next = addLog({ ...state, emergency: active }, active ? "Emergency mode started" : "Emergency mode ended", actor.name, active ? "critical" : "info");
      if (!active) return ok(next);
      next = notify(next, "Emergency mode", `Started by ${actor.name}.`, "critical");
      // Doors are deliberately left as they are: unlocking during an intrusion would be unsafe.
      return ok(next, writesFor(next, [{ deviceType: "light", patch: { on: true, brightness: 100 } }, { deviceType: "camera", patch: { on: true, recording: true } }, { deviceType: "curtain", patch: { position: 100 } }]));
    }
    case "notifications.read":
      return ok({ ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) });
    default:
      return fail("Unknown command");
  }
}

/** Battery and signal readings from a device, with a warning when the battery first runs low. */
export function applyHealth(state: HomeState, id: string, raw: { battery?: unknown; signal?: unknown }): HomeState {
  const d = state.devices.find((x) => x.id === id);
  const battery = clamp(raw.battery, 0, 100), signal = clamp(raw.signal, 0, 100);
  if (!d || (battery === undefined && signal === undefined)) return state;
  const next = { ...state, devices: state.devices.map((x) => (x.id === id ? { ...x, ...(battery !== undefined && { battery }), ...(signal !== undefined && { signal }) } : x)) };
  return battery !== undefined && battery < 20 && (d.battery ?? 100) >= 20 ? notify(next, "Low battery", `${d.name} is at ${battery}%.`, "warning") : next;
}

export const sampleSolarWatts = (now = new Date()) => {
  const h = now.getHours() + now.getMinutes() / 60;
  return h < 6 || h > 18 ? 0 : 1400 * Math.sin(((h - 6) / 12) * Math.PI);
};

/** Apply a confirmed device report, including any safety alerts and motion automations. */
export function applyReport(state: HomeState, id: string, patch: DeviceState, online = true): Result {
  const d = state.devices.find((x) => x.id === id);
  if (!d) return { state, writes: [] };
  let next: HomeState = { ...state, devices: state.devices.map((x) => (x.id === id ? { ...x, online, waiting: online ? undefined : x.waiting, lastSeen: Date.now(), state: { ...x.state, ...patch } } : x)) };
  let writes: DeviceWrite[] = [];
  if (d.online && !online) next = notify(next, "Device offline", `${d.name} stopped responding.`, "warning");
  if ("locked" in patch && patch.locked !== d.state.locked) next = addLog(next, `${d.name} ${patch.locked ? "locked" : "unlocked"}`, "device", patch.locked ? "info" : "warning");
  if (d.type === "sensor" && patch.motion && !d.state.motion) {
    const room = state.rooms.find((r) => r.id === d.roomId);
    const armed = state.alarm === "away" || (state.alarm === "home" && ["garden", "garage"].includes(d.roomId));
    if (armed) {
      next = addLog(next, `Motion in ${room?.name ?? "unknown room"} while armed`, d.name, "critical");
      next = notify(next, "Motion detected", `${d.name} triggered while the alarm is armed.`, "critical");
    }
    if (room?.motionLights) writes = writesFor(next, [{ deviceType: "light", roomId: d.roomId, patch: { on: true } }]);
    for (const a of next.automations)
      if (a.enabled && a.trigger.type === "motion" && a.trigger.roomId === d.roomId) {
        const r = runAutomation(next, a, "motion");
        next = r.state; writes = [...writes, ...r.writes];
      }
  }
  if (d.type === "thermostat" && patch.temperature !== undefined) {
    const before = d.state.temperature ?? patch.temperature;
    for (const a of next.automations)
      if (a.enabled && a.trigger.type === "temperature" && before <= a.trigger.above && patch.temperature > a.trigger.above) {
        const r = runAutomation(next, a, "temperature");
        next = r.state; writes = [...writes, ...r.writes];
      }
  }
  return { state: next, writes };
}

/** Run schedules and time triggers for the given minute. Call once per minute. */
export function runClock(state: HomeState, now = new Date()): Result {
  const hhmm = now.toTimeString().slice(0, 5);
  let next = state;
  let writes: DeviceWrite[] = [];
  for (const a of state.automations)
    if (a.enabled && a.trigger.type === "time" && a.trigger.at === hhmm) {
      const r = runAutomation(next, a, "schedule");
      next = r.state; writes.push(...r.writes);
    }
  for (const d of state.devices) for (const s of d.schedules) if (s.time === hhmm) writes.push({ id: d.id, patch: { on: s.on } });
  if (hhmm === "23:00")
    for (const r of state.rooms) if (r.nightOff) writes.push(...writesFor(next, [{ deviceType: "light", roomId: r.id, patch: { on: false } }]));
  return { state: next, writes };
}

export function livePower(state: HomeState): number {
  return state.devices.reduce((sum, d) => {
    if (!d.online) return sum;
    if ("on" in d.state && !d.state.on) return sum + 0.5;
    return sum + (d.type === "light" ? d.watts * ((d.state.brightness ?? 100) / 100) : d.watts);
  }, 0);
}

/** Accumulate consumption for an interval into today's bucket. */
export function meter(state: HomeState, seconds: number, now = new Date(), solarWatts = 0): HomeState {
  const energy = state.energy.slice();
  const key = dayKey(now);
  if (energy.at(-1)?.date !== key) energy.push({ date: key, hours: Array(24).fill(0), solarHours: Array(24).fill(0), byDevice: {} });
  const today = structuredClone(energy.at(-1)!);
  const h = now.getHours();
  today.hours[h] = +((today.hours[h] ?? 0) + (livePower(state) * seconds) / 3_600_000).toFixed(5);
  today.solarHours[h] = +((today.solarHours[h] ?? 0) + (solarWatts * seconds) / 3_600_000).toFixed(5);
  for (const d of state.devices)
    if (d.online && d.state.on) today.byDevice[d.id] = +((today.byDevice[d.id] ?? 0) + (d.watts * seconds) / 3_600_000).toFixed(5);
  energy[energy.length - 1] = today;
  return { ...state, energy: energy.slice(-90) };
}
