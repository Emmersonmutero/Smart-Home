import assert from "node:assert/strict";
import { test } from "node:test";
import { ask } from "../lib/core/assistant";
import { applyReport, execute, meter, runClock, visibleState } from "../lib/core/engine";
import { seedState } from "../lib/core/seed";

const owner = { name: "O", role: "owner" as const };
const guest = { name: "G", role: "guest" as const };

test("values are clamped and unknown fields dropped", () => {
  const r = execute(seedState(), { type: "device.set", id: "light-living", patch: { brightness: 900, locked: false } }, owner);
  assert.deepEqual(r.writes, [{ id: "light-living", patch: { brightness: 100 } }]);
});

test("guests cannot unlock doors, arm the alarm or see cameras", () => {
  const s = seedState();
  assert.ok(execute(s, { type: "device.set", id: "lock-front", patch: { locked: false } }, guest).error);
  assert.ok(execute(s, { type: "alarm.set", mode: "disarmed" }, guest).error);
  assert.ok(!visibleState(s, "guest").devices.some((d) => d.type === "camera" || d.type === "lock"));
});

test("motion while away raises a critical alert", () => {
  const s = { ...seedState(), alarm: "away" as const };
  const r = applyReport(s, "motion-living", { motion: true });
  assert.equal(r.state.notifications[0]!.level, "critical");
});

test("night mode locks doors and runs on schedule", () => {
  const r = runClock(seedState(), new Date(2026, 0, 1, 22, 30));
  assert.equal(r.state.alarm, "home");
  assert.ok(r.writes.some((w) => w.id === "lock-front" && w.patch.locked));
});

test("emergency mode lights the home but never unlocks doors", () => {
  const r = execute(seedState(), { type: "emergency.set", active: true }, owner);
  assert.ok(r.writes.every((w) => w.patch.locked === undefined));
});

test("assistant: questions change nothing, unlock needs confirmation", () => {
  const s = seedState();
  assert.equal(ask("are the doors locked?", s).commands.length, 0);
  assert.equal(ask("unlock the front door", s).confirm, true);
  assert.equal(ask("unlock the front door", s).commands.length, 1);
  assert.equal(ask("turn off the kitchen lights", s).commands.length, 1);
  assert.equal(ask("don't turn off the lights", s).commands.length, 0);
});

test("metering accumulates energy for today", () => {
  const now = new Date();
  const s = seedState(now);
  const after = meter(s, 3600, now);
  assert.ok(after.energy.at(-1)!.hours[now.getHours()]! > s.energy.at(-1)!.hours[now.getHours()]!);
});

test("owner can set up an empty home once", () => {
  const cmd = { type: "home.setup" as const, name: "Moyo home", rooms: ["Kitchen", "Study"], keepSamples: false };
  assert.ok(execute(seedState(), cmd, { name: "F", role: "family" }).error);
  const r = execute(seedState(), cmd, owner);
  assert.equal(r.state.devices.length, 0);
  assert.deepEqual(r.state.rooms.map((x) => x.name), ["Kitchen", "Study"]);
  assert.equal(r.state.rooms[0]!.id, "kitchen");
  assert.ok(r.state.automations.every((a) => !a.enabled));
  assert.ok(execute(r.state, cmd, owner).error);
});

test("a room with devices cannot be removed", () => {
  assert.ok(execute(seedState(), { type: "room.remove", id: "kitchen" }, owner).error);
});

test("an unreachable lock is never reported as locked", () => {
  const s = seedState();
  s.devices = s.devices.map((d) => (d.type === "lock" ? { ...d, online: false } : d));
  assert.match(ask("are the doors locked?", s).text, /can't confirm/);
});
