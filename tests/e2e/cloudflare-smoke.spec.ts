import { test, expect } from "@playwright/test";

const BASE = process.env.CF_BASE_URL ?? "https://understandtech.app";

test.describe("Cloudflare platform smoke", () => {
  test("API health is Workers + D1 healthy", async ({ request }) => {
    const res = await request.get(`${BASE}/api/health`);
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.service).toBe("understandtech");
    expect(body.runtime).toBe("cloudflare-workers");
    expect(body.checks?.database).toBe("ok");
  });

  test("marketing homepage renders hero", async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Master Tech/i);
    await expect(page.locator("text=Course Modules")).toBeVisible();
  });

  test("pricing page has tiers", async ({ page }) => {
    await page.goto(`${BASE}/pricing`);
    // Prefer .pricing-name — "Core Access" also appears in save copy, feature lists, and the comparison table.
    await expect(page.locator(".pricing-name").filter({ hasText: /^Core Access$/ })).toBeVisible();
    await expect(page.locator(".pricing-name").filter({ hasText: /^The Bootcamp$/ })).toBeVisible();
    await expect(page.locator(".price-currency").first()).toHaveText("$");
  });

  test("unauthenticated course redirects to login", async ({ page }) => {
    await page.goto(`${BASE}/courses/sec701`);
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Sign in|Create account|Claim/i);
  });

  test("AI gateway health responds", async ({ request }) => {
    const res = await request.get("https://ai.understandtech.app/health");
    expect(res.ok()).toBeTruthy();
  });
});
