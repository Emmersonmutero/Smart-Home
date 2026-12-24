"use client";
import { Siren } from "lucide-react";
import { useState } from "react";
import { DeviceCard } from "@/components/device-card";
import { Shell } from "@/components/shell";
import { Card, Modal, Stagger } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import type { AlarmMode, DeviceType } from "@/lib/core/types";

function Security() {
  const { state, send } = useHome();
  const [confirm, setConfirm] = useState<"emergency" | "disarm" | null>(null);
  if (!state) return null;
  const of = (t: DeviceType) => state.devices.filter((d) => d.type === t);
  const arm = (mode: AlarmMode) => (mode === "disarmed" ? setConfirm("disarm") : send({ type: "alarm.set", mode }));
  return (
    <Stagger className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card title="Alarm">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Alarm mode">
            {([["disarmed", "Disarmed"], ["home", "Armed, at home"], ["away", "Armed, away"]] as const).map(([m, label]) => <button key={m} aria-pressed={state.alarm === m} className={`btn flex-1 ${state.alarm === m ? "btn-primary" : ""}`} onClick={() => state.alarm !== m && arm(m)}>{label}</button>)}
          </div>
          <p className="mt-3 text-sm text-muted">At home watches the garage and garden. Away watches every motion sensor.</p>
        </Card>
        <Card title="Emergency">
          <button className="btn btn-danger w-full !py-3" onClick={() => setConfirm("emergency")} disabled={state.emergency}><Siren size={18} />{state.emergency ? "Emergency mode is on" : "Start emergency mode"}</button>
          <p className="mt-3 text-sm text-muted">Turns on lights and recording and alerts the household. It does not call emergency services.</p>
        </Card>
      </div>
      <h2 className="text-lg font-semibold">Cameras</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">{of("camera").map((d) => <DeviceCard key={d.id} device={d} />)}</div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-3"><h2 className="text-lg font-semibold">Door locks</h2>{of("lock").map((d) => <DeviceCard key={d.id} device={d} compact />)}</div>
        <div className="space-y-3"><h2 className="text-lg font-semibold">Motion sensors</h2>{of("sensor").map((d) => <DeviceCard key={d.id} device={d} compact />)}</div>
      </div>
      <Card title="Security log">
        <ul className="max-h-80 space-y-2 overflow-y-auto">{state.logs.map((l) => <li key={l.id} className="flex flex-wrap justify-between gap-2 border-b border-line pb-2 text-sm"><span className={l.level === "critical" ? "font-bold text-bad" : ""}>{l.level !== "info" && `${l.level === "critical" ? "Critical" : "Warning"}: `}{l.message}</span><span className="text-muted">{l.actor}, {new Date(l.at).toLocaleString()}</span></li>)}</ul>
      </Card>
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === "disarm" ? "Disarm the alarm?" : "Start emergency mode?"}>
        <p className="mb-5 text-muted">{confirm === "disarm" ? "Motion will no longer raise alerts." : "Everyone in the household with alerts on will be notified."}</p>
        <div className="flex justify-end gap-2"><button className="btn" onClick={() => setConfirm(null)}>Cancel</button><button className="btn btn-danger" onClick={() => { send(confirm === "disarm" ? { type: "alarm.set", mode: "disarmed" } : { type: "emergency.set", active: true }); setConfirm(null); }}>{confirm === "disarm" ? "Disarm" : "Start"}</button></div>
      </Modal>
    </Stagger>
  );
}
export default function Page() { return <Shell title="Security"><Security /></Shell>; }
