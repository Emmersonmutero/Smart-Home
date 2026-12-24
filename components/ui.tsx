"use client";
import { AnimatePresence, motion } from "framer-motion";
import { House, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP, motionOK } from "./gsap";

export const Logo = () => (
  <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
    <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-[#3656d8] to-[#7048dd] text-white"><House size={18} /></span>
    SmartHome Pro
  </Link>
);

export function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  return (
    <button className="btn !p-2.5" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => {
        const next = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", next);
        try { localStorage.setItem("shai.theme", next ? "dark" : "light"); } catch {}
        setDark(next);
        window.dispatchEvent(new Event("shai-theme"));
      }}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function Card({ children, className = "", title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section data-card className={`glass min-w-0 p-5 ${className}`}>
      {(title || action) && <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-base font-semibold">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

/** Staggered GSAP entrance for the cards inside, once per mount. */
export function Stagger({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => { if (motionOK()) gsap.from("[data-card]", { opacity: 0, y: 24, scale: 0.98, duration: 0.5, stagger: 0.06, ease: "power3.out", clearProps: "all" }); }, { scope: ref });
  return <div ref={ref} className={className}>{children}</div>;
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const ring = useRef<HTMLSpanElement>(null);
  const was = useRef(on);
  useEffect(() => {
    // Activation pulse when the device actually reports "on".
    if (on && !was.current && motionOK()) gsap.fromTo(ring.current, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.2, duration: 0.7, ease: "power2.out" });
    was.current = on;
  }, [on]);
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full p-1 transition-colors disabled:opacity-40 ${on ? "bg-[#4a63e0] shadow-[0_0_18px_-2px_var(--accent)]" : "bg-ink/20"}`}>
      <span ref={ring} aria-hidden className="pointer-events-none absolute inset-0 rounded-full border-2 border-accent opacity-0" />
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={`block size-5 rounded-full bg-white shadow ${on ? "ml-auto" : ""}`} />
    </button>
  );
}

/** Range input that only sends once the user lets go, so devices aren't flooded. */
export function Slider({ value, min = 0, max = 100, label, unit = "%", onCommit, disabled }: { value: number; min?: number; max?: number; label: string; unit?: string; onCommit: (v: number) => void; disabled?: boolean }) {
  const [draft, setDraft] = useState<number | null>(null);
  const v = draft ?? value;
  const commit = () => { if (draft !== null && draft !== value) onCommit(draft); setDraft(null); };
  return (
    <label className="block text-sm">
      <span className="flex justify-between text-muted"><span>{label}</span><span className="tabular-nums text-ink">{v}{unit}</span></span>
      <input type="range" min={min} max={max} value={v} disabled={disabled} onChange={(e) => setDraft(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} onBlur={commit} />
    </label>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border border-line bg-bg p-0 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="p-6">
            <h2 className="mb-4 text-xl font-semibold">{title}</h2>{children}
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}

export function Count({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(0);
  useGSAP(() => {
    const obj = { v: from.current };
    from.current = value;
    gsap.to(obj, { v: value, duration: motionOK() ? 0.8 : 0, onUpdate: () => { if (ref.current) ref.current.textContent = obj.v.toFixed(decimals); } });
  }, [value]);
  return <span ref={ref} className="tabular-nums">{value.toFixed(decimals)}</span>;
}

export function Loader({ text = "Connecting to your home" }: { text?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => { if (motionOK()) gsap.to("i", { scale: 1.6, opacity: 0.25, duration: 0.5, stagger: 0.15, repeat: -1, yoyo: true }); }, { scope: ref });
  return (
    <div ref={ref} role="status" className="grid min-h-[60dvh] place-content-center gap-5 text-center">
      <div className="flex justify-center gap-3">{[0, 1, 2].map((i) => <i key={i} className="size-3 rounded-full bg-accent shadow-[0_0_16px_var(--accent)]" />)}</div>
      <p className="text-muted">{text}</p>
    </div>
  );
}
