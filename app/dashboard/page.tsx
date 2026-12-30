"use client";
import Link from "next/link";
import { EnergyChart } from "@/components/charts";
import { DeviceCard, isActive } from "@/components/device-card";
import { FloorPlan } from "@/components/floorplan";
import { Shell } from "@/components/shell";
import { Card, Count, Stagger } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { livePower } from "@/lib/core/engine";

function Overview() {
  const { state, role, send } = useHome();
  if (!state) return null;
  const { devices } = state;
  const thermo = devices.find((d) => d.type === "thermostat");
  const unlocked = devices.filter((d) => d.type === "lock" && !d.state.locked).length;
  const today = state.energy.at(-1);
  const stats = [
    { label: "Active devices", value: devices.filter((d) => d.online && d.type !== "sensor" && d.type !== "lock" && isActive(d)).length, note: `of ${devices.length}`, unit: "" },
    { label: "Indoor temperature", missing: !thermo?.online, value: thermo?.state.temperature ?? 0, decimals: 1, unit: "°C", note: thermo ? (thermo.online ? `set to ${thermo.state.target}°C` : "No reading yet") : "No thermostat" },
    ...(role === "guest" ? [] : [
      { label: "Power right now", value: livePower(state), unit: " W", note: `${(today?.hours.reduce((a, b) => a + b, 0) ?? 0).toFixed(1)} kWh today` },
      { label: "Unlocked doors", value: unlocked, unit: "", note: `Alarm ${state.alarm}`, bad: unlocked > 0 },
    ]),
  ];
  const quick = devices.filter((d) => ["light-living", "lock-front", "ac-bed", "plug-kitchen", "speaker-living", "lock-garage"].includes(d.id));

  return (
    <Stagger className="space-y-5">
      {!state.home && role === "owner" && (
        <Card><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">This is a sample home</h2><p className="text-sm text-muted">Set up your own rooms and devices when you're ready.</p></div><Link href="/setup" className="btn btn-primary">Set up my home</Link></div></Card>
      )}
      {!devices.length && role === "owner" && (
        <Card><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm">No devices yet. Add your first one to a room.</p><Link href="/rooms" className="btn btn-primary">Add a device</Link></div></Card>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => <Card key={s.label}><p className="text-sm text-muted">{s.label}</p><p className={`my-1 font-display text-3xl font-semibold ${"bad" in s && s.bad ? "text-bad" : ""}`}>{"missing" in s && s.missing ? "–" : <><Count value={s.value} decimals={s.decimals} />{s.unit}</>}</p><p className="text-xs text-muted">{s.note}</p></Card>)}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Card title="Your home" action={<Link href="/rooms" className="text-sm font-semibold text-accent">Manage rooms</Link>}>
          <div className="mx-auto max-w-xl"><FloorPlan devices={devices} rooms={state.rooms} onToggle={(roomId, on) => devices.filter((d) => d.roomId === roomId && d.type === "light").forEach((d) => send({ type: "device.set", id: d.id, patch: { on } }))} /></div>
        </Card>
        <div className="min-w-0 space-y-5">
          {role !== "guest" && (
            <Card title="Scenes">
              <div className="grid grid-cols-2 gap-2">{state.automations.slice(0, 4).map((a) => <button key={a.id} className="btn" onClick={() => send({ type: "scene.run", id: a.id })}>{a.name}</button>)}</div>
            </Card>
          )}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">{(quick.length ? quick : devices.slice(0, 6)).map((d) => <DeviceCard key={d.id} device={d} compact />)}</div>
        </div>
      </div>
      {today && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Energy today"><EnergyChart kind="line" labels={today.hours.map((_, h) => `${h}:00`)} series={[{ label: "Used", data: today.hours, token: "--use" }, { label: "Solar", data: today.solarHours, token: "--solar" }]} height={220} /></Card>
          <Card title="Recent activity" action={<Link href="/security" className="text-sm font-semibold text-accent">Security</Link>}>
            <ul className="space-y-3">{state.logs.slice(0, 5).map((l) => <li key={l.id} className="flex justify-between gap-3 text-sm"><span className={l.level === "info" ? "" : "font-bold text-bad"}>{l.message}</span><time className="shrink-0 text-muted">{new Date(l.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time></li>)}</ul>
          </Card>
        </div>
      )}
    </Stagger>
  );
}
export default function Page() { return <Shell title="Home"><Overview /></Shell>; }
