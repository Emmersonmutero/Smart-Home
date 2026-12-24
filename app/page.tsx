"use client";
import {
  AirVent,
  ArrowRight,
  Blinds,
  Camera,
  Lightbulb,
  Lock,
  MessageSquareText,
  Plug,
  ShieldCheck,
  ShoppingCart,
  Speaker,
  Thermometer,
  Workflow,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FloorPlan } from "@/components/floorplan";
import { gsap, ScrollTrigger, useGSAP, motionOK } from "@/components/gsap";
import { InstallButton } from "@/components/install";
import { Magnetic } from "@/components/magnetic";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useHome } from "@/lib/client/home";
import { seedState } from "@/lib/core/seed";
import type { Device } from "@/lib/core/types";
import { formatPrice, PRODUCTS } from "@/lib/products";
import { useStore } from "@/store/useStore";

const FEATURES = [
  {
    icon: Lightbulb,
    title: "Lighting and climate",
    body: "Dim, pick colours, and schedule lights. Adjust AC and thermostat set points room by room.",
  },
  {
    icon: ShieldCheck,
    title: "Security controls",
    body: "Alarm modes, simulated camera views, motion alerts, activity logs, and unlock confirmations.",
  },
  {
    icon: Zap,
    title: "Energy views",
    body: "Track daily, weekly, and monthly charts alongside sample solar generation in demo mode.",
  },
  {
    icon: Workflow,
    title: "Automations & scenes",
    body: "Morning, night, away, and vacation presets, plus custom time, motion, or temperature triggers.",
  },
  {
    icon: MessageSquareText,
    title: "Phrase-matching assistant",
    body: "Type or speak set commands. It matches fixed phrases locally and asks before unlocking doors.",
  },
  {
    icon: Lock,
    title: "Role-based access",
    body: "Owner, family, and guest permission checks are enforced in both the dashboard and the gateway.",
  },
] as const;

const DEVICE_SHOWCASE = [
  {
    icon: Lightbulb,
    name: "Lights",
    room: "Every room",
    detail: "Switch power, dim brightness from 1–100%, pick hex colours, and attach timed schedules.",
  },
  {
    icon: AirVent,
    name: "Air conditioning",
    room: "Living & bedroom",
    detail: "Toggle cooling, heating, or auto mode with target temperature sliders from 16°C to 30°C.",
  },
  {
    icon: Thermometer,
    name: "Thermostat",
    room: "Living room",
    detail: "Reads current indoor temperature and keeps your preferred set point across scenes.",
  },
  {
    icon: Plug,
    name: "Smart plugs",
    room: "Kitchen & garage",
    detail: "Control appliances like the coffee plug or charger and include them in power metering.",
  },
  {
    icon: Camera,
    name: "Cameras",
    room: "Garage & garden",
    detail: "Hidden from guest accounts. Supports recording toggles and optional MJPEG stream URLs.",
  },
  {
    icon: Lock,
    name: "Door locks",
    room: "Front & garage",
    detail: "Always require confirmation before unlocking and are never queued while offline.",
  },
  {
    icon: Blinds,
    name: "Curtains",
    room: "Living & bedroom",
    detail: "Set open percentage manually or automate them during morning and night routines.",
  },
  {
    icon: Speaker,
    name: "Speakers",
    room: "Living room",
    detail: "Adjust playback state and volume levels directly from room cards or scenes.",
  },
] as const;

