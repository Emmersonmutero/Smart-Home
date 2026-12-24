"use client";
import { useState } from "react";
import { DeviceCard } from "@/components/device-card";
import { Shell } from "@/components/shell";
import { Stagger } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { DEVICE_DEFAULTS } from "@/lib/core/seed";
import type { DeviceType } from "@/lib/core/types";

function Devices() {
  const { state } = useHome();
  const [filter, setFilter] = useState<DeviceType | "all">("all");
  if (!state) return null;
  const types = [...new Set(state.devices.map((d) => d.type))];
  const list = state.devices.filter((d) => filter === "all" || d.type === filter);
  return (
    <>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by type">
        {(["all", ...types] as const).map((t) => <button key={t} aria-pressed={filter === t} onClick={() => setFilter(t)} className={`btn shrink-0 ${filter === t ? "btn-primary" : ""}`}>{t === "all" ? "All" : DEVICE_DEFAULTS[t].label}</button>)}
      </div>
      <Stagger key={filter} className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((d) => <DeviceCard key={d.id} device={d} />)}</Stagger>
    </>
  );
}
export default function Page() { return <Shell title="Devices"><Devices /></Shell>; }
