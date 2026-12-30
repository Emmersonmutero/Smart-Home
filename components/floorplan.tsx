"use client";
import { useId } from "react";
import { DEFAULT_ROOMS } from "@/lib/core/seed";
import type { Device, Room } from "@/lib/core/types";

/** Plan geometry for the five built-in rooms. */
const PLAN = [
  { id: "living", name: "Living room", x: 10, y: 10, w: 230, h: 170 },
  { id: "kitchen", name: "Kitchen", x: 244, y: 10, w: 146, h: 170 },
  { id: "bedroom", name: "Bedroom", x: 10, y: 184, w: 190, h: 126 },
  { id: "garage", name: "Garage", x: 204, y: 184, w: 186, h: 126 },
  { id: "garden", name: "Garden", x: 10, y: 322, w: 380, h: 78 },
];

/** The drawn plan for the built-in rooms, otherwise a two-column grid of the home's own rooms. */
function layout(rooms?: Room[]) {
  const standard = !rooms || (rooms.length === DEFAULT_ROOMS.length && rooms.every((r) => DEFAULT_ROOMS.some(([id, name]) => r.id === id && r.name === name)));
  if (standard) return { height: 410, plan: PLAN };
  const plan = rooms.map((r, i) => {
    const wide = i === rooms.length - 1 && i % 2 === 0;
    return { id: r.id, name: r.name, x: i % 2 ? 202 : 10, y: 10 + Math.floor(i / 2) * 114, w: wide ? 380 : 188, h: 110 };
  });
  return { height: 16 + Math.ceil(rooms.length / 2) * 114, plan };
}

/** A live plan of the house: rooms glow with the real state of their lights. Tap a room to switch them. */
export function FloorPlan({ devices, rooms, onToggle, disabled }: { devices: Device[]; rooms?: Room[]; onToggle: (roomId: string, on: boolean) => void; disabled?: boolean }) {
  const { plan, height } = layout(rooms);
  const uid = useId().replace(/:/g, "");
  const lampId = `lamp-${uid}`;
  return (
    <svg viewBox={`0 0 400 ${height}`} className="w-full select-none" role="group" aria-label="Floor plan. Press a room to switch its lights.">
      <defs>
        <radialGradient id={lampId}><stop offset="0" stopColor="#ffb45c" stopOpacity=".85" /><stop offset=".55" stopColor="#ff9a3d" stopOpacity=".3" /><stop offset="1" stopColor="#ff9a3d" stopOpacity="0" /></radialGradient>
      </defs>
      {plan.map((r) => {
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
