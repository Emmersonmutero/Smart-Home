"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EnergyChart } from "@/components/charts";
import { Shell } from "@/components/shell";
import { Card, Count, Stagger } from "@/components/ui";
import { useAuth } from "@/lib/client/auth";
import { GATEWAY_URL } from "@/lib/client/env";
import { useHome } from "@/lib/client/home";
import { livePower } from "@/lib/core/engine";
import { DEVICE_DEFAULTS } from "@/lib/core/seed";

interface Member { id: string; email: string; role: string; expiresAt?: number | null }

function Admin() {
  const { token } = useAuth();
  const { state, role, send, toast } = useHome();
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [as, setAs] = useState("family");
  const [days, setDays] = useState(2);
  const api = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const res = await fetch(GATEWAY_URL + path, { method, headers: { authorization: `Bearer ${await token()}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }, [token]);
  const load = useCallback(() => api("/api/users").then(setMembers).catch(() => {}), [api]);
  useEffect(() => { if (GATEWAY_URL && role === "owner") void load(); }, [role, load]);
  const attempt = async (fn: () => Promise<unknown>, done: string) => {
    try { await fn(); toast(done); await load(); } catch (e) { toast((e as Error).message, "error"); }
  };
  if (!state) return null;
  if (role !== "owner") return <div className="glass p-6">Only the home owner can open the admin panel.</div>;
  const types = Object.entries(state.devices.reduce<Record<string, number>>((m, d) => ({ ...m, [d.type]: (m[d.type] ?? 0) + 1 }), {}));
  const days14 = state.energy.slice(-14);
  const unhealthy = state.devices.filter((d) => !d.online || (d.battery ?? 100) < 20 || d.signal < 40);

  return (
    <Stagger className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([["Devices", state.devices.length], ["Need attention", unhealthy.length], ["Automations", state.automations.length], ["Power now (W)", livePower(state)]] as const).map(([l, v]) => <Card key={l}><p className="text-sm text-muted">{l}</p><p className="font-display text-3xl font-semibold"><Count value={v} /></p></Card>)}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="People">
          {!GATEWAY_URL ? <p className="text-sm text-muted">Managing people needs the gateway. Run it and set NEXT_PUBLIC_GATEWAY_URL.</p> : (
            <>
              <ul className="mb-4 space-y-2 text-sm">
                {!members.length && <li className="text-muted">No one has been invited yet.</li>}
                {members.map((m) => <li key={m.id} className="flex justify-between gap-2"><span className="min-w-0 truncate">{m.email} ({m.role}{m.expiresAt ? `, until ${new Date(m.expiresAt).toLocaleDateString()}` : ""})</span><button className="text-bad" onClick={() => attempt(() => api(`/api/users/${encodeURIComponent(m.id)}`, "DELETE"), "Access removed")}>Remove</button></li>)}
              </ul>
              <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); void attempt(async () => { await api("/api/users", "POST", { email, role: as, days }); setEmail(""); }, "Invitation saved"); }}>
                <input type="email" required className="field" placeholder="Email" aria-label="Email to invite" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="flex gap-2">
                  <select className="field" aria-label="Role" value={as} onChange={(e) => setAs(e.target.value)}><option value="family">Family</option><option value="guest">Guest</option></select>
                  {as === "guest" && <input type="number" min={1} max={30} className="field !w-24" aria-label="Days of access" value={days} onChange={(e) => setDays(Number(e.target.value))} />}
                  <button className="btn btn-primary shrink-0">Invite</button>
                </div>
              </form>
              <p className="mt-2 text-xs text-muted">No email is sent. Ask them to register with this address.</p>
            </>
          )}
        </Card>
        <Card title="System control">
          <div className="grid gap-2">
            <button className="btn" onClick={() => GATEWAY_URL ? attempt(() => api("/api/system", "POST", { action: "all-off" }), "Everything is switching off") : state.devices.filter((d) => ["light", "ac", "plug", "speaker"].includes(d.type)).forEach((d) => send({ type: "device.set", id: d.id, patch: { on: false } }))}>Turn everything off</button>
            {GATEWAY_URL && <button className="btn" onClick={() => attempt(() => api("/api/system", "POST", { action: "test-alert" }), "Test alert sent")}>Send test alert</button>}
          </div>
          <h3 className="mb-2 mt-4 text-sm font-semibold">Device health</h3>
          <ul className="space-y-1 text-sm">{!unhealthy.length && <li className="text-muted">All devices are healthy.</li>}{unhealthy.map((d) => <li key={d.id} className="text-bad">{d.name}: {!d.online ? "offline" : d.signal < 40 ? "weak signal" : `battery ${d.battery}%`}</li>)}</ul>
        </Card>
      </div>
      <Card title="Devices" action={<Link href="/rooms" className="text-sm font-semibold text-accent">Add in Rooms</Link>}>
        <p className="mb-3 text-sm text-muted">{types.map(([t, n]) => `${DEVICE_DEFAULTS[t as keyof typeof DEVICE_DEFAULTS].label}: ${n}`).join(", ")}</p>
        <div className="max-h-72 overflow-auto"><table className="w-full text-left text-sm"><thead><tr className="text-muted"><th>Name</th><th>Room</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{state.devices.map((d) => <tr key={d.id} className="border-t border-line"><td className="py-2">{d.name}</td><td>{state.rooms.find((r) => r.id === d.roomId)?.name}</td><td>{d.online ? "Online" : "Offline"}</td><td className="text-right"><button className="text-bad" onClick={() => window.confirm(`Remove ${d.name}?`) && send({ type: "device.remove", id: d.id })}>Remove</button></td></tr>)}</tbody></table></div>
      </Card>
      {days14.length > 0 && <Card title="Energy, last 14 days (kWh)"><EnergyChart kind="bar" labels={days14.map((d) => d.date.slice(5))} series={[{ label: "Used", data: days14.map((d) => d.hours.reduce((a, b) => a + b, 0)), token: "--use" }]} /></Card>}
      <Card title="Security logs"><ul className="max-h-64 space-y-1 overflow-y-auto text-sm">{state.logs.map((l) => <li key={l.id}><span className="text-muted">{new Date(l.at).toLocaleString()}</span> {l.message} ({l.actor})</li>)}</ul></Card>
    </Stagger>
  );
}
export default function Page() { return <Shell title="Admin"><Admin /></Shell>; }
