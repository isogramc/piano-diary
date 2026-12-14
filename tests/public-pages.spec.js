import { test, expect } from "@playwright/test";

// Logged out: no saved session.

test("home page shows recent songs", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Practise a little every day/ })).toBeVisible();
  await expect(page.locator(".song-card").first()).toBeVisible();
});

test("a wrong password shows a clear message", async ({ page }) => {
  await page.goto("/");
  await page.locator(".site-nav").getByRole("button", { name: "Log in" }).click();
  await page.locator("#login-email").fill(process.env.TEST_USER_1_EMAIL);
  await page.locator("#login-password").fill("definitely-not-the-password");
  const submit = page.locator(".login-form button[type=submit]");
  await expect(submit).toBeEnabled({ timeout: 15_000 }); // waits for the CAPTCHA test key to pass
  await submit.click();
  await expect(page.getByRole("alert")).toContainText("Incorrect email or password.");
});
