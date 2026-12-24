"use client";
import { ArrowLeft, Check, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useHome } from "@/lib/client/home";
import { formatPrice, getProductById } from "@/lib/products";
import { useStore } from "@/store/useStore";

export default function ProductDetailsPage() {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const numericId = Number(rawId);
  const product = Number.isInteger(numericId) ? getProductById(numericId) : undefined;
  const addToCart = useStore((s) => s.addToCart);
  const { toast } = useHome();

  if (!product) {
    return (
      <div className="min-h-dvh flex flex-col">
        <SiteHeader />
        <main className="mx-auto grid max-w-2xl flex-1 place-content-center px-4 py-16 text-center">
          <div className="glass p-8">
            <h1 className="text-2xl font-semibold">Product not found</h1>
            <p className="mt-2 text-muted">That item isn&apos;t in the sample catalog.</p>
            <Link href="/products" className="btn btn-primary mt-6">
              Back to store
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <Link href="/products" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink transition-colors">
          <ArrowLeft size={16} />
          Back to store
        </Link>

        <div className="glass grid gap-8 p-6 md:grid-cols-2 md:p-8">
          <div className="overflow-hidden rounded-2xl border border-line/60 bg-ink/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={encodeURI(product.image)}
              alt={product.name}
              className="h-full max-h-[460px] w-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              {product.category} · Sample listing
            </p>
            <h1 className="mt-2 text-3xl font-semibold">{product.name}</h1>

            <div className="mt-4 flex items-baseline gap-3">
              <p className="font-display text-3xl font-semibold tabular-nums">
                {formatPrice(product.priceCents)}
              </p>
              <span className="text-xs text-muted">Sample price (Stripe test mode)</span>
            </div>

            <p className="mt-5 text-muted leading-relaxed">{product.description}</p>

            <div className="mt-6">
              <h2 className="text-sm font-semibold text-ink">Capabilities</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {product.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check size={16} className="shrink-0 text-ok" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 pt-4 border-t border-line">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => {
                  addToCart(product.id, 1);
                  toast(`${product.name} added to cart`);
                }}
                className={`btn flex-1 !py-3 ${product.inStock ? "btn-primary" : ""}`}
              >
                <ShoppingCart size={16} />
                {product.inStock ? "Add to cart" : "Out of stock"}
              </button>
              <Link href="/cart" className="btn !py-3">
                Go to cart
              </Link>
            </div>

            <p className="mt-4 text-xs text-muted">
              This is a sample catalog entry. Checkout uses Stripe test mode only, so no real payment or shipment takes place.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
