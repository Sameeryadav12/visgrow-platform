import { test, expect } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test.describe("discontinued features are unreachable", () => {
  const redirected: Array<[string, string]> = [
    ["/students-graduates/14-day-accelerator", "/students-graduates"],
    ["/catalogue", "/academy"],
    ["/academy/courses", "/academy"],
    ["/sign-in", "/"],
    ["/portal", "/"],
    ["/my-program", "/"],
    ["/my-academy", "/"],
    ["/my-courses", "/"],
    ["/payment/success", "/"],
  ];
  for (const [from, to] of redirected) {
    test(`${from} redirects to ${to}`, async ({ page }) => {
      await page.goto(from);
      expect(new URL(page.url()).pathname).toBe(to);
    });
  }

  for (const api of ["/api/checkout", "/api/webhooks/stripe", "/api/cron/daily", "/api/lms/progress", "/api/portal/profile", "/api/seed", "/api/scorecard"]) {
    test(`${api} is gone`, async ({ request }) => {
      const res = await request.post(api, { data: {} });
      expect([404, 405]).toContain(res.status());
    });
  }

  test("the lead export needs a login", async ({ request }) => {
    const res = await request.get("/api/enquiries/export");
    expect([401, 403]).toContain(res.status());
  });
});
