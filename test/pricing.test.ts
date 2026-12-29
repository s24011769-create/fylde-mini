import { describe, expect, it } from "vitest";
import { db, resetDb } from "../src/db";
import type { Order } from "../src/types";
import { computeTotals, isPriceLockActive, lastSinglePenDispatch } from "../src/lib/pricing";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2027-01-20T10:00:00Z");

describe("isPriceLockActive", () => {
  it("is off when there was no previous single pen", () => {
    expect(isPriceLockActive(null, now)).toBe(false);
  });
  it("is on 24 days after dispatch", () => {
    expect(isPriceLockActive(new Date(now.getTime() - 24 * DAY), now)).toBe(true);
  });
  it("is off 25 days and 1 hour after dispatch", () => {
    const dispatched = new Date(now.getTime() - 25 * DAY - 60 * 60 * 1000);
    expect(isPriceLockActive(dispatched, now)).toBe(false);
  });
});

describe("computeTotals", () => {
  resetDb();

  it("adds delivery to a zero-VAT order", () => {
    const t = computeTotals(
      [{ productId: 1, quantity: 1, unitPrice: "109.00" }],
      db.products,
      "4.99",
    );
    expect(t).toEqual({
      subtotal: "109.00",
      vat: "0.00",
      delivery: "4.99",
      total: "113.99",
    });
  });

  it("works out the VAT included in a 20% item", () => {
    const t = computeTotals(
      [{ productId: 3, quantity: 1, unitPrice: "12.00" }],
      db.products,
      "4.99",
    );
    expect(t.vat).toBe("2.00");
    expect(t.total).toBe("16.99");
  });
});

describe("lastSinglePenDispatch", () => {
  resetDb();

  it("picks the MOST RECENT dispatched pen order, not the first in the list", () => {
    // Regression: used to return the FIRST match, so an older dispatch kept
    // the lock alive after a newer dispatch had already expired it.
    const old = new Date("2026-11-01T10:00:00Z");
    const recent = new Date("2026-12-01T10:00:00Z");
    const orders: Order[] = [
      { id: 1, userId: "u", status: "dispatched", lines: [{ productId: 1, quantity: 1, unitPrice: "149.00" }], subtotal: "149.00", vat: "0.00", delivery: "4.99", total: "153.99", createdAt: old, dispatchedAt: old, paymentId: "p1" },
      { id: 2, userId: "u", status: "dispatched", lines: [{ productId: 2, quantity: 1, unitPrice: "199.00" }], subtotal: "199.00", vat: "0.00", delivery: "4.99", total: "203.99", createdAt: recent, dispatchedAt: recent, paymentId: "p2" },
    ];
    expect(lastSinglePenDispatch(orders, db.products)).toEqual(recent);
  });
});
