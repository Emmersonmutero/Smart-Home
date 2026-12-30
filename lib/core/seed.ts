import type { Automation, Device, DeviceState, DeviceType, EnergyDay, HomeState } from "./types";

export const DEVICE_DEFAULTS: Record<DeviceType, { watts: number; state: DeviceState; label: string }> = {
  light: { watts: 12, state: { on: false, brightness: 80, color: "#ffc27a" }, label: "Light" },
  ac: { watts: 900, state: { on: false, target: 23, mode: "cool" }, label: "Air conditioner" },
  thermostat: { watts: 4, state: { on: true, target: 21, mode: "auto", temperature: 22.4 }, label: "Thermostat" },
  plug: { watts: 150, state: { on: false }, label: "Smart plug" },
  camera: { watts: 7, state: { on: true, recording: false }, label: "Camera" },
  lock: { watts: 1, state: { locked: true }, label: "Door lock" },
  speaker: { watts: 20, state: { on: false, volume: 35 }, label: "Speaker" },
  curtain: { watts: 2, state: { position: 60 }, label: "Curtain" },
  sensor: { watts: 1, state: { motion: false }, label: "Motion sensor" },
};

export function makeDevice(id: string, name: string, type: DeviceType, roomId: string, state: DeviceState = {}, extra: Partial<Device> = {}): Device {
  const d = DEVICE_DEFAULTS[type];
  return { id, name, type, roomId, online: true, watts: d.watts, state: { ...d.state, ...state }, signal: 92, lastSeen: Date.now(), schedules: [], ...extra };
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Deterministic sample history so charts have something to show in demo mode. */
function sampleEnergy(now: Date): EnergyDay[] {
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now); d.setDate(d.getDate() - (29 - i));
    const last = i === 29 ? now.getHours() : 23;
    const wobble = 1 + 0.18 * Math.sin(i * 1.7);
    const hours = Array.from({ length: 24 }, (_, h) =>
      h > last ? 0 : +(wobble * (0.25 + (h >= 6 && h <= 8 ? 0.7 : 0) + (h >= 18 && h <= 22 ? 1.1 : 0))).toFixed(2));
    const solarHours = Array.from({ length: 24 }, (_, h) =>
      h > last || h < 6 || h > 18 ? 0 : +(1.4 * Math.sin(((h - 6) / 12) * Math.PI) * (0.75 + 0.25 * Math.cos(i))).toFixed(2));
    const total = hours.reduce((a, b) => a + b, 0);
    const share: [string, number][] = [["ac-bed", 0.34], ["plug-kitchen", 0.27], ["ac-living", 0.2], ["plug-garage", 0.11], ["light-living", 0.08]];
    return { date: dayKey(d), hours, solarHours, byDevice: Object.fromEntries(share.map(([k, s]) => [k, +(total * s).toFixed(2)])) };
  });
}

export const SCENES: Automation[] = [
  { id: "morning", name: "Morning routine", description: "Open curtains, warm lights, coffee plug on.", enabled: true, trigger: { type: "time", at: "06:30" }, alarm: "disarmed",
    actions: [{ deviceType: "curtain", patch: { position: 100 } }, { deviceType: "light", roomId: "kitchen", patch: { on: true, brightness: 70 } }, { deviceType: "plug", roomId: "kitchen", patch: { on: true } }] },
  { id: "night", name: "Night mode", description: "Lights off, doors locked, alarm in home mode.", enabled: true, trigger: { type: "time", at: "22:30" }, alarm: "home",
    actions: [{ deviceType: "light", patch: { on: false } }, { deviceType: "speaker", patch: { on: false } }, { deviceType: "lock", patch: { locked: true } }, { deviceType: "curtain", patch: { position: 0 } }] },
  { id: "away", name: "Away mode", description: "Everything off, doors locked, cameras recording.", enabled: true, trigger: { type: "manual" }, alarm: "away",
    actions: [{ deviceType: "light", patch: { on: false } }, { deviceType: "ac", patch: { on: false } }, { deviceType: "speaker", patch: { on: false } }, { deviceType: "plug", patch: { on: false } }, { deviceType: "lock", patch: { locked: true } }, { deviceType: "camera", patch: { on: true, recording: true } }] },
  { id: "vacation", name: "Vacation mode", description: "Away settings with a low thermostat. The porch light stays on.", enabled: true, trigger: { type: "manual" }, alarm: "away",
    actions: [{ deviceType: "light", patch: { on: false } }, { deviceType: "light", roomId: "garden", patch: { on: true, brightness: 40 } }, { deviceType: "plug", patch: { on: false } }, { deviceType: "ac", patch: { on: false } }, { deviceType: "lock", patch: { locked: true } }, { deviceType: "thermostat", patch: { target: 16 } }, { deviceType: "camera", patch: { on: true, recording: true } }] },
];

export const DEFAULT_ROOMS = [["living", "Living room"], ["bedroom", "Bedroom"], ["kitchen", "Kitchen"], ["garage", "Garage"], ["garden", "Garden"]] as const;

export function seedState(now = new Date()): HomeState {
  return {
    rooms: DEFAULT_ROOMS
      .map(([id, name]) => ({ id: id as string, name: name as string, motionLights: false, nightOff: false })),
    devices: [
      makeDevice("light-living", "Ceiling light", "light", "living", { on: true }),
      makeDevice("ac-living", "Living AC", "ac", "living"),
      makeDevice("thermo", "Thermostat", "thermostat", "living"),
      makeDevice("speaker-living", "Speaker", "speaker", "living", { on: true }),
      makeDevice("curtain-living", "Window curtain", "curtain", "living"),
      makeDevice("motion-living", "Living motion", "sensor", "living", {}, { battery: 81 }),
      makeDevice("light-bed", "Bedside lamp", "light", "bedroom", { brightness: 40 }),
      makeDevice("ac-bed", "Bedroom AC", "ac", "bedroom", { on: true }),
      makeDevice("curtain-bed", "Blackout curtain", "curtain", "bedroom", { position: 20 }),
      makeDevice("light-kitchen", "Counter lights", "light", "kitchen", { on: true, brightness: 100 }),
      makeDevice("plug-kitchen", "Coffee plug", "plug", "kitchen"),
      makeDevice("lock-front", "Front door", "lock", "kitchen", {}, { battery: 64 }),
      makeDevice("light-garage", "Garage light", "light", "garage"),
      makeDevice("lock-garage", "Garage door", "lock", "garage", {}, { battery: 18 }),
      makeDevice("cam-garage", "Garage camera", "camera", "garage"),
      makeDevice("plug-garage", "EV charger plug", "plug", "garage", { on: true }),
      makeDevice("light-garden", "Porch light", "light", "garden", { brightness: 60 }),
      makeDevice("cam-garden", "Garden camera", "camera", "garden"),
      makeDevice("motion-garden", "Garden motion", "sensor", "garden", {}, { battery: 92 }),
    ],
    automations: structuredClone(SCENES),
    alarm: "disarmed", emergency: false,
    logs: [{ id: "l0", at: now.getTime(), level: "info", message: "System started with sample devices", actor: "system" }],
    notifications: [{ id: "n0", at: now.getTime(), level: "warning", title: "Low battery", body: "Garage door lock is at 18%.", read: false }],
    energy: sampleEnergy(now),
  };
}
