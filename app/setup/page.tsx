"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { Card } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { DEFAULT_ROOMS } from "@/lib/core/seed";

function Setup() {
  const { state, role, send, toast } = useHome();
  const router = useRouter();
  const [name, setName] = useState("");
  const [options, setOptions] = useState<string[]>(DEFAULT_ROOMS.map(([, n]) => n));
  const [rooms, setRooms] = useState<string[]>(["Living room", "Bedroom", "Kitchen"]);
  const [custom, setCustom] = useState("");
  const [keep, setKeep] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!state) return null;
  if (role !== "owner") return <div className="glass p-6">Only the home owner can set up the home.</div>;
  if (state.home) return <div className="glass p-6"><p className="mb-3">{state.home.name} is set up.</p><Link href="/rooms" className="btn btn-primary">Manage rooms and devices</Link></div>;

  const addRoom = () => {
    const room = custom.trim();
    if (!room) return;
    const existing = options.find((o) => o.toLowerCase() === room.toLowerCase());
    if (!existing) setOptions([...options, room]);
    if (!rooms.includes(existing ?? room)) setRooms([...rooms, existing ?? room]);
    setCustom("");
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ordered = options.filter((o) => rooms.includes(o));
    if (await send({ type: "home.setup", name, rooms: ordered, keepSamples: keep })) {
      toast(`${name.trim()} is ready`);
      router.push(keep ? "/dashboard" : "/rooms");
    } else setBusy(false);
  };

  return (
    <form onSubmit={submit} className="max-w-xl space-y-4">
      <Card title="What is your home called?">
        <input className="field" aria-label="Home name" placeholder="e.g. Moyo family home" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
      </Card>
      <Card title="Which rooms do you have?">
        <div className="grid grid-cols-2 gap-2">{options.map((o) => <label key={o} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={rooms.includes(o)} onChange={(e) => setRooms(e.target.checked ? [...rooms, o] : rooms.filter((r) => r !== o))} />{o}</label>)}</div>
        <div className="mt-4 flex gap-2">
          <input className="field" aria-label="Another room" placeholder="Another room" maxLength={24} value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addRoom(); } }} />
          <button type="button" className="btn shrink-0" onClick={addRoom}>Add</button>
        </div>
      </Card>
      <Card title="Devices">
        <label className="flex items-start gap-2 text-sm"><input type="radio" name="devices" checked={!keep} onChange={() => setKeep(false)} className="mt-1" />Start empty and add my own</label>
        <label className="mt-2 flex items-start gap-2 text-sm"><input type="radio" name="devices" checked={keep} onChange={() => setKeep(true)} className="mt-1" />Keep the sample devices in the rooms I picked</label>
      </Card>
      <p className="text-sm text-muted">This replaces the sample home. {keep ? "" : "Sample devices and history are removed, and scheduled scenes start switched off."}</p>
      <button className="btn btn-primary" disabled={busy || !rooms.length || !name.trim()}>Create my home</button>
    </form>
  );
}
export default function Page() { return <Shell title="Set up your home"><Setup /></Shell>; }
