"use client";
import { ChevronDown, HelpCircle, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const FAQS = [
  {
    id: "demo",
    question: "How does the demo home work without accounts or API keys?",
    answer:
      "When no Firebase or gateway environment variables are configured, SmartHome Pro runs a browser-based simulation. You can toggle lights, adjust thermostats, test scenes, and explore role-based views (owner, family, guest) locally in your browser.",
  },
  {
    id: "assistant",
    question: "Does the assistant use AI or learn my habits?",
    answer:
      "No. The built-in assistant matches a fixed set of phrases locally in code—it is not a large language model and does not train on your behaviour. Unlock commands always require confirmation before running.",
  },
  {
    id: "offline",
    question: "What happens if my connection drops?",
    answer:
      "The dashboard displays the last known device state when offline. Safety-sensitive actions—locks, alarm mode changes, and scenes—are never queued while offline.",
  },
  {
    id: "gateway",
    question: "How do I connect real devices?",
    answer:
      "Real devices require configuring Firebase Authentication/Firestore and running the Node WebSocket + MQTT gateway (server/) with MQTT_URL pointed at your TLS-secured MQTT broker. Devices publish and subscribe on smarthome/{HOME_ID}/devices/{id}/... topics.",
  },
  {
    id: "store",
    question: "Are the store products and prices real?",
    answer:
      "No. The store currently shows sample products and placeholder prices. Stripe checkout is locked to test mode (sk_test_ keys only), and live keys are rejected by the server.",
  },
  {
    id: "alarm",
    question: "Is SmartHome Pro a certified alarm system?",
    answer:
      "No. SmartHome Pro is not a certified security alarm system and does not contact emergency services.",
  },
];

export default function SupportPage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>("demo");

  const filtered = FAQS.filter((faq) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-accent/15 text-accent">
            <HelpCircle size={28} />
          </span>
          <h1 className="text-3xl font-semibold sm:text-4xl">Support &amp; FAQ</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Answers about how the dashboard, phrase-matching assistant, demo simulation, and test-mode store work.
          </p>
        </div>

        <div className="relative mx-auto mt-8 max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input
            type="search"
            aria-label="Search help topics"
            placeholder="Search help topics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field !rounded-full !pl-11 !pr-4 !py-3"
          />
        </div>

        <section className="mt-10 space-y-3" aria-label="Frequently asked questions">
          {filtered.length === 0 ? (
            <div className="glass p-6 text-center text-muted">
              No matching help topics found. Try clearing your search.
            </div>
          ) : (
            filtered.map((faq) => {
              const open = openId === faq.id;
              return (
                <div key={faq.id} className="glass overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : faq.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left"
                  >
                    <h2 className="text-base font-semibold">{faq.question}</h2>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-line px-5 pb-5 pt-4 text-sm leading-relaxed text-muted">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>

        <section className="glass mt-12 p-6 sm:p-8 text-center">
          <h2 className="text-xl font-semibold">Explore the app</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
            Direct phone, email, live-chat, and warranty channels are not configured yet. You can test the app directly or review our draft legal pages below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="btn btn-primary">
              Open demo home
            </Link>
            <Link href="/products" className="btn">
              Browse sample store
            </Link>
            <Link href="/privacy" className="btn">
              Privacy (Draft)
            </Link>
            <Link href="/terms" className="btn">
              Terms (Draft)
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
