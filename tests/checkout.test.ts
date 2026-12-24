import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "../app/api/stripe/checkout/route";

const makeReq = (body: unknown) =>
  new Request("http://localhost:3000/api/stripe/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

test("Stripe checkout rejects missing key and live keys", async () => {
  const prev = process.env.STRIPE_SECRET_KEY;
  try {
    delete process.env.STRIPE_SECRET_KEY;
    const noKey = await POST(makeReq({ cartItems: [{ id: 1, quantity: 1 }] }));
    assert.equal(noKey.status, 503);

    process.env.STRIPE_SECRET_KEY = "sk_live_not_allowed";
    const liveKey = await POST(makeReq({ cartItems: [{ id: 1, quantity: 1 }] }));
    assert.equal(liveKey.status, 400);
  } finally {
    if (prev === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prev;
  }
});

test("Stripe checkout validates product IDs, stock, and quantities", async () => {
  const prev = process.env.STRIPE_SECRET_KEY;
  try {
    process.env.STRIPE_SECRET_KEY = "sk_test_validation_only";

    assert.equal((await POST(makeReq({ cartItems: [] }))).status, 400);
    assert.equal((await POST(makeReq({ cartItems: [{ id: 999, quantity: 1 }] }))).status, 400);
    assert.equal((await POST(makeReq({ cartItems: [{ id: 1, quantity: 0 }] }))).status, 400);
    assert.equal((await POST(makeReq({ cartItems: [{ id: 1, quantity: 1.5 }] }))).status, 400);
    assert.equal((await POST(makeReq({ cartItems: [{ id: 1, quantity: 100 }] }))).status, 400);
    assert.equal((await POST(makeReq({ cartItems: [{ id: 5, quantity: 1 }] }))).status, 400);
    assert.equal(
      (await POST(makeReq({ cartItems: [{ id: 1, quantity: 50 }, { id: 1, quantity: 50 }] }))).status,
      400
    );
  } finally {
    if (prev === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prev;
  }
});
