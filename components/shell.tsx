"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Bot, Cpu, DoorOpen, LayoutDashboard, LogOut, Menu, Shield, ShieldCheck, Siren, UserRound, Workflow, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/client/auth";
import { useHome } from "@/lib/client/home";
import { gsap, useGSAP, motionOK } from "./gsap";
import { Loader, Logo, Modal, ThemeToggle } from "./ui";

const NAV = [
  ["/dashboard", "Home", LayoutDashboard], ["/devices", "Devices", Cpu], ["/rooms", "Rooms", DoorOpen], ["/security", "Security", Shield],
  ["/energy", "Energy", Zap], ["/automations", "Automations", Workflow], ["/assistant", "Assistant", Bot], ["/profile", "Profile", UserRound], ["/admin", "Admin", ShieldCheck],
] as const;
const GUEST = ["/dashboard", "/devices", "/rooms", "/assistant", "/profile"];
const LINK = { live: ["Live", "bg-ok"], local: ["Browser simulation", "bg-ok"], connecting: ["Connecting", "bg-lamp"], offline: ["Offline", "bg-bad"] } as const;

export function Shell({ title, children }: { title: string; children: ReactNode }) {
  const { user, ready, logout } = useAuth();
  const { state, role, link, error, send } = useHome();
  const path = usePathname().replace(/\/$/, "");
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const aside = useRef<HTMLElement>(null);
  useEffect(() => { if (ready && !user) router.replace("/login"); }, [ready, user, router]);
  useGSAP(() => { if (menu && motionOK()) gsap.from("a", { x: -18, opacity: 0, stagger: 0.03, duration: 0.3, clearProps: "all" }); }, { scope: aside, dependencies: [menu] });

  if (!ready || !user) return <Loader text="Checking your session" />;
  const items = NAV.filter(([href]) => (role === "owner" || href !== "/admin") && (role !== "guest" || GUEST.includes(href)));
  const unread = state?.notifications.filter((n) => !n.read).length ?? 0;

  return (
    <div className="mx-auto flex max-w-[1500px]">
      <aside ref={aside} className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col gap-1 overflow-y-auto border-r border-line bg-bg p-4 transition-transform duration-300 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 lg:bg-transparent ${menu ? "" : "max-lg:invisible max-lg:-translate-x-full"}`}>
        <div className="mb-5 flex items-center justify-between"><Logo /><button className="lg:hidden" aria-label="Close menu" onClick={() => setMenu(false)}><X /></button></div>
        <nav>
          {items.map(([href, label, Icon]) => (
            <Link key={href} href={href} onClick={() => setMenu(false)} aria-current={path === href ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold ${path === href ? "text-ink" : "text-muted hover:text-ink"}`}>
              {path === href && <motion.span layoutId="nav" className="absolute inset-0 rounded-2xl border border-line bg-accent/15" />}
              <Icon size={18} className="relative" /><span className="relative">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-line pt-3">
          <Link href="/products" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-2xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">Store</Link>
          <Link href="/support" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-2xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">Support</Link>
          <button className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink" onClick={async () => { await logout(); router.push("/"); }}><LogOut size={18} />Sign out</button>
        </div>
      </aside>
      {menu && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMenu(false)} />}

      <main className="min-w-0 flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <header className="mb-6 flex items-center gap-3">
          <button className="btn !p-2.5 lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}><Menu size={18} /></button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-semibold">{title}</h1>
            <p className="flex items-center gap-2 text-xs text-muted"><span className={`size-2 rounded-full ${LINK[link][1]}`} />{state?.home && `${state.home.name}. `}{LINK[link][0]}, {role} access</p>
          </div>
          {role !== "guest" && <button className="btn relative !overflow-visible !p-2.5 after:!hidden" aria-label={`Notifications, ${unread} unread`} onClick={() => setBell(true)}><Bell size={18} />{unread > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-[#c4203e] px-1 text-[11px] text-white">{unread}</span>}</button>}
          <ThemeToggle />
        </header>
        {state?.emergency && (
          <div role="alert" className="mb-5 flex flex-wrap items-center gap-3 rounded-3xl bg-[#c4203e] p-4 text-white">
            <Siren className="animate-pulse" /><p className="flex-1 font-bold">Emergency mode is on. In danger? Call your local emergency number.</p>
            <button className="btn !border-white !bg-white !text-[#8d1028]" onClick={() => send({ type: "emergency.set", active: false })}>End emergency</button>
          </div>
        )}
        {link === "offline" && state && <p role="status" className="glass mb-4 p-3 text-sm">You're offline. Showing the last known state.</p>}
        {state ? children : link === "offline" ? (
          <div className="glass p-6"><h2 className="mb-2 text-lg font-semibold">{error || "Can't reach the gateway"}</h2><p className="text-muted">{error ? "Ask the home owner for access, then reload this page." : "Start it with npm run dev (or npm run dev:gateway). The app retries automatically."}</p></div>
        ) : <Loader />}
      </main>

      <nav aria-label="Quick navigation" className="glass fixed inset-x-3 bottom-3 z-20 flex justify-around !rounded-full !bg-bg/95 p-2 shadow-xl lg:hidden">
        {items.slice(0, 5).map(([href, label, Icon]) => (
          <Link key={href} href={href} className={`grid place-items-center gap-0.5 px-2 text-[11px] font-semibold ${path === href ? "text-accent" : "text-muted"}`}><Icon size={20} />{label}</Link>
        ))}
      </nav>

      <Modal open={bell} onClose={() => { setBell(false); if (unread) send({ type: "notifications.read" }); }} title="Notifications">
        <ul className="max-h-[55dvh] space-y-3 overflow-y-auto">
          {!state?.notifications.length && <li className="text-muted">Nothing new.</li>}
          {state?.notifications.map((n) => <li key={n.id} className="border-b border-line pb-2"><p className={`font-bold ${n.level === "critical" ? "text-bad" : ""}`}>{n.title}{!n.read && " (new)"}</p><p className="text-sm text-muted">{n.body} {new Date(n.at).toLocaleString()}</p></li>)}
        </ul>
      </Modal>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useHome();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 lg:bottom-6">
      <AnimatePresence>
        {toasts.map((t) => <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`max-w-md rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${t.level === "info" ? "bg-[#27336b]" : "bg-[#c4203e]"}`}>{t.text}</motion.div>)}
      </AnimatePresence>
    </div>
  );
}
