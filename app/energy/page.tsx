"use client";
import { useState } from "react";
import { EnergyChart } from "@/components/charts";
import { Shell } from "@/components/shell";
import { Card, Count, Stagger } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { DEMO } from "@/lib/client/env";

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const RANGES = { day: ["Daily", 1], week: ["Weekly", 7], month: ["Monthly", 30] } as const;

function Energy() {
  const { state } = useHome();
  const [range, setRange] = useState<keyof typeof RANGES>("week");
  const [table, setTable] = useState(false);
  if (!state) return null;
  if (!state.energy.length) return <div className="glass p-6">No energy readings yet. They appear once devices have been running for a few minutes.</div>;
  const days = state.energy.slice(-RANGES[range][1]);
  const single = days.length === 1;
  const labels = single ? days[0]!.hours.map((_, h) => `${h}:00`) : days.map((d) => d.date.slice(5));
  const used = single ? days[0]!.hours : days.map((d) => sum(d.hours));
  const solar = single ? days[0]!.solarHours : days.map((d) => sum(d.solarHours));
  const covered = sum(used.map((u, i) => Math.min(u, solar[i]!)));
  const by: Record<string, number> = {};
  for (const d of days) for (const [id, v] of Object.entries(d.byDevice)) by[id] = (by[id] ?? 0) + v;
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const stats = [["Used", sum(used), " kWh"], ["Solar generated", sum(solar), " kWh"], ["Covered by solar", sum(used) ? (covered / sum(used)) * 100 : 0, "%"]] as const;

  return (
    <Stagger className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Time range">
        {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((k) => <button key={k} aria-pressed={range === k} className={`btn ${range === k ? "btn-primary" : ""}`} onClick={() => setRange(k)}>{RANGES[k][0]}</button>)}
      </div>
      {DEMO && state.home?.sample !== false && <p className="text-sm text-muted">Demo data: history and solar output are samples.</p>}
      <div className="grid gap-3 sm:grid-cols-3">{stats.map(([label, v, unit]) => <Card key={label}><p className="text-sm text-muted">{label}</p><p className="font-display text-3xl font-semibold"><Count value={v} decimals={unit === "%" ? 0 : 1} />{unit}</p></Card>)}</div>
      <Card title="Consumption and solar (kWh)" action={<button className="text-sm font-semibold text-accent" onClick={() => setTable(!table)}>{table ? "Show chart" : "Show table"}</button>}>
        {table ? (
          <div className="max-h-80 overflow-auto"><table className="w-full text-right text-sm tabular-nums"><thead><tr><th className="text-left">{single ? "Hour" : "Date"}</th><th>Used</th><th>Solar</th></tr></thead><tbody>{labels.map((l, i) => <tr key={l} className="border-t border-line"><td className="py-1 text-left">{l}</td><td>{used[i]!.toFixed(2)}</td><td>{solar[i]!.toFixed(2)}</td></tr>)}</tbody></table></div>
        ) : <EnergyChart key={range} kind={single ? "line" : "bar"} labels={labels} series={[{ label: "Used", data: used, token: "--use" }, { label: "Solar", data: solar, token: "--solar" }]} height={320} />}
      </Card>
      <Card title="Highest consuming devices (kWh)">
        <EnergyChart kind="bar" horizontal labels={top.map(([id]) => state.devices.find((d) => d.id === id)?.name ?? "Removed device")} series={[{ label: "Used", data: top.map(([, v]) => v), token: "--use" }]} height={260} />
      </Card>
    </Stagger>
  );
}
export default function Page() { return <Shell title="Energy"><Energy /></Shell>; }
