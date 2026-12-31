import { test, expect } from "@playwright/test";

const FORBIDDEN = /accelerator|short course|customer portal|sign in|checkout|self-paced/i;

test("get-started is an enquiry page, not a checkout", async ({ page }) => {
  await page.goto("/get-started?program=gap");
  await expect(page.locator("form")).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(FORBIDDEN);
});

test("key pages mention no discontinued services", async ({ page }) => {
  for (const p of ["/", "/academy", "/students-graduates", "/students-graduates/career-coaching", "/students-graduates/hosted-internships", "/students-graduates/career-strategy-gap-analysis", "/employers", "/education-partners", "/about", "/contact", "/masterclass"]) {
    await page.goto(p);
    const text = await page.locator("body").innerText();
    expect(text, p).not.toMatch(FORBIDDEN);
  }
});

test("scorecard has no email-results step", async ({ page }) => {
  await page.goto("/scorecard");
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/email me my results/i);
});

test("an article opens", async ({ page }) => {
  await page.goto("/resources/effective-job-search-strategies");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("an unknown article is a 404", async ({ page }) => {
  const res = await page.goto("/resources/this-article-does-not-exist");
  expect(res?.status()).toBe(404);
});
