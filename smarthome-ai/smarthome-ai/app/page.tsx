"use client";
import { AirVent, Bot, Camera, Lightbulb, Lock, Plug, ShieldCheck, Speaker, Workflow, Zap, Blinds, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FloorPlan } from "@/components/floorplan";
import { gsap, useGSAP, motionOK } from "@/components/gsap";
import { InstallButton } from "@/components/install";
import { Logo, ThemeToggle } from "@/components/ui";
import { seedState } from "@/lib/core/seed";
import type { Device } from "@/lib/core/types";

const FEATURES = [
  [Lightbulb, "Lighting and climate", "Dim, colour and schedule lights. Set the temperature room by room."],
  [ShieldCheck, "Security", "Cameras, locks, motion alerts, an alarm and one-press emergency mode."],
  [Zap, "Energy", "See daily, weekly and monthly use, what draws the most, and what solar covers."],
  [Workflow, "Automations", "Morning, night, away and vacation modes, plus your own triggers."],
  [Bot, "Assistant", "Type or say what you want. It asks before unlocking anything."],
  [Lock, "Family and guests", "Give each person the right level of access, and let guest access expire."],
] as const;
const DAY = [
  ["06:30", "Morning routine", "Curtains open, kitchen lights warm up, the coffee plug switches on."],
  ["08:15", "Away mode", "You leave. Lights go off, doors lock and cameras start recording."],
  ["17:50", "Welcome back", "Disarm from your phone and unlock the front door after a confirmation."],
  ["22:30", "Night mode", "Everything settles: locks, curtains, lights and alarm."],
] as const;
const PLANS = [
  ["Starter", "$0", "One home, 10 devices", ["Dashboard and controls", "Schedules", "7 days of history"]],
  ["Family", "$6", "Per month", ["Unlimited devices", "Family and guest access", "Automations and assistant"]],
  ["Estate", "$15", "Per month", ["Everything in Family", "Several homes", "Admin analytics"]],
] as const;
const PREVIEW = [[Lightbulb, "Lights"], [AirVent, "Air conditioning"], [Plug, "Smart plugs"], [Camera, "Cameras"], [Lock, "Door locks"], [Speaker, "Speakers"], [Blinds, "Curtains"]] as const;

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  useEffect(() => setDevices(seedState().devices), []);
  const toggle = (roomId: string, on: boolean) => setDevices((list) => list.map((d) => (d.roomId === roomId && d.type === "light" ? { ...d, state: { ...d.state, on } } : d)));

  useGSAP(() => {
    if (!motionOK()) return;
    gsap.from("[data-hero]", { opacity: 0, y: 26, stagger: 0.1, duration: 0.7, ease: "power3.out" });
    // The day timeline fills as you scroll, and each moment lights up as the line reaches it.
    gsap.fromTo("[data-line]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-day]", start: "top 70%", end: "bottom 60%", scrub: true } });
    gsap.utils.toArray<HTMLElement>("[data-moment]").forEach((el) => gsap.from(el, { opacity: 0.2, x: 20, scrollTrigger: { trigger: el, start: "top 75%", toggleActions: "play none none reverse" } }));
    gsap.from("[data-preview]", { opacity: 0, scale: 0.85, stagger: 0.06, scrollTrigger: { trigger: "[data-previews]", start: "top 80%" } });
  }, { scope: root });

  return (
    <div ref={root} className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <Logo />
        <nav className="flex items-center gap-2"><a href="#features" className="hidden px-3 text-sm font-semibold text-muted sm:block">Features</a><a href="#pricing" className="hidden px-3 text-sm font-semibold text-muted sm:block">Pricing</a><ThemeToggle /><Link href="/login" className="btn">Sign in</Link></nav>
      </header>

      <section className="grid items-center gap-10 py-8 lg:grid-cols-[1.1fr_1fr] lg:py-16">
        <div>
          <h1 data-hero className="text-4xl font-semibold leading-tight sm:text-6xl">Your whole home, on one living map.</h1>
          <p data-hero className="mt-5 max-w-lg text-lg text-muted">SmartHome AI controls lights, locks, cameras, climate and energy, and shows what's happening room by room.</p>
          <div data-hero className="mt-8 flex flex-wrap gap-3"><Link href="/login" className="btn btn-primary !px-6 !py-3">Open your home</Link><a href="#day" className="btn !px-6 !py-3">See a day with it</a><InstallButton /></div>
        </div>
        <div data-hero className="glass p-4 shadow-[0_0_90px_-30px_var(--accent2)]">
          <FloorPlan devices={devices} onToggle={toggle} />
          <p className="mt-2 text-center text-sm text-muted">Try it: press a room to switch its lights.</p>
        </div>
      </section>

      <section className="py-14">
        <h2 className="text-3xl font-semibold">One place for the things you keep checking</h2>
        <p className="mt-3 max-w-2xl text-muted">Is the garage locked? Did someone leave the AC on? The dashboard answers at a glance, updates as devices change, and keeps the last known state when your connection drops.</p>
        <div data-previews className="mt-8 flex flex-wrap gap-3">{PREVIEW.map(([Icon, name]) => <div data-preview key={name} className="glass flex items-center gap-3 !rounded-full px-5 py-3 font-semibold"><Icon size={18} className="text-accent" />{name}</div>)}</div>
      </section>

      <section id="features" className="py-14">
        <h2 className="mb-8 text-3xl font-semibold">Features</h2>
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map(([Icon, t, body]) => <div key={t} className="border-t border-line pt-5"><Icon className="mb-3 text-accent" /><h3 className="font-semibold">{t}</h3><p className="mt-1 text-muted">{body}</p></div>)}</div>
      </section>

      <section id="day" data-day className="py-14">
        <h2 className="mb-8 text-3xl font-semibold">A day at home</h2>
        <ol className="relative max-w-xl space-y-10 pl-8">
          <span data-line className="absolute bottom-0 left-1.5 top-0 w-0.5 origin-top bg-linear-to-b from-[#ffb45c] to-[#7048dd]" />
          {DAY.map(([time, t, body]) => <li data-moment key={time} className="relative"><span className="absolute -left-8 top-1.5 size-3.5 rounded-full bg-lamp shadow-[0_0_14px_var(--lamp)]" /><p className="font-display text-sm text-muted">{time}</p><h3 className="font-semibold">{t}</h3><p className="text-muted">{body}</p></li>)}
        </ol>
      </section>

      <section id="pricing" className="py-14">
        <h2 className="text-3xl font-semibold">Pricing</h2>
        <p className="mb-8 mt-2 text-muted">Example plans. No payments are connected yet.</p>
        <div className="grid gap-4 md:grid-cols-3">{PLANS.map(([name, price, note, list], i) => (
          <div key={name} className={`glass p-6 ${i === 1 ? "!border-accent shadow-[0_0_50px_-20px_var(--accent)]" : ""}`}>
            <h3 className="font-semibold">{name}</h3><p className="my-3 font-display text-4xl font-semibold">{price}</p><p className="text-sm text-muted">{note}</p>
            <ul className="my-5 space-y-2 text-sm">{list.map((l) => <li key={l} className="flex gap-2"><Check size={16} className="text-ok" />{l}</li>)}</ul>
            <Link href="/register" className={`btn w-full ${i === 1 ? "btn-primary" : ""}`}>Choose {name}</Link>
          </div>))}
        </div>
      </section>

      <section className="my-14 rounded-[2rem] bg-linear-to-br from-[#3656d8] to-[#7048dd] p-8 text-center text-white sm:p-14">
        <h2 className="text-3xl font-semibold">Walk through the demo home</h2>
        <p className="mx-auto mt-3 max-w-lg">Every control works against simulated devices, so you can try it before connecting hardware.</p>
        <Link href="/login" className="btn mt-7 !border-white !bg-white !px-6 !py-3 !text-[#2b3fae]">Open your home</Link>
      </section>

      <footer className="flex flex-wrap justify-between gap-4 border-t border-line py-8 text-sm text-muted">
        <span>© {new Date().getFullYear()} SmartHome AI</span>
        <span className="flex gap-4"><a href="#features">Features</a><a href="#pricing">Pricing</a><Link href="/login">Sign in</Link></span>
      </footer>
    </div>
  );
}
