"use client";
import { AirVent, Blinds, CalendarClock, Camera, Lightbulb, Lock, LockOpen, Plug, Radar, Speaker, Thermometer, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useHome } from "@/lib/client/home";
import type { Device, DeviceState, DeviceType } from "@/lib/core/types";
import { CameraFeed } from "./camera";
import { ConnectDetails } from "./connect";
import { Modal, Slider, Toggle } from "./ui";

export const ICONS: Record<DeviceType, typeof Plug> = { light: Lightbulb, ac: AirVent, thermostat: Thermometer, plug: Plug, camera: Camera, lock: Lock, speaker: Speaker, curtain: Blinds, sensor: Radar };

export const isActive = (d: Device) => !!(d.state.on || d.state.motion || d.state.locked === false || (d.state.position ?? 0) > 0);
export function summary(d: Device): string {
  const s = d.state;
  if (d.waiting) return "Waiting for device";
  if (!d.online) return "Offline";
  if (d.type === "lock") return s.locked ? "Locked" : "Unlocked";
  if (d.type === "curtain") return `${s.position}% open`;
  if (d.type === "sensor") return s.motion ? "Motion detected" : "No motion";
  if (d.type === "thermostat") return `${s.temperature?.toFixed(1)}°C now, set to ${s.target}°C`;
  if (!s.on) return "Off";
  if (d.type === "light") return `On at ${s.brightness}%`;
  if (d.type === "ac") return `${s.mode} to ${s.target}°C`;
  if (d.type === "speaker") return `Playing at ${s.volume}%`;
  if (d.type === "camera") return s.recording ? "Recording" : "Live";
  return `On, ${d.watts} W`;
}

