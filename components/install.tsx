"use client";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "./ui";

// The browser can fire this before any button has mounted, so capture it at import time.
let deferred: any = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event("shai-install")); });
  window.addEventListener("appinstalled", () => { deferred = null; window.dispatchEvent(new Event("shai-install")); });
}

export function InstallButton() {
  const [installed, setInstalled] = useState(true);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const check = () => setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true);
    check();
    window.addEventListener("shai-install", check);
    return () => window.removeEventListener("shai-install", check);
  }, []);
  if (installed) return null;
  const install = async () => {
    if (!deferred) return setHelp(true);
    const event = deferred;
    deferred = null;
    await event.prompt();
  };
  return (
    <>
      <button type="button" className="btn" onClick={install}><Download size={16} />Install app</button>
      <Modal open={help} onClose={() => setHelp(false)} title="Install the app">
        <ul className="space-y-3 text-muted">
          <li><b className="text-ink">iPhone or iPad:</b> in Safari, tap Share, then Add to Home Screen.</li>
          <li><b className="text-ink">Android:</b> open the browser menu, then tap Install app.</li>
          <li><b className="text-ink">Laptop:</b> in Chrome or Edge, choose the install icon in the address bar.</li>
        </ul>
        <button type="button" className="btn mt-5" onClick={() => setHelp(false)}>Close</button>
      </Modal>
    </>
  );
}
