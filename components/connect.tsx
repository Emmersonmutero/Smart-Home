"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/client/auth";
import { GATEWAY_URL } from "@/lib/client/env";
import type { Device } from "@/lib/core/types";
import { Modal } from "./ui";

interface Setup { homeId: string; simulate: boolean; brokerUrl: string | null }

const EXAMPLE: Record<Device["type"], string> = {
  light: '{"on":true,"brightness":80}', ac: '{"on":true,"target":23}', thermostat: '{"temperature":22.5}', plug: '{"on":true}',
  camera: '{"on":true,"recording":false}', lock: '{"locked":true}', speaker: '{"on":true,"volume":35}', curtain: '{"position":60}', sensor: '{"motion":true}',
};

/** What an installer needs to point a physical device at this entry. */
export function ConnectDetails({ device, onClose }: { device: Device | null; onClose: () => void }) {
  const { token } = useAuth();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [copied, setCopied] = useState(false);
  const open = !!device;
  useEffect(() => {
    setCopied(false);
    if (!open || !GATEWAY_URL) return;
    void token()
      .then((t) => fetch(`${GATEWAY_URL}/api/setup`, { headers: { authorization: `Bearer ${t}` } }))
      .then((r) => (r.ok ? r.json() : null))
      .then(setSetup)
      .catch(() => setSetup(null));
  }, [open, token]);

  const base = device && setup ? `smarthome/${setup.homeId}/devices/${device.id}` : "";
  const rows = base ? [
    ["Broker", setup!.brokerUrl ?? "Ask your installer"], ["Device ID", device!.id],
    ["Device listens on", `${base}/set`], ["Device reports to", `${base}/state`], ["Online status", `${base}/availability`],
    ["Example report", EXAMPLE[device!.type]],
  ] : [];

  return (
    <Modal open={open} onClose={onClose} title={device ? `Connect ${device.name}` : "Connect device"}>
      {!GATEWAY_URL ? (
        <p className="text-muted">This is a simulation in your browser, so there is nothing to connect. To control real hardware, your installer needs to set up the gateway first.</p>
      ) : !setup ? (
        <p className="text-muted">Loading connection details. If this stays, check that the gateway is running.</p>
      ) : setup.simulate ? (
        <p className="text-muted">The gateway is using simulated devices, so this one already works. For real hardware, your installer sets MQTT_URL and turns simulation off.</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">Give these to your installer, then power the device on. It shows as waiting until it first reports.</p>
          <dl className="space-y-2 text-sm">{rows.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="break-all font-semibold">{v}</dd></div>)}</dl>
          <button className="btn mt-4" onClick={() => navigator.clipboard.writeText(rows.map(([k, v]) => `${k}: ${v}`).join("\n")).then(() => setCopied(true), () => setCopied(false))}>{copied ? "Copied" : "Copy details"}</button>
        </>
      )}
      <button className="btn mt-4 w-full" onClick={onClose}>Close</button>
    </Modal>
  );
}
