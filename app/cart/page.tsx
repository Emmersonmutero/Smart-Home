"use client";
import { AlertCircle, CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useHome } from "@/lib/client/home";
import { formatPrice, getProductById } from "@/lib/products";
import { useStore } from "@/store/useStore";

function CartContent() {
  const { cartItems, updateCartItemQuantity, removeFromCart, clearCart } = useStore();
  const { toast } = useHome();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const succeeded = searchParams.get("success") === "true";
  const canceled = searchParams.get("canceled") === "true";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (succeeded && mounted && cartItems.length > 0) {
      clearCart();
    }
  }, [succeeded, mounted, cartItems.length, clearCart]);

  const resolvedItems = mounted
    ? cartItems
        .map((entry) => {
          const product = getProductById(entry.id);
          return product ? { product, quantity: entry.quantity } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
    : [];

  const subtotalCents = resolvedItems.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems: resolvedItems.map((i) => ({ id: i.product.id, quantity: i.quantity })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      toast(data.error || "Unable to start test-mode checkout.", "error");
    } catch {
      toast("Network error starting checkout.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lamp/50 bg-lamp/15 px-3 py-1 text-xs font-semibold text-lamp">
            Test mode
          </span>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Shopping Cart</h1>
          <p className="mt-1 text-sm text-muted">
            Sample catalog checkout. Prices are verified on the server and Stripe runs in test mode only.
          </p>
        </div>
      </div>

      {succeeded && (
        <div role="status" className="glass mb-6 flex items-start gap-3 border-ok/40 p-5">
          <CheckCircle2 className="shrink-0 text-ok" size={20} />
          <div>
            <p className="font-semibold">Test-mode checkout completed</p>
            <p className="text-sm text-muted">
              No real charge was made and no physical order will ship.
            </p>
          </div>
        </div>
      )}

      {canceled && (
        <div role="status" className="glass mb-6 flex items-start gap-3 border-lamp/40 p-5">
          <AlertCircle className="shrink-0 text-lamp" size={20} />
          <div>
            <p className="font-semibold">Checkout canceled</p>
            <p className="text-sm text-muted">Your sample cart items are still saved below.</p>
          </div>
        </div>
      )}

      {!mounted ? (
        <div className="glass p-12 text-center text-muted">Loading cart…</div>
      ) : resolvedItems.length === 0 ? (
        <div className="glass p-12 text-center">
          <ShoppingBag className="mx-auto text-muted" size={48} />
          <h2 className="mt-4 text-2xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-muted">Browse the sample catalog to test adding items and checkout.</p>
          <Link href="/products" className="btn btn-primary mt-6">
            Browse sample store
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="space-y-4">
              {resolvedItems.map(({ product, quantity }) => (
                <li key={product.id} className="glass flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <Link
                    href={`/products/${product.id}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-xl border border-line/60 bg-ink/5 sm:w-24"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={encodeURI(product.image)}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link href={`/products/${product.id}`} className="font-semibold hover:text-accent">
                          {product.name}
                        </Link>
                        <p className="text-xs text-muted">
                          {formatPrice(product.priceCents)} each · sample price
                        </p>
                      </div>
                      <p className="font-display font-semibold tabular-nums">
                        {formatPrice(product.priceCents * quantity)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() => updateCartItemQuantity(product.id, quantity - 1)}
                          className="btn !size-8 !p-0"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() => updateCartItemQuantity(product.id, quantity + 1)}
                          className="btn !size-8 !p-0"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-bad hover:opacity-80"
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4">
            <div className="glass sticky top-24 p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Order summary</h2>
                <span className="rounded-full border border-lamp/40 bg-lamp/15 px-2.5 py-0.5 text-[11px] font-semibold text-lamp">
                  Test mode
                </span>
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-muted">
                  <dt>Sample subtotal</dt>
                  <dd className="font-semibold text-ink tabular-nums">{formatPrice(subtotalCents)}</dd>
                </div>
                <div className="border-t border-line pt-3 flex justify-between text-base font-semibold">
                  <dt>Estimated total (Test mode)</dt>
                  <dd className="font-display tabular-nums">{formatPrice(subtotalCents)}</dd>
                </div>
              </dl>

              <p className="mt-3 text-xs text-muted">
                Taxes, shipping, return windows, and warranties are not configured for this sample catalog. Final line-item prices are always fetched from the server.
              </p>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isProcessing}
                className="btn btn-primary mt-6 w-full !py-3"
              >
                {isProcessing ? "Starting test checkout…" : "Checkout (Test mode)"}
              </button>

              <Link href="/products" className="btn mt-3 w-full">
                Continue browsing
              </Link>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function CartPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <Suspense fallback={<main className="mx-auto max-w-6xl flex-1 px-4 py-10 text-muted">Loading cart…</main>}>
        <CartContent />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
