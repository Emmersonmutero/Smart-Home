"use client";
import { useEffect, useRef } from "react";
import type { Device } from "@/lib/core/types";
import { motionOK } from "./gsap";

/** Shows the device's stream if it has one, otherwise a clearly labelled simulated feed. */
export function CameraFeed({ device }: { device: Device }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = !!device.state.on && device.online;
  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c || !live || device.streamUrl) return;
    let t = 0;
    const draw = () => {
      t += 1;
      c.fillStyle = "#101a2c"; c.fillRect(0, 0, 320, 180);
      c.fillStyle = "#1a2942"; c.fillRect(0, 120, 320, 60);
      c.strokeStyle = "#33486e"; c.strokeRect(40, 55, 90, 65); c.strokeRect(200, 30, 70, 90);
      c.fillStyle = "#7f97c4"; c.beginPath(); c.arc(160 + Math.sin(t / 25) * 90, 140, 6, 0, 7); c.fill();
      c.fillStyle = "#c9d6f2"; c.font = "11px system-ui";
      c.fillText(`Simulated feed  ${new Date().toLocaleTimeString()}`, 8, 172);
    };
    draw();
    const id = setInterval(draw, motionOK() ? 100 : 1000);
    return () => clearInterval(id);
  }, [live, device.streamUrl]);

  if (!live) return <div className="grid aspect-video place-items-center rounded-2xl bg-black/60 text-sm text-white">Camera off</div>;
  return (
    <div className="relative overflow-hidden rounded-2xl">
      {device.streamUrl
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={device.streamUrl} alt={`Live view from ${device.name}`} className="aspect-video w-full object-cover" />
        : <canvas ref={canvas} width={320} height={180} className="aspect-video w-full" aria-label={`Simulated view from ${device.name}`} />}
      {device.state.recording && <span className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white"><span className="size-2 animate-pulse rounded-full bg-red-500" />Recording</span>}
    </div>
  );
}
