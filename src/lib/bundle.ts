/**
 * The bundle offer: buy 5 short courses, get the 6th free.
 *
 * Kept in one place and shared by the catalogue (which shows the saving) and
 * the checkout (which applies it). The checkout recomputes everything from the
 * saved prices on the server, so the browser can never choose its own saving.
 *
 * To change the offer, change these two numbers.
 */
export const BUNDLE_BUY = 5;
export const BUNDLE_FREE = 1;

export type Priced = { key: string; cents: number };

export function priceBundle(items: Priced[]) {
  const subtotal = items.reduce((n, i) => n + i.cents, 0);
  const freeCount =
    Math.floor(items.length / (BUNDLE_BUY + BUNDLE_FREE)) * BUNDLE_FREE;

  // The cheapest ones are the free ones, so the offer never costs more than
  // it should.
  const free = new Set(
    [...items]
      .sort((a, b) => a.cents - b.cents)
      .slice(0, freeCount)
      .map((i) => i.key),
  );
  const saving = items
    .filter((i) => free.has(i.key))
    .reduce((n, i) => n + i.cents, 0);

  return { subtotal, saving, total: subtotal - saving, free };
}

/** How many more they need to add to unlock the next free one. */
export function untilNextFree(count: number) {
  const step = BUNDLE_BUY + BUNDLE_FREE;
  return step - (count % step);
}
