import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata = {
  title: "Terms of Service (Draft) — SmartHome Pro",
  description: "Draft terms of service for SmartHome Pro awaiting owner review.",
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="glass mb-8 border-lamp/50 bg-lamp/10 p-4 text-sm">
          <p className="font-semibold text-ink">Draft for owner review</p>
          <p className="mt-1 text-muted">
            These terms of service are a draft placeholder awaiting review, governing law, business details, return/warranty policies, and real product pricing before commercial launch.
          </p>
        </div>

        <article className="glass space-y-6 p-6 sm:p-8">
          <header>
            <h1 className="text-3xl font-semibold">Terms of Service (Draft)</h1>
            <p className="mt-2 text-sm text-muted">Status: Draft — pending owner review and business details.</p>
          </header>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">1. Demo environment</h2>
            <p className="text-sm leading-relaxed text-muted">
              Without backend credentials configured, SmartHome Pro runs a simulated browser demo. Demo controls do not operate physical hardware and demo accounts do not provide real security.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">2. Safety &amp; emergency disclaimer</h2>
            <p className="text-sm leading-relaxed text-muted">
              SmartHome Pro is not a certified alarm system and does not contact emergency services. Do not rely on it for life-safety or critical security monitoring.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">3. Assistant limitations</h2>
            <p className="text-sm leading-relaxed text-muted">
              The built-in assistant matches a fixed set of phrases locally. It is not a large language model and does not learn user preferences.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">4. Sample store &amp; test-mode checkout</h2>
            <p className="text-sm leading-relaxed text-muted">
              All products and prices currently shown in the store are sample data. Checkout is restricted to Stripe test mode (`sk_test_` keys only). No binding sales contracts, real charges, shipping commitments, returns, or warranties are in effect until replaced with verified policies.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">5. Governing law &amp; contact</h2>
            <p className="text-sm leading-relaxed text-muted">
              [To be added by the site owner before publication.]
            </p>
          </section>

          <div className="border-t border-line pt-4">
            <Link href="/privacy" className="text-sm font-semibold text-accent hover:underline">
              Read draft Privacy Policy →
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
