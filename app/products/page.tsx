"use client";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useHome } from "@/lib/client/home";
import { formatPrice, PRODUCT_CATEGORIES, PRODUCTS, type ProductCategory } from "@/lib/products";
import { useStore } from "@/store/useStore";

type SortOption = "name" | "price-asc" | "price-desc";

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | ProductCategory>("All");
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const addToCart = useStore((s) => s.addToCart);
  const { toast } = useHome();

  const filtered = PRODUCTS.filter(
    (p) => selectedCategory === "All" || p.category === selectedCategory
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "price-asc") return a.priceCents - b.priceCents;
    if (sortBy === "price-desc") return b.priceCents - a.priceCents;
    return a.name.localeCompare(b.name);
  });

  const handleAdd = (id: number, name: string) => {
    addToCart(id, 1);
    toast(`${name} added to cart (sample catalog)`);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Sample catalog</p>
            <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">SmartHome Pro Store</h1>
            <p className="mt-2 max-w-xl text-muted">
              Sample product listings and placeholder prices. Checkout runs in Stripe test mode only — no real orders or charges are processed.
            </p>
          </div>
          <Link href="/cart" className="btn self-start sm:self-auto">
            <ShoppingCart size={16} />
            View cart
          </Link>
        </div>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`btn !py-2 ${selectedCategory === category ? "btn-primary" : ""}`}
              >
                {category}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm text-muted">
            <span className="shrink-0">Sort by</span>
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="field !w-auto !py-2 text-sm"
            >
              <option value="name">Name (A–Z)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((product) => (
            <article key={product.id} className="glass group flex min-w-0 flex-col overflow-hidden p-4 transition-shadow duration-300 hover:shadow-[0_0_50px_-22px_var(--accent)]">
              <Link href={`/products/${product.id}`} className="block overflow-hidden rounded-2xl border border-line/60 bg-ink/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={encodeURI(product.image)}
                  alt={product.name}
                  className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              <div className="mt-4 flex flex-1 flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-accent">{product.category}</span>
                  <span className={product.inStock ? "text-ok" : "text-muted"}>
                    {product.inStock ? "Sample · Available" : "Out of stock"}
                  </span>
                </div>

                <h2 className="text-lg font-semibold leading-snug">
                  <Link href={`/products/${product.id}`} className="hover:text-accent transition-colors">
                    {product.name}
                  </Link>
                </h2>

                <p className="text-sm text-muted flex-1">{product.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {product.features.slice(0, 2).map((feature) => (
                    <span
                      key={feature}
                      className="rounded-full border border-line bg-ink/5 px-2.5 py-0.5 text-xs font-medium text-muted"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums">
                      {formatPrice(product.priceCents)}
                    </p>
                    <p className="text-[11px] text-muted">Sample price</p>
                  </div>
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => handleAdd(product.id, product.name)}
                    className={`btn ${product.inStock ? "btn-primary" : ""}`}
                  >
                    <ShoppingCart size={16} />
                    {product.inStock ? "Add to cart" : "Unavailable"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}