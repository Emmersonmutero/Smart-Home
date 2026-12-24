import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata = {
  title: "Privacy Policy (Draft) — SmartHome Pro",
  description: "Draft privacy policy for SmartHome Pro awaiting owner review.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="glass mb-8 border-lamp/50 bg-lamp/10 p-4 text-sm">
          <p className="font-semibold text-ink">Draft for owner review</p>
          <p className="mt-1 text-muted">
            This privacy policy is a draft placeholder summarizing how this codebase handles data today. Review and adapt it with your legal details and contact information before accepting real customers or live devices.
          </p>
        </div>

        <article className="glass space-y-6 p-6 sm:p-8">
          <header>
            <h1 className="text-3xl font-semibold">Privacy Policy (Draft)</h1>
            <p className="mt-2 text-sm text-muted">Status: Draft — pending owner review and contact details.</p>
          </header>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">1. Demo mode (no environment variables)</h2>
            <p className="text-sm leading-relaxed text-muted">
              When Firebase and the gateway are not configured, accounts, roles, simulated device states, and shopping cart items are stored locally in your browser&apos;s `localStorage`. Nothing is sent to a SmartHome Pro backend database. Demo mode has no security and must not be used with real passwords or real devices.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">2. Connected mode (when configured by the owner)</h2>
            <p className="text-sm leading-relaxed text-muted">
              If the operator configures Firebase (Authentication, Firestore, Storage, Cloud Messaging) and the WebSocket/MQTT gateway, authentication records, member roles, device states, logs, and optional uploaded avatars are processed through those configured services.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">3. Store &amp; Stripe test mode</h2>
            <p className="text-sm leading-relaxed text-muted">
              The store currently displays sample products and prices. Checkout is restricted to Stripe test mode (`sk_test_` keys only). If you click Checkout when test mode is configured, you are redirected to Stripe&apos;s hosted test checkout page.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">4. Offline caching</h2>
            <p className="text-sm leading-relaxed text-muted">
              In production builds, the service worker caches same-origin static pages and assets for offline viewing. It is configured never to cache `/api/` or payment/checkout responses.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">5. Operator contact details</h2>
            <p className="text-sm leading-relaxed text-muted">
              [To be added by the site owner before publication.]
            </p>
          </section>

          <div className="border-t border-line pt-4">
            <Link href="/terms" className="text-sm font-semibold text-accent hover:underline">
              Read draft Terms of Service →
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
