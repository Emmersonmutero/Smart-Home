import { livePower } from "./engine";
import type { Automation, Command, HomeState } from "./types";

export interface Reply { text: string; commands: Command[]; confirm?: boolean }

/** Offline, rule-based intent parser shared by chat and voice. */
export function ask(input: string, state: HomeState): Reply {
  const q = input.toLowerCase().replace(/[^a-z0-9% ]/g, " ").replace(/\s+/g, " ").trim();
  const room = state.rooms.find((r) => q.includes(r.name.toLowerCase()) || q.includes(r.name.toLowerCase().split(" ")[0]!));
  const where = room ? ` in the ${room.name.toLowerCase()}` : "";
  const pick = (type: string) => state.devices.filter((d) => d.type === type && (!room || d.roomId === room.id));
  const set = (ids: typeof state.devices, patch: object): Command[] => ids.map((d) => ({ type: "device.set", id: d.id, patch }));
  const reply = (text: string, commands: Command[] = [], confirm = false): Reply => ({ text, commands, confirm });
  const none = (what: string) => reply(`I don't see any ${what}${where}.`);
  const num = q.match(/\b(\d{1,3})\b/)?.[1];

  // Questions come first so "are the doors locked" never changes anything.
  if (/^(is|are|what|how|which|did)\b/.test(q)) {
    if (/door|lock/.test(q)) {
      const open = pick("lock").filter((d) => !d.state.locked);
      const unknown = pick("lock").filter((d) => !d.online);
      if (unknown.length && !open.length) return reply(`I can't confirm ${unknown.map((d) => d.name).join(", ")}: no connection.`);
      if (!pick("lock").length) return none("locks");
      return reply(open.length ? `Unlocked: ${open.map((d) => d.name).join(", ")}.` : `All doors${where} are locked.`);
    }
    if (/energy|power|using|usage|consum/.test(q)) {
      const today = state.energy.at(-1)?.hours.reduce((a, b) => a + b, 0) ?? 0;
      return reply(`The home is drawing ${Math.round(livePower(state))} W now and has used ${today.toFixed(1)} kWh today.`);
    }
    if (/temp|warm|cold|hot/.test(q)) {
      const t = state.devices.find((d) => d.type === "thermostat");
      return reply(t ? `It's ${t.state.temperature?.toFixed(1)}°C indoors, set to ${t.state.target}°C.` : "No thermostat is connected.");
    }
    if (/light|on\b/.test(q)) {
      const on = state.devices.filter((d) => d.state.on && d.type !== "camera" && d.type !== "thermostat" && (!room || d.roomId === room.id));
      return reply(on.length ? `On${where}: ${on.map((d) => d.name).join(", ")}.` : `Nothing is on${where}.`);
    }
  }
  if (/\b(don t|do not|never)\b/.test(q)) return reply("Okay, I won't change anything.");

  const scene = state.automations.find((a) => q.includes(a.name.toLowerCase())) ??
    state.automations.find((a) =>
      (a.id === "morning" && /good morning/.test(q)) || (a.id === "night" && /good night|bedtime/.test(q)) ||
      (a.id === "away" && /leaving|away mode/.test(q)) || (a.id === "vacation" && /vacation|holiday/.test(q)));
  if (scene) return reply(`Running ${scene.name.toLowerCase()}.`, [{ type: "scene.run", id: scene.id }]);

  if (/\bdisarm\b/.test(q)) return reply("Disarm the alarm?", [{ type: "alarm.set", mode: "disarmed" }], true);
  if (/\barm\b/.test(q)) return reply("Arming the alarm.", [{ type: "alarm.set", mode: /home|stay/.test(q) ? "home" : "away" }]);
  if (/\bunlock\b/.test(q)) {
    const locks = pick("lock").filter((d) => !/garage|front/.test(q) || q.includes(d.name.toLowerCase().split(" ")[0]!));
    return locks.length ? reply(`Unlock ${locks.map((d) => d.name).join(" and ")}?`, set(locks, { locked: false }), true) : none("locks");
  }
  if (/\block\b/.test(q)) return pick("lock").length ? reply(`Locking doors${where}.`, set(pick("lock"), { locked: true })) : none("locks");
  if (/curtain|blind/.test(q)) {
    const position = num ? Number(num) : /close|shut/.test(q) ? 0 : 100;
    return pick("curtain").length ? reply(`Curtains${where} going to ${position}% open.`, set(pick("curtain"), { position })) : none("curtains");
  }
  if (/temperature|degrees|thermostat/.test(q) && num) {
    const target = Math.min(30, Math.max(16, Number(num)));
    return reply(`Setting the temperature to ${target}°C.`, set([...pick("thermostat"), ...pick("ac")], { target }));
  }
  if (/\bdim\b|brightness|bright/.test(q)) {
    const brightness = num ? Math.min(100, Number(num)) : /\bdim\b/.test(q) ? 30 : 100;
    return pick("light").length ? reply(`Lights${where} at ${brightness}%.`, set(pick("light"), { on: brightness > 0, brightness })) : none("lights");
  }
  const power = /\b(off|stop)\b/.test(q) ? false : /\b(on|start|play)\b/.test(q) ? true : undefined;
  if (power !== undefined) {
    if (/everything|all devices/.test(q) && !power)
      return reply(`Turning everything off${where}.`, set(["light", "ac", "plug", "speaker"].flatMap(pick), { on: false }));
    const types: [RegExp, string][] = [[/light|lamp/, "light"], [/\bac\b|air con/, "ac"], [/plug|coffee|charger/, "plug"], [/speaker|music/, "speaker"], [/camera/, "camera"]];
    const hit = types.find(([re]) => re.test(q));
    if (hit) {
      let found = pick(hit[1]);
      if (/coffee|charger/.test(q)) found = found.filter((d) => q.split(" ").some((w) => w.length > 3 && d.name.toLowerCase().includes(w)));
      return found.length ? reply(`${hit[1] === "ac" ? "AC" : found.length > 1 ? `${found.length} ${hit[1]}s` : found[0]!.name} ${power ? "on" : "off"}${where}.`, set(found, { on: power })) : none(`${hit[1]}s`);
    }
  }
  return reply("Try “turn off the kitchen lights”, “set temperature to 22”, “lock the doors” or “good night”.");
}

