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

    let before = 0;
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
      // On a phone the button sits below the fold, so bring it into view
      // first: "Back" must return to exactly where the visitor clicked.
      await btn.scrollIntoViewIfNeeded();
      before = await page.evaluate(() => window.scrollY);
      await btn.click();
      await expect
        .poll(async () => Math.abs((await target.boundingBox())?.y ?? 9999), { timeout: 5000 })
        .toBeLessThan(250);
    }

    await page.getByRole("button", { name: "Back to where you were" }).click();
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before), { timeout: 5000 })
      .toBeLessThan(40);
  });
}
