import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { seedState } from "../lib/core/seed";
import type { HomeState } from "../lib/core/types";
import { config } from "./config";
import { db } from "./firebase";

const FILE = ".data/state.json";
const COLLECTIONS = [
  ["rooms", "rooms", "id"], ["devices", "devices", "id"], ["automations", "automations", "id"],
  ["logs", "securityLogs", "id"], ["notifications", "notifications", "id"], ["energy", "energy", "date"],
] as const;
const written = new Map<string, string>(); // doc path -> last JSON, so only changes are written

const docId = (key: string) => `${config.homeId}_${key}`;

export async function loadState(): Promise<HomeState> {
  if (!db) {
    try { return JSON.parse(readFileSync(FILE, "utf8")); } catch { return seedState(); }
  }
  const home = await db.collection("homes").doc(config.homeId).get();
  const seed = seedState();
  if (!home.exists) {
    // A real home starts without invented history.
    return { ...seed, energy: [], logs: [], notifications: [], devices: config.simulate ? seed.devices : [] };
  }
  const meta = home.data()!;
  const state = { ...seed, alarm: meta.alarm, emergency: meta.emergency, home: meta.home } as unknown as Record<string, unknown>;
  for (const [field, name, key] of COLLECTIONS) {
    const snap = await db.collection(name).where("homeId", "==", config.homeId).get();
    const rows = snap.docs.map((d) => {
      const { homeId: _, ...rest } = d.data();
      written.set(`${name}/${d.id}`, JSON.stringify(rest));
      return rest;
    });
    if (field === "logs" || field === "notifications") rows.sort((a, b) => b.at - a.at);
    if (field === "energy") rows.sort((a, b) => String(a[key]).localeCompare(String(b[key])));
    state[field] = rows;
  }
  const order: string[] = meta.roomOrder ?? [];
  (state.rooms as { id: string }[]).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return state as unknown as HomeState;
}

export async function saveState(state: HomeState): Promise<void> {
  if (!db) {
    mkdirSync(".data", { recursive: true });
    writeFileSync(`${FILE}.tmp`, JSON.stringify(state));
    renameSync(`${FILE}.tmp`, FILE);
    return;
  }
  const changes: { path: string; data: object | null; json: string }[] = [];
  const live = new Set<string>();
  for (const [field, name, key] of COLLECTIONS)
    for (const row of state[field] as unknown as Record<string, string>[]) {
      const path = `${name}/${docId(row[key]!)}`;
      const json = JSON.stringify(row);
      live.add(path);
      if (written.get(path) !== json) changes.push({ path, data: { ...JSON.parse(json), homeId: config.homeId }, json });
    }
  for (const path of written.keys()) if (!live.has(path)) changes.push({ path, data: null, json: "" });
  for (let i = 0; i < changes.length; i += 400) {
    const batch = db.batch();
    const chunk = changes.slice(i, i + 400);
    for (const c of chunk) c.data ? batch.set(db.doc(c.path), c.data) : batch.delete(db.doc(c.path));
    await batch.commit();
    for (const c of chunk) c.data ? written.set(c.path, c.json) : written.delete(c.path);
  }
  await db.collection("homes").doc(config.homeId).set({ alarm: state.alarm, emergency: state.emergency, home: state.home ?? null, roomOrder: state.rooms.map((r) => r.id) });
}