export function suggestions(state: HomeState, hour = new Date().getHours()): { text: string; prompt: string }[] {
  const out: { text: string; prompt: string }[] = [];
  const unlocked = state.devices.filter((d) => d.type === "lock" && !d.state.locked);
  if (unlocked.length) out.push({ text: `${unlocked.length} door${unlocked.length > 1 ? "s are" : " is"} unlocked.`, prompt: "lock the doors" });
  if ((hour >= 22 || hour < 5) && state.alarm === "disarmed") out.push({ text: "It's late and the alarm is off.", prompt: "good night" });
  const lit = state.devices.filter((d) => d.type === "light" && d.state.on);
  if (hour >= 8 && hour < 17 && lit.length) out.push({ text: `${lit.length} lights are on in daylight.`, prompt: "turn off all lights" });
  if (state.devices.some((d) => d.type === "ac" && d.state.on && (d.state.target ?? 24) < 22)) out.push({ text: "Raising the AC to 24°C would cut its energy use.", prompt: "set temperature to 24" });
  return out;
}

export function recommendations(state: HomeState): Automation[] {
  const have = new Set(state.automations.map((a) => a.id));
  const all: Automation[] = [
    { id: "rec-heat", name: "Cool down on hot days", description: "Turn on the AC when indoors goes above 27°C.", enabled: true, trigger: { type: "temperature", above: 27 }, actions: [{ deviceType: "ac", patch: { on: true, target: 23, mode: "cool" } }] },
    { id: "rec-porch", name: "Porch light on motion", description: "Light the garden when its sensor sees movement.", enabled: true, trigger: { type: "motion", roomId: "garden" }, actions: [{ deviceType: "light", roomId: "garden", patch: { on: true, brightness: 100 } }] },
    { id: "rec-solar", name: "Charge on solar", description: "Run the garage charger at midday when solar output peaks.", enabled: true, trigger: { type: "time", at: "12:00" }, actions: [{ deviceType: "plug", roomId: "garage", patch: { on: true } }] },
  ];
  return all.filter((a) => !have.has(a.id));
}
