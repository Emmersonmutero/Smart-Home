"use client";
import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { useEffect, useState } from "react";
import { ConnectDetails } from "@/components/connect";
import { ICONS, summary } from "@/components/device-card";
import { Shell } from "@/components/shell";
import { Card, Modal, Stagger, Toggle } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { DEVICE_DEFAULTS } from "@/lib/core/seed";
import type { Device, DeviceType, Room } from "@/lib/core/types";

function Item({ d, rooms, editable }: { d: Device; rooms: Room[]; editable: boolean }) {
  const { send } = useHome();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: d.id, disabled: !editable });
  const Icon = ICONS[d.type];
  return (
    <li ref={setNodeRef} style={transform ? { transform: `translate(${transform.x}px,${transform.y}px)` } : undefined} className={`flex items-center gap-2 rounded-2xl border border-line bg-bg/70 p-2 text-sm ${isDragging ? "relative z-30 shadow-xl" : ""}`}>
      {editable && <button {...listeners} {...attributes} aria-label={`Drag ${d.name}`} className="cursor-grab touch-none text-muted"><GripVertical size={16} /></button>}
      <Icon size={16} className="shrink-0 text-accent" />
      <span className="min-w-0 flex-1"><b className="block truncate">{d.name}</b><span className="text-xs text-muted first-letter:uppercase">{summary(d)}</span></span>
      {editable && (
        // Keyboard and screen-reader alternative to dragging.
        <select aria-label={`Move ${d.name} to`} value={d.roomId} onChange={(e) => send({ type: "device.move", id: d.id, roomId: e.target.value })} className="field !w-28 !px-2 !py-1 text-xs">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
      )}
    </li>
  );
}

function RoomCard({ room, onAdd }: { room: Room; onAdd: () => void }) {
  const { state, role, send } = useHome();
  const { setNodeRef, isOver } = useDroppable({ id: room.id });
  const devices = state!.devices.filter((d) => d.roomId === room.id);
  return (
    <div ref={setNodeRef} className="min-w-0">
      <Card title={room.name} className={`h-full ${isOver ? "!border-accent" : ""}`} action={role === "owner" && <button className="btn !py-1.5" onClick={onAdd}>Add device</button>}>
        <ul className="space-y-2">{devices.map((d) => <Item key={d.id} d={d} rooms={state!.rooms} editable={role === "owner"} />)}{!devices.length && <li className="rounded-2xl border border-dashed border-line p-4 text-center text-sm text-muted">Drag a device here, or add one.</li>}</ul>
        {role === "owner" && (
          <div className="mt-3 flex gap-4 text-xs text-muted">
            <button className="cursor-pointer hover:text-ink" onClick={() => { const name = window.prompt("New name for this room", room.name); if (name?.trim()) send({ type: "room.rename", id: room.id, name }); }}>Rename room</button>
            <button className="cursor-pointer hover:text-bad" onClick={() => window.confirm(`Remove ${room.name}?`) && send({ type: "room.remove", id: room.id })}>Remove room</button>
          </div>
        )}
        {role !== "guest" && (
          <div className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
            <label className="flex items-center justify-between gap-2">Lights on when motion is seen<Toggle label={`Motion lighting in ${room.name}`} on={room.motionLights} onChange={(v) => send({ type: "room.set", id: room.id, patch: { motionLights: v } })} /></label>
            <label className="flex items-center justify-between gap-2">Lights off at 23:00<Toggle label={`Night off in ${room.name}`} on={room.nightOff} onChange={(v) => send({ type: "room.set", id: room.id, patch: { nightOff: v } })} /></label>
          </div>
        )}
      </Card>
    </div>
  );
}

function Rooms() {
  const { state, role, send } = useHome();
  const [addTo, setAddTo] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<DeviceType>("light");
  const [room, setRoom] = useState("");
  const [added, setAdded] = useState<{ known: Set<string>; name: string } | null>(null);
  const [connect, setConnect] = useState<Device | null>(null);
  // Open the connection details once the new device shows up in the home.
  useEffect(() => {
    const device = added && state?.devices.find((d) => !added.known.has(d.id) && d.name === added.name);
    if (device) { setConnect(device); setAdded(null); }
  }, [added, state]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }));
  if (!state) return null;
  const drop = ({ active, over }: DragEndEvent) => {
    const d = state.devices.find((x) => x.id === active.id);
    if (d && over && d.roomId !== over.id) send({ type: "device.move", id: d.id, roomId: String(over.id) });
  };
  return (
    <>
      <DndContext id="rooms" sensors={sensors} onDragEnd={drop}>
        <Stagger className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">{state.rooms.map((r) => <RoomCard key={r.id} room={r} onAdd={() => setAddTo(r.id)} />)}</Stagger>
      </DndContext>
      {role === "owner" && (
        <form className="mt-6 flex max-w-sm gap-2" onSubmit={async (e) => { e.preventDefault(); if (await send({ type: "room.add", name: room })) setRoom(""); }}>
          <input className="field" placeholder="New room name" aria-label="New room name" required maxLength={24} value={room} onChange={(e) => setRoom(e.target.value)} />
          <button className="btn btn-primary shrink-0">Add room</button>
        </form>
      )}
      <ConnectDetails device={connect} onClose={() => setConnect(null)} />
      <Modal open={!!addTo} onClose={() => setAddTo(null)} title="Add device">
        <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); const known = new Set(state.devices.map((d) => d.id)); if (await send({ type: "device.add", name, deviceType: type, roomId: addTo! })) { setAdded({ known, name: name.trim().slice(0, 40) }); setName(""); setAddTo(null); } }}>
          <input className="field" placeholder="Device name" aria-label="Device name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
          <select className="field" aria-label="Device type" value={type} onChange={(e) => setType(e.target.value as DeviceType)}>{Object.entries(DEVICE_DEFAULTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          <button className="btn btn-primary w-full">Add device</button>
        </form>
      </Modal>
    </>
  );
}
export default function Page() { return <Shell title="Rooms"><Rooms /></Shell>; }
