import { test, expect } from "@playwright/test";

// "See what's included"-style buttons must scroll every time, not just once,
// and a Back button must return the visitor to where they clicked.
const pages: Array<[string, string, string]> = [
  ["/students-graduates/career-strategy-gap-analysis", "#whats-included", "whats-included"],
  ["/students-graduates/career-coaching", "#what-you-get", "what-you-get"],
  ["/students-graduates/hosted-internships", "#whats-different", "whats-different"],
];

for (const [path, hash, id] of pages) {
  test(`on-page button works repeatedly and Back returns: ${path}`, async ({ page }) => {
    await page.goto(path);
    const btn = page.locator(`main a[href="${hash}"]`).first();
    const target = page.locator(`#${id}`);

    // Record where the page was scrolled at the instant of each click, which
    // is where "Back" must return to. (On a phone Playwright scrolls the
    // button into view first, so this isn't simply 0.)
    await page.evaluate(() => {
      document.addEventListener("click", () => ((window as unknown as { __y: number }).__y = window.scrollY), true);
    });

    // Wait until smooth scrolling has finished.
    const settle = async () => {
      let last = -1;
      await expect
        .poll(async () => {
          const y = await page.evaluate(() => window.scrollY);
          const stable = y === last;
          last = y;
          return stable;
        }, { timeout: 8000, intervals: [250] })
        .toBe(true);
    };

    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await settle();
      await btn.click();
      await expect
        .poll(async () => Math.abs((await target.boundingBox())?.y ?? 9999), { timeout: 5000 })
        .toBeLessThan(250);
      await settle();
    }

    const before = await page.evaluate(() => (window as unknown as { __y: number }).__y);
    await page.getByRole("button", { name: "Back to where you were" }).click();
    await settle();
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(40);
  });
}
