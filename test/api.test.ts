import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { db, resetDb } from "../src/db";

beforeEach(() => resetDb());

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  app.request(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

describe("API", () => {
  it("lists products", async () => {
    const res = await app.request("/products");
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data: unknown[] };
    expect(json.data.length).toBe(4);
  });

  it("refuses to place an order without a user", async () => {
    const res = await post("/orders", { lines: [{ productId: 1, quantity: 1 }] });
    expect(res.status).toBe(401);
  });

  it("places an order at the standard price for a first-time customer", async () => {
    const res = await post(
      "/orders",
      { lines: [{ productId: 1, quantity: 1 }] },
      { "x-user-id": "u_alice" },
    );
    expect(res.status).toBe(201);
    const json = (await res.json()) as { data: { total: string; status: string } };
    expect(json.data.status).toBe("pending");
    expect(json.data.total).toBe("153.99");
  });

  it("rejects an unknown product", async () => {
    const res = await post(
      "/orders",
      { lines: [{ productId: 999, quantity: 1 }] },
      { "x-user-id": "u_alice" },
    );
    expect(res.status).toBe(400);
  });

  it("hides other patients' orders (404, not the order)", async () => {
    // Regression: GET /orders/:id used to return ANY patient's order,
    // leaking personal data to any logged-in user.
    const placed = await post(
      "/orders",
      { lines: [{ productId: 1, quantity: 1 }] },
      { "x-user-id": "u_alice" },
    );
    const { data } = (await placed.json()) as { data: { id: number } };

    const res = await app.request(`/orders/${data.id}`, {
      headers: { "x-user-id": "u_bob" },
    });
    expect(res.status).toBe(404);
  });

  it("rejects a zero or fractional quantity", async () => {
    // Regression: quantity used to accept any number, so 0 or 1.5 pens
    // produced orders with a wrong or nonsensical total.
    for (const quantity of [0, 1.5, -1]) {
      const res = await post(
        "/orders",
        { lines: [{ productId: 1, quantity }] },
        { "x-user-id": "u_alice" },
      );
      expect(res.status).toBe(400);
    }
  });

  it("ignores a duplicate payment webhook and credits the referrer once", async () => {
    // Regression: a retried webhook used to re-apply the referral reward,
    // and a second order's payment used to credit the referrer again even
    // though the reward is for the friend's FIRST order only.
    await post(
      "/orders",
      { lines: [{ productId: 1, quantity: 1 }] },
      { "x-user-id": "u_bob" },
    );
    await post(
      "/webhooks/payment",
      { orderId: 1, paymentId: "pay_1", status: "paid" },
      { "x-webhook-secret": "test-secret" },
    );
    // duplicate delivery of the same event
    await post(
      "/webhooks/payment",
      { orderId: 1, paymentId: "pay_1", status: "paid" },
      { "x-webhook-secret": "test-secret" },
    );
    // a later (non-first) order, also paid
    await post(
      "/orders",
      { lines: [{ productId: 2, quantity: 1 }] },
      { "x-user-id": "u_bob" },
    );
    await post(
      "/webhooks/payment",
      { orderId: 2, paymentId: "pay_2", status: "paid" },
      { "x-webhook-secret": "test-secret" },
    );

    const alice = db.users.find((u) => u.id === "u_alice");
    expect(alice?.credit).toBe("5.00");
  });
});
