import { test, expect } from "@playwright/test";

// While the Accelerator isn't open, Get Started must collect interest, not
// imply the visitor is about to start or pay.
test("coming-soon Accelerator asks for interest, not payment", async ({ page }) => {
  await page.goto("/get-started?program=accelerator");
  await expect(page.getByText("This program is coming soon")).toBeVisible();
  await expect(page.getByRole("button", { name: "Register my interest" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Pay for/ })).toHaveCount(0);
});

// "Tell me when it's ready" carries the course name into the contact form.
test("contact form is pre-filled from a coming-soon course", async ({ page }) => {
  await page.goto("/contact?course=" + encodeURIComponent("Resume & LinkedIn"));
  await expect(page.locator("textarea[name=message]")).toHaveValue(/Resume & LinkedIn/);
});

test("contact form ignores markup in the course name", async ({ page }) => {
  await page.goto("/contact?course=" + encodeURIComponent("<img src=x onerror=alert(1)>Hi"));
  const v = await page.locator("textarea[name=message]").inputValue();
  expect(v).not.toContain("<");
});

// Mustafa's December feedback.

// The short courses page sells first and shows the other programs at the bottom.
test("short courses page leads with the pitch, programs come last", async ({ page }) => {
  await page.goto("/catalogue");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/skills/i);
  await expect(page.getByText("Sound familiar?")).toBeVisible();
  const courses = await page.locator("#skills").boundingBox();
  const programs = await page.locator("#programs").boundingBox();
  expect(courses!.y).toBeLessThan(programs!.y);
  await expect(page.getByText("Our other programs")).toBeVisible();
});

// The Accelerator must not promise live feedback or a coach it doesn't provide.
test("accelerator page makes only promises the product keeps", async ({ page }) => {
  await page.goto("/students-graduates/14-day-accelerator");
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/mock interview/i);
  expect(text).not.toMatch(/daily coaching/i);
});

// Resources articles come from the admin and still open.
test("an article opens with its promo box", async ({ page }) => {
  await page.goto("/resources/effective-job-search-strategies");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("job search");
  await expect(page.locator("article")).toContainText(/Gap Analysis/);
});

test("an unknown article is a 404", async ({ page }) => {
  const res = await page.goto("/resources/this-article-does-not-exist");
  expect(res?.status()).toBe(404);
});
