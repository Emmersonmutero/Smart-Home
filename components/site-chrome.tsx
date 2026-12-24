"use client";
import { Menu, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { Logo, ThemeToggle } from "./ui";

const NAV_LINKS = [
  { href: "/products", label: "Store" },
  { href: "/support", label: "Support" },
  { href: "/dashboard", label: "Demo home" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const cartItems = useStore((s) => s.cartItems);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? cartItems.reduce((sum, item) => sum + item.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Logo />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active ? "bg-accent/15 text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="btn relative !overflow-visible !p-2.5 after:!hidden"
          >
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-[#0b1020]">
                {cartCount}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <Link href="/login" className="btn hidden sm:inline-flex">
            Sign in
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="btn !p-2.5 md:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-line/60 bg-bg/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-ink hover:bg-ink/5"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="btn btn-primary mt-2 w-full"
            >
              Sign in
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-display font-semibold text-ink">SmartHome Pro</p>
          <p>© {new Date().getFullYear()} SmartHome Pro. Demo controls run on simulated devices unless connected to a gateway.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/products" className="hover:text-ink transition-colors">
            Store
          </Link>
          <Link href="/cart" className="hover:text-ink transition-colors">
            Cart
          </Link>
          <Link href="/support" className="hover:text-ink transition-colors">
            Support
          </Link>
          <Link href="/login" className="hover:text-ink transition-colors">
            Sign in
          </Link>
          <Link href="/privacy" className="hover:text-ink transition-colors">
            Privacy (Draft)
          </Link>
          <Link href="/terms" className="hover:text-ink transition-colors">
            Terms (Draft)
          </Link>
        </nav>
      </div>
    </footer>
  );
}