const DAY_STAGES = [
  {
    time: "06:30",
    label: "Morning routine",
    body: "Kitchen lights warm up to 80%, bedroom lamp wakes softly, curtains open, and the coffee plug switches on.",
    rooms: { living: 0, kitchen: 80, bedroom: 45, garage: 0, garden: 0 },
    unlocked: false,
    cooling: false,
    motion: false,
  },
  {
    time: "08:15",
    label: "Away mode",
    body: "Lights turn off across the house, doors lock, cooling switches off, and cameras record while you're out.",
    rooms: { living: 0, kitchen: 0, bedroom: 0, garage: 0, garden: 0 },
    unlocked: false,
    cooling: false,
    motion: false,
  },
  {
    time: "17:50",
    label: "Evening welcome",
    body: "Disarm after a confirmation, light up the living room, kitchen, and porch, and cool the living space.",
    rooms: { living: 90, kitchen: 95, bedroom: 0, garage: 65, garden: 60 },
    unlocked: true,
    cooling: true,
    motion: true,
  },
  {
    time: "22:30",
    label: "Night mode",
    body: "Living and kitchen settle down, doors lock, curtains close, and the bedside lamp dims for the night.",
    rooms: { living: 0, kitchen: 0, bedroom: 30, garage: 0, garden: 35 },
    unlocked: false,
    cooling: false,
    motion: false,
  },
] as const;

const ROOM_SEQUENCE = ["living", "kitchen", "bedroom", "garage", "garden"] as const;

function buildDayDevices(base: Device[], stageIndex: number): Device[] {
  const stage = DAY_STAGES[stageIndex] ?? DAY_STAGES[0]!;
  return base.map((d) => {
    if (d.type === "light") {
      const level = stage.rooms[d.roomId as keyof typeof stage.rooms] ?? 0;
      return { ...d, state: { ...d.state, on: level > 0, brightness: level || 70 } };
    }
    if (d.type === "lock") {
      return { ...d, state: { ...d.state, locked: !(stage.unlocked && d.id === "lock-front") } };
    }
    if (d.type === "ac") {
      return { ...d, state: { ...d.state, on: stage.cooling && d.id === "ac-living" } };
    }
    if (d.type === "sensor") {
      return { ...d, state: { ...d.state, motion: stage.motion && d.id === "motion-garden" } };
    }
    return d;
  });
}

function buildAllLightsOff(base: Device[]): Device[] {
  return base.map((d) => (d.type === "light" ? { ...d, state: { ...d.state, on: false } } : d));
}