export function DeviceCard({ device: d, compact }: { device: Device; compact?: boolean }) {
  const { send, role, state } = useHome();
  const [confirm, setConfirm] = useState(false);
  const [open, setOpen] = useState(false);
  const [connect, setConnect] = useState(false);
  const [time, setTime] = useState("18:00");
  const [on, setOn] = useState(true);
  const set = (patch: DeviceState) => send({ type: "device.set", id: d.id, patch });
  const Icon = d.type === "lock" && !d.state.locked ? LockOpen : ICONS[d.type];
  const active = d.online && isActive(d);
  const room = state?.rooms.find((r) => r.id === d.roomId)?.name;
  const off = !d.online;

  return (
    <article data-card className={`glass min-w-0 p-4 transition-shadow duration-500 ${active ? (d.type === "light" ? "shadow-[0_0_40px_-14px_var(--lamp)]" : "shadow-[0_0_40px_-18px_var(--accent)]") : ""}`}>
      <div className="flex items-start gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${active ? "bg-accent/20 text-accent" : "bg-ink/5 text-muted"}`}>
          <Icon size={20} style={d.type === "light" && d.state.on ? { color: d.state.color, filter: `drop-shadow(0 0 6px ${d.state.color})` } : undefined} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{d.name}</h3>
          <p className="truncate text-sm text-muted first-letter:uppercase">{summary(d)}</p>
          <p className="truncate text-xs text-muted">{room}{d.battery !== undefined && <span className={d.battery < 20 ? "text-bad" : ""}>, battery {d.battery}%</span>}</p>
        </div>
        {"on" in d.state && d.type !== "thermostat" && <Toggle label={`Power for ${d.name}`} on={!!d.state.on} disabled={off} onChange={(v) => set({ on: v })} />}
        {d.type === "lock" && <Toggle label={`Lock ${d.name}`} on={!!d.state.locked} disabled={off} onChange={(v) => (v ? set({ locked: true }) : setConfirm(true))} />}
      </div>

      {!compact && (
        <div className="mt-3 space-y-2">
          {d.type === "light" && (
            <div className="flex items-end gap-3">
              <div className="flex-1"><Slider label="Brightness" value={d.state.brightness ?? 0} min={1} disabled={off} onCommit={(v) => set({ brightness: v, on: true })} /></div>
              <input type="color" aria-label={`Colour of ${d.name}`} value={d.state.color} disabled={off} onChange={(e) => set({ color: e.target.value })} className="size-9 cursor-pointer rounded-lg bg-transparent" />
            </div>
          )}
          {(d.type === "ac" || d.type === "thermostat") && <Slider label="Temperature" unit="°C" min={16} max={30} value={d.state.target ?? 22} disabled={off} onCommit={(v) => set({ target: v })} />}
          {(d.type === "ac" || d.type === "thermostat") && (
            <div className="flex gap-2" role="group" aria-label="Mode">
              {(["cool", "heat", "auto"] as const).map((m) => <button key={m} aria-pressed={d.state.mode === m} onClick={() => set({ mode: m })} disabled={off} className={`btn flex-1 !py-1.5 capitalize ${d.state.mode === m ? "btn-primary" : ""}`}>{m}</button>)}
            </div>
          )}
          {d.type === "speaker" && <Slider label="Volume" value={d.state.volume ?? 0} disabled={off} onCommit={(v) => set({ volume: v })} />}
          {d.type === "curtain" && <Slider label="Open" value={d.state.position ?? 0} disabled={off} onCommit={(v) => set({ position: v })} />}
          {d.type === "camera" && (
            <>
              <CameraFeed device={d} />
              <label className="flex items-center justify-between text-sm">Record<Toggle label={`Record ${d.name}`} on={!!d.state.recording} disabled={off || !d.state.on} onChange={(v) => set({ recording: v })} /></label>
            </>
          )}
          <div className="flex items-center justify-between pt-1 text-xs text-muted">
            <span>Signal {d.signal}%</span>
            <span className="flex gap-3">
              {"on" in d.state && role !== "guest" && <button className="flex cursor-pointer items-center gap-1 hover:text-ink" onClick={() => setOpen(true)}><CalendarClock size={14} /> Schedules ({d.schedules.length})</button>}
              {role === "owner" && <button className="cursor-pointer hover:text-ink" onClick={() => setConnect(true)}>Connect</button>}
              {role === "owner" && <button className="cursor-pointer hover:text-bad" aria-label={`Remove ${d.name}`} onClick={() => window.confirm(`Remove ${d.name}?`) && send({ type: "device.remove", id: d.id })}><Trash2 size={14} /></button>}
            </span>
          </div>
        </div>
      )}

      <ConnectDetails device={connect ? d : null} onClose={() => setConnect(false)} />
      <Modal open={confirm} onClose={() => setConfirm(false)} title={`Unlock ${d.name}?`}>
        <p className="mb-5 text-muted">Anyone at this door will be able to open it.</p>
        <div className="flex justify-end gap-2"><button className="btn" onClick={() => setConfirm(false)}>Keep locked</button><button className="btn btn-danger" onClick={() => { set({ locked: false }); setConfirm(false); }}>Unlock</button></div>
      </Modal>
      <Modal open={open} onClose={() => setOpen(false)} title={`${d.name} schedules`}>
        <ul className="mb-4 space-y-2">
          {d.schedules.length === 0 && <li className="text-muted">No schedules yet. Add a time below.</li>}
          {d.schedules.map((s) => <li key={s.id} className="flex justify-between">Turn {s.on ? "on" : "off"} at {s.time}<button aria-label="Delete schedule" onClick={() => send({ type: "schedule.remove", id: d.id, scheduleId: s.id })}><X size={16} /></button></li>)}
        </ul>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send({ type: "schedule.add", id: d.id, time, on }); }}>
          <input type="time" required aria-label="Time" className="field" value={time} onChange={(e) => setTime(e.target.value)} />
          <select aria-label="Action" className="field" value={String(on)} onChange={(e) => setOn(e.target.value === "true")}><option value="true">Turn on</option><option value="false">Turn off</option></select>
          <button className="btn btn-primary">Add</button>
        </form>
      </Modal>
    </article>
  );
}
