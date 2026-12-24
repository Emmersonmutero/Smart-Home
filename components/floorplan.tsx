"use client";
import { useId } from "react";
import type { Device } from "@/lib/core/types";

/** Plan geometry for the five built-in rooms. */
const PLAN = [
  { id: "living", name: "Living room", x: 10, y: 10, w: 230, h: 170 },
  { id: "kitchen", name: "Kitchen", x: 244, y: 10, w: 146, h: 170 },
  { id: "bedroom", name: "Bedroom", x: 10, y: 184, w: 190, h: 126 },
  { id: "garage", name: "Garage", x: 204, y: 184, w: 186, h: 126 },
  { id: "garden", name: "Garden", x: 10, y: 322, w: 380, h: 78 },
];

/** A live plan of the house: rooms glow with the real state of their lights. Tap a room to switch them. */
export function FloorPlan({ devices, onToggle, disabled }: { devices: Device[]; onToggle: (roomId: string, on: boolean) => void; disabled?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const lampId = `lamp-${uid}`;
  return (
    <svg viewBox="0 0 400 410" className="w-full select-none" role="group" aria-label="Floor plan. Press a room to switch its lights.">
      <defs>
        <radialGradient id={lampId}><stop offset="0" stopColor="#ffb45c" stopOpacity=".85" /><stop offset=".55" stopColor="#ff9a3d" stopOpacity=".3" /><stop offset="1" stopColor="#ff9a3d" stopOpacity="0" /></radialGradient>
      </defs>
      {PLAN.map((r) => {
        const here = devices.filter((d) => d.roomId === r.id);
        const lights = here.filter((d) => d.type === "light");
        const lit = lights.filter((d) => d.state.on);
        const glow = lit.length ? 0.25 + 0.75 * Math.max(...lit.map((d) => (d.state.brightness ?? 100) / 100)) : 0;
        const notes = [
          here.some((d) => d.type === "lock" && !d.state.locked) && "Unlocked",
          here.some((d) => d.state.motion) && "Motion",
          here.some((d) => d.type === "ac" && d.state.on) && "Cooling",
        ].filter(Boolean).join(", ");
        const toggle = () => !disabled && lights.length && onToggle(r.id, !lit.length);
        const clipId = `clip-${uid}-${r.id}`;
        return (
          <g key={r.id} data-room={r.id} role="button" tabIndex={lights.length ? 0 : -1} aria-pressed={lit.length > 0} aria-label={`${r.name}, lights ${lit.length ? "on" : "off"}`}
            className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-accent" onClick={toggle}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}>
            <clipPath id={clipId}><rect x={r.x} y={r.y} width={r.w} height={r.h} rx="14" /></clipPath>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="14" fill="var(--glass)" stroke={lit.length ? "var(--lamp)" : "var(--line)"} strokeWidth="1.5" />
            <ellipse className="roomglow" clipPath={`url(#${clipId})`} cx={r.x + r.w / 2} cy={r.y + r.h / 2} rx={r.w * 0.65} ry={r.h * 0.75} fill={`url(#${lampId})`} opacity={glow} />
            <circle cx={r.x + r.w / 2} cy={r.y + r.h / 2 + 8} r="5" fill={lit.length ? "#fff4e0" : "var(--muted)"} />
            <text x={r.x + 14} y={r.y + 26} fill="var(--ink)" fontSize="14" fontWeight="700">{r.name}</text>
            {notes && <text x={r.x + 14} y={r.y + r.h - 12} fill="var(--ink)" fontSize="12">{notes}</text>}
          </g>
        );
      })}
    </svg>
  );
}