export default function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const dayTrackRef = useRef<HTMLDivElement>(null);
  const daySectionRef = useRef<HTMLElement>(null);
  const showcaseSectionRef = useRef<HTMLElement>(null);
  const showcaseTrackRef = useRef<HTMLDivElement>(null);
  const userInteractedHero = useRef(false);

  const baseDevices = useMemo(() => seedState().devices, []);
  const [heroDevices, setHeroDevices] = useState<Device[]>(baseDevices);
  const [dayStage, setDayStage] = useState(0);
  const [showLoader, setShowLoader] = useState(true);

  const addToCart = useStore((s) => s.addToCart);
  const { toast } = useHome();

  const dayDevices = useMemo(() => buildDayDevices(baseDevices, dayStage), [baseDevices, dayStage]);
  const featuredProducts = useMemo(() => PRODUCTS.slice(0, 3), []);

  const toggleHeroRoom = (roomId: string, on: boolean) => {
    userInteractedHero.current = true;
    setHeroDevices((list) =>
      list.map((d) => (d.roomId === roomId && d.type === "light" ? { ...d, state: { ...d.state, on } } : d))
    );
  };

  // Skip loader cleanly if reduced motion is requested
  useEffect(() => {
    if (!motionOK()) {
      setShowLoader(false);
    }
  }, []);

  // Soft cursor-following glow (desktop fine pointer only, transform only)
  useEffect(() => {
    const glow = glowRef.current;
    if (!glow || !motionOK()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const xTo = gsap.quickTo(glow, "x", { duration: 0.65, ease: "power3.out" });
    const yTo = gsap.quickTo(glow, "y", { duration: 0.65, ease: "power3.out" });
    let visible = false;

    const onMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to(glow, { opacity: 0.75, duration: 0.4, ease: "power2.out" });
      }
      xTo(e.clientX - 220);
      yTo(e.clientY - 220);
    };

    const onLeave = () => {
      visible = false;
      gsap.to(glow, { opacity: 0, duration: 0.4, ease: "power2.out" });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useGSAP(
    () => {
      if (!motionOK()) return;

      // Turn hero lights off initially so they light up one after another on first view.
      const timers: ReturnType<typeof setTimeout>[] = [];
      if (!userInteractedHero.current) {
        setHeroDevices(buildAllLightsOff(baseDevices));
      }

      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. Brief intro loader, then hero sequence: headline line-by-line -> text -> buttons -> visual
      heroTl
        .to("[data-loader-bar]", {
          scaleX: 1,
          duration: 0.35,
          ease: "power2.inOut",
        })
        .to("[data-loader]", {
          opacity: 0,
          duration: 0.35,
          ease: "power2.out",
          onComplete: () => setShowLoader(false),
        })
        .from(
          "[data-hero-line]",
          {
            yPercent: 105,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
            clearProps: "transform",
          },
          "-=0.12"
        )
        .from(
          "[data-hero-copy]",
          {
            y: 20,
            opacity: 0,
            duration: 0.55,
            clearProps: "transform",
          },
          "-=0.35"
        )
        .from(
          "[data-hero-actions]",
          {
            y: 18,
            opacity: 0,
            duration: 0.5,
            clearProps: "transform",
          },
          "-=0.35"
        )
        .from(
          "[data-hero-visual]",
          {
            y: 28,
            opacity: 0,
            scale: 0.96,
            duration: 0.7,
            clearProps: "transform",
            onStart: () => {
              // 2. Rooms light up sequentially on first view (unless user already clicked one).
              ROOM_SEQUENCE.forEach((roomId, idx) => {
                const t = setTimeout(() => {
                  if (userInteractedHero.current) return;
                  setHeroDevices((list) =>
                    list.map((d) =>
                      d.roomId === roomId && d.type === "light"
                        ? { ...d, state: { ...d.state, on: true, brightness: idx === 4 ? 65 : 85 } }
                        : d
                    )
                  );
                }, 140 + idx * 170);
                timers.push(t);
              });
            },
          },
          "-=0.4"
        );

      // 2b. Scroll parallax around hero floor plan (transform only)
      gsap.to("[data-hero-parallax]", {
        y: -48,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-hero-section]",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // 5. Stagger in feature cards and product cards (transform + opacity only)
      gsap.from("[data-feature-card]", {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-features-grid]",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from("[data-product-card]", {
        y: 30,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-products-grid]",
          start: "top 82%",
          once: true,
        },
      });

      // Responsive pinning via matchMedia (desktop pinned, mobile stacked smoothly!)
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        // 3. Pinned "A day at home" scrubbed by scroll
        if (daySectionRef.current) {
          let lastStage = 0;
          ScrollTrigger.create({
            trigger: daySectionRef.current,
            start: "top top",
            end: "+=2200",
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            onUpdate: (self) => {
              const next = Math.min(
                DAY_STAGES.length - 1,
                Math.floor(self.progress * DAY_STAGES.length)
              );
              if (next !== lastStage) {
                lastStage = next;
                setDayStage(next);
              }
              if (dayTrackRef.current) {
                gsap.set(dayTrackRef.current, { scaleY: Math.max(0.05, self.progress) });
              }
            },
          });
        }

        // 4. Horizontal scroll device showcase on desktop
        if (showcaseSectionRef.current && showcaseTrackRef.current) {
          const track = showcaseTrackRef.current;
          const getDistance = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: showcaseSectionRef.current,
              start: "top top",
              end: () => `+=${Math.max(900, getDistance() + 200)}`,
              pin: true,
              scrub: 0.45,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        }
      });

      return () => {
        timers.forEach(clearTimeout);
        mm.revert();
      };
    },
    { scope: root, dependencies: [baseDevices] }
  );

  return (
    <div ref={root} className="relative overflow-x-clip">
      {/* Desktop-only cursor-following soft glow (transform + opacity only) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-0 hidden size-[440px] rounded-full opacity-0 lg:block"
        style={{
          background:
            "radial-gradient(circle, rgb(142 168 255 / 0.16) 0%, rgb(177 152 255 / 0.09) 42%, transparent 72%)",
          willChange: "transform, opacity",
        }}
      />

      {/* Intro loader overlay */}
      {showLoader && (
        <div
          data-loader
          aria-hidden="true"
          className="fixed inset-0 z-50 grid place-content-center bg-bg"
        >
          <div className="flex flex-col items-center gap-4">
            <span className="font-display text-xl font-semibold tracking-tight text-ink">
              SmartHome Pro
            </span>
            <div className="h-1 w-40 overflow-hidden rounded-full bg-line">
              <div
                data-loader-bar
                className="h-full w-full origin-left bg-linear-to-r from-[#3656d8] to-[#7048dd]"
                style={{ transform: "scaleX(0.08)" }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10">
        <SiteHeader />

        {/* 1 & 2. Hero with line-by-line reveal, interactive floor plan & scroll parallax */}
        <section
          data-hero-section
          className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:min-h-[82dvh] lg:grid-cols-[1.12fr_1fr] lg:py-16"
        >
          <div>
            <h1 className="text-4xl font-semibold leading-[1.08] sm:text-6xl">
              <span className="block overflow-hidden">
                <span data-hero-line className="block">Your whole home,</span>
              </span>
              <span className="block overflow-hidden">
                <span data-hero-line className="block">on one living map.</span>
              </span>
            </h1>

            <p data-hero-copy className="mt-6 max-w-lg text-lg text-muted">
              SmartHome Pro controls lights, locks, cameras, climate, and energy room by room—and lets you explore everything in browser demo mode before connecting hardware.
            </p>

            <div data-hero-actions className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link href="/login" className="btn btn-primary !px-6 !py-3">
                  Open demo home
                  <ArrowRight size={16} />
                </Link>
              </Magnetic>
              <Magnetic>
                <a href="#day" className="btn !px-6 !py-3">
                  See a day with it
                </a>
              </Magnetic>
              <InstallButton />
            </div>
          </div>

          <div data-hero-parallax className="w-full" style={{ willChange: "transform" }}>
            <div
              data-hero-visual
              className="glass mx-auto max-w-lg p-4 shadow-[0_0_90px_-30px_var(--accent2)]"
            >
              <FloorPlan devices={heroDevices} onToggle={toggleHeroRoom} />
              <p className="mt-2 text-center text-sm text-muted">
                Interactive preview: press any room to toggle its lights.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Pinned "A day at home" section (desktop pinned & scrubbed; mobile stacked & clickable) */}
        <section
          id="day"
          ref={daySectionRef}
          className="mx-auto flex max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 lg:min-h-dvh lg:py-12"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Automated scenes
              </p>
              <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">A day at home</h2>
            </div>
            <p className="max-w-sm text-sm text-muted">
              Scroll on desktop—or tap a time below—to see how the rooms, locks, and cooling shift across the day.
            </p>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr]">
            <div className="relative pl-6">
              <span
                aria-hidden="true"
                className="absolute bottom-2 left-1.5 top-2 w-0.5 bg-line"
              />
              <span
                ref={dayTrackRef}
                aria-hidden="true"
                className="absolute bottom-2 left-1.5 top-2 w-0.5 origin-top bg-linear-to-b from-[#ffb45c] via-[#8ea8ff] to-[#7048dd]"
                style={{ transform: `scaleY(${(dayStage + 1) / DAY_STAGES.length})` }}
              />
              <ol className="space-y-4">
                {DAY_STAGES.map((stage, idx) => {
                  const active = idx === dayStage;
                  return (
                    <li key={stage.time}>
                      <button
                        type="button"
                        onClick={() => setDayStage(idx)}
                        aria-pressed={active}
                        className={`glass relative w-full cursor-pointer p-4 text-left transition-opacity duration-300 ${
                          active ? "opacity-100 !border-accent" : "opacity-55 hover:opacity-85"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[22px] top-6 size-3 rounded-full ${
                            active
                              ? "bg-lamp shadow-[0_0_14px_var(--lamp)]"
                              : "bg-muted/60"
                          }`}
                        />
                        <p className="font-display text-xs font-semibold text-accent">{stage.time}</p>
                        <h3 className="mt-0.5 text-lg font-semibold">{stage.label}</h3>
                        <p className="mt-1 text-sm text-muted">{stage.body}</p>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="glass mx-auto w-full max-w-md p-4 lg:max-w-lg">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-muted">
                <span>{DAY_STAGES[dayStage]?.label}</span>
                <span className="font-display text-accent">{DAY_STAGES[dayStage]?.time}</span>
              </div>
              <FloorPlan
                devices={dayDevices}
                disabled
                onToggle={() => {}}
              />
            </div>
          </div>
        </section>

        {/* 4. Device showcase (horizontal scroll on desktop, vertical stack on phones) */}
        <section
          id="devices-showcase"
          ref={showcaseSectionRef}
          className="overflow-x-clip py-16 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:py-12"
        >
          <div className="mx-auto mb-8 w-full max-w-6xl px-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Supported device types
            </p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">
              One place for the things you keep checking
            </h2>
            <p className="mt-3 max-w-2xl text-muted">
              Every device card adapts to its type, checks permissions before acting, and keeps the last known state when your connection drops.
            </p>
          </div>

          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:overflow-hidden">
            <div
              ref={showcaseTrackRef}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:w-max lg:flex-nowrap lg:gap-5"
              style={{ willChange: "transform" }}
            >
              {DEVICE_SHOWCASE.map(({ icon: Icon, name, room, detail }) => (
                <article
                  key={name}
                  className="glass flex flex-col justify-between p-6 lg:w-[320px] lg:shrink-0"
                >
                  <div>
                    <span className="grid size-12 place-items-center rounded-2xl bg-accent/15 text-accent">
                      <Icon size={22} />
                    </span>
                    <p className="mt-4 text-xs font-semibold text-muted">{room}</p>
                    <h3 className="mt-1 text-xl font-semibold">{name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5a. Features staggered in */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Capabilities</p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Built for real control</h2>
            <p className="mt-3 text-muted">
              Straightforward device rules, role checks, and a phrase-matching assistant—no black-box claims.
            </p>
          </div>

          <div
            data-features-grid
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <article data-feature-card key={title} className="glass p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-accent/15 text-accent">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 5b. Featured sample store products staggered in */}
        <section id="store" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Sample catalog · Test mode
              </p>
              <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Hardware catalog preview</h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Placeholder products and sample prices wired to Stripe test-mode checkout.
              </p>
            </div>
            <Link href="/products" className="btn">
              View all sample products
              <ArrowRight size={16} />
            </Link>
          </div>

          <div
            data-products-grid
            className="grid gap-6 md:grid-cols-3"
          >
            {featuredProducts.map((product) => (
              <article
                data-product-card
                key={product.id}
                className="glass group flex min-w-0 flex-col overflow-hidden p-4"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="block overflow-hidden rounded-2xl border border-line/60 bg-ink/5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={encodeURI(product.image)}
                    alt={product.name}
                    className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="mt-4 flex flex-1 flex-col">
                  <p className="text-xs font-semibold text-accent">{product.category}</p>
                  <h3 className="mt-1 text-lg font-semibold">
                    <Link href={`/products/${product.id}`} className="hover:text-accent">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{product.description}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="font-display text-xl font-semibold tabular-nums">
                      {formatPrice(product.priceCents)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product.id, 1);
                        toast(`${product.name} added to cart (sample catalog)`);
                      }}
                      className="btn btn-primary"
                    >
                      <ShoppingCart size={15} />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="rounded-[2rem] bg-linear-to-br from-[#3656d8] to-[#7048dd] p-8 text-center text-white sm:p-14">
            <h2 className="text-3xl font-semibold">Walk through the demo home</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/90">
              Every control runs against simulated devices with no accounts or API keys required.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Magnetic>
                <Link
                  href="/login"
                  className="btn !border-white !bg-white !px-6 !py-3 !text-[#2b3fae]"
                >
                  Open demo home
                </Link>
              </Magnetic>
              <Link href="/support" className="btn !border-white/40 !bg-white/10 !px-6 !py-3 !text-white hover:!border-white">
                Read the FAQ
              </Link>
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </div>
  );
}
