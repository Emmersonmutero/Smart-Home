import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getProductById } from "@/lib/products";

const MAX_ITEMS = 20;
const MAX_QUANTITY = 99;

interface RawItem {
  id?: unknown;
  quantity?: unknown;
}

function resolveOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (configured && /^https?:\/\//.test(configured)) return configured;
  const headerOrigin = req.headers.get("origin")?.trim().replace(/\/$/, "");
  if (headerOrigin && /^https?:\/\//.test(headerOrigin)) return headerOrigin;
  return "http://localhost:3000";
}

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    return NextResponse.json(
      { error: "Stripe test mode is not configured. Set a sk_test_ STRIPE_SECRET_KEY to enable checkout." },
      { status: 503 }
    );
  }
  if (!secretKey.startsWith("sk_test_")) {
    return NextResponse.json(
      { error: "Checkout is locked to Stripe test mode only. Live keys are rejected because catalog prices are sample data." },
      { status: 400 }
    );
  }

  let body: { cartItems?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawItems = body?.cartItems;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }
  if (rawItems.length > MAX_ITEMS) {
    return NextResponse.json({ error: `Maximum ${MAX_ITEMS} distinct items per checkout.` }, { status: 400 });
  }

  // Merge duplicate product IDs and validate strictly against server catalog prices.
  const merged = new Map<number, number>();
  for (const entry of rawItems as RawItem[]) {
    const id = Number(entry?.id);
    const quantity = Number(entry?.quantity);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return NextResponse.json(
        { error: `Quantity must be a whole number between 1 and ${MAX_QUANTITY}.` },
        { status: 400 }
      );
    }
    const product = getProductById(id);
    if (!product) {
      return NextResponse.json({ error: `Unknown product ID: ${id}.` }, { status: 400 });
    }
    if (!product.inStock) {
      return NextResponse.json({ error: `${product.name} is currently out of stock.` }, { status: 400 });
    }
    const nextQty = (merged.get(id) ?? 0) + quantity;
    if (nextQty > MAX_QUANTITY) {
      return NextResponse.json(
        { error: `Maximum quantity of ${MAX_QUANTITY} exceeded for ${product.name}.` },
        { status: 400 }
      );
    }
    merged.set(id, nextQty);
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  for (const [id, quantity] of merged.entries()) {
    const product = getProductById(id)!;
    lineItems.push({
      price_data: {
        currency: "usd",
        product_data: {
          name: `${product.name} (Sample — Test mode)`,
          description: product.description,
        },
        unit_amount: product.priceCents,
      },
      quantity,
    });
  }

  const origin = resolveOrigin(req);

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      metadata: {
        catalog_mode: "sample_test_mode",
      },
      success_url: `${origin}/cart?success=true`,
      cancel_url: `${origin}/cart?canceled=true`,
    });

    return NextResponse.json({ sessionId: session.id, url: session.url, testMode: true });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json({ error: "Error creating Stripe test checkout session." }, { status: 500 });
  }
}
