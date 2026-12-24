"use client";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { Card, Modal, Stagger, Toggle } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { uid } from "@/lib/core/engine";
import { DEVICE_DEFAULTS } from "@/lib/core/seed";
import type { Automation, DeviceState, DeviceType, Trigger } from "@/lib/core/types";

const describe = (t: Trigger, room: (id: string) => string) =>
  t.type === "manual" ? "Run by hand" : t.type === "time" ? `Every day at ${t.at}` : t.type === "motion" ? `Motion in ${room(t.roomId)}` : `Indoors above ${t.above}°C`;
const ACTIONS: [string, DeviceType, DeviceState][] = [
  ["Lights on", "light", { on: true }], ["Lights off", "light", { on: false }], ["AC on", "ac", { on: true }], ["AC off", "ac", { on: false }],
  ["Lock doors", "lock", { locked: true }], ["Open curtains", "curtain", { position: 100 }], ["Close curtains", "curtain", { position: 0 }],
  ["Plugs on", "plug", { on: true }], ["Plugs off", "plug", { on: false }], ["Cameras record", "camera", { on: true, recording: true }],
];

function Automations() {
  const { state, send } = useHome();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Trigger["type"]>("time");
  const [at, setAt] = useState("07:00");
  const [room, setRoom] = useState("living");
  const [above, setAbove] = useState(27);
  const [picked, setPicked] = useState<string[]>([]);
  if (!state) return null;
  const roomName = (id: string) => state.rooms.find((r) => r.id === id)?.name ?? "a room";

  const create = async () => {
    const trigger: Trigger = kind === "time" ? { type: kind, at } : kind === "motion" ? { type: kind, roomId: room } : kind === "temperature" ? { type: kind, above } : { type: "manual" };
    const chosen = ACTIONS.filter(([l]) => picked.includes(l));
    const automation: Automation = { id: uid(), name, description: chosen.map(([l]) => l).join(", "), enabled: true, trigger, actions: chosen.map(([, deviceType, patch]) => ({ deviceType, patch, ...(kind === "motion" && deviceType === "light" && { roomId: room }) })) };
    if (await send({ type: "automation.save", automation })) { setOpen(false); setName(""); setPicked([]); }
  };

  return (
    <>
      <button className="btn btn-primary mb-5" onClick={() => setOpen(true)}>New automation</button>
      <Stagger className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {state.automations.map((a) => (
          <Card key={a.id} title={a.name} action={<Toggle label={`Enable ${a.name} trigger`} on={a.enabled} onChange={(enabled) => send({ type: "automation.save", automation: { ...a, enabled } })} />}>
            <p className="text-sm text-muted">{a.description}</p>
            <p className="my-3 text-sm font-semibold">{describe(a.trigger, roomName)}{!a.enabled && " (paused)"}</p>
            <ul className="mb-4 flex flex-wrap gap-1.5">{[...new Set(a.actions.map((x) => DEVICE_DEFAULTS[x.deviceType].label))].map((l) => <li key={l} className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">{l}</li>)}</ul>
            <div className="flex items-center justify-between gap-2">
              <button className="btn" onClick={() => send({ type: "scene.run", id: a.id })}>Run now</button>
              <span className="text-xs text-muted">{a.lastRun ? `Last ran ${new Date(a.lastRun).toLocaleTimeString()}` : "Not run yet"}</span>
              <button className="text-xs text-muted hover:text-bad" onClick={() => window.confirm(`Delete ${a.name}?`) && send({ type: "automation.remove", id: a.id })}>Delete</button>
            </div>
          </Card>
        ))}
      </Stagger>
      <Modal open={open} onClose={() => setOpen(false)} title="New automation">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create(); }}>
          <input className="field" placeholder="Name" aria-label="Name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
          <select className="field" aria-label="Trigger" value={kind} onChange={(e) => setKind(e.target.value as Trigger["type"])}><option value="time">At a time</option><option value="motion">When motion is seen</option><option value="temperature">When it gets hot</option><option value="manual">Only when I run it</option></select>
          {kind === "time" && <input type="time" className="field" aria-label="Time" required value={at} onChange={(e) => setAt(e.target.value)} />}
          {kind === "motion" && <select className="field" aria-label="Room" value={room} onChange={(e) => setRoom(e.target.value)}>{state.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>}
          {kind === "temperature" && <input type="number" className="field" aria-label="Temperature in °C" min={16} max={40} required value={above} onChange={(e) => setAbove(Number(e.target.value))} />}
          <fieldset className="grid grid-cols-2 gap-2 text-sm"><legend className="mb-2 text-muted">Then do this</legend>{ACTIONS.map(([l]) => <label key={l} className="flex items-center gap-2"><input type="checkbox" checked={picked.includes(l)} onChange={(e) => setPicked(e.target.checked ? [...picked, l] : picked.filter((x) => x !== l))} />{l}</label>)}</fieldset>
          <button className="btn btn-primary w-full" disabled={!picked.length}>Save automation</button>
        </form>
      </Modal>
    </>
  );
}
export default function Page() { return <Shell title="Automations"><Automations /></Shell>; }
