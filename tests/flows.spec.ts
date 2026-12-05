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
