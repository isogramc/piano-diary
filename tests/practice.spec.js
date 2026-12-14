import { test, expect } from "@playwright/test";
import { USERS } from "./users.js";

// Runs as Alice, reusing her saved session (no login).
test.use({ storageState: USERS.alice.stateFile });

test("record a track into a new song, see it on the song page, then clean up", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept()); // "Delete this song?" confirmations
  const title = `E2E song ${Date.now()}`;

  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Your songs" })).toBeVisible();

  await page.getByRole("button", { name: "New song" }).click();
  await page.locator("#cp-title").fill(title);
  await page.getByRole("button", { name: "Create song" }).click();
  await expect(page.locator(".song-row-title", { hasText: title })).toBeVisible();

  try {
    await page.getByLabel("Song to record into").selectOption({ label: title });
    await page.getByRole("button", { name: "Record", exact: true }).click();

    // Hold C3 for a while, tap D3.
    await page.keyboard.down("KeyZ");
    await page.waitForTimeout(600);
    await page.keyboard.up("KeyZ");
    await page.keyboard.press("KeyX");
    await expect(page.locator(".note-chip")).toHaveText(["C3", "D3"]);

    await page.locator("#track-instructions").fill("e2e take");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.locator(".save-message")).toContainText("Track saved");

    await page.locator(".song-row-title", { hasText: title }).click();
    await expect(page.locator(".track-count")).toContainText("1 track");
    await expect(page.locator(".track-item")).toContainText("E2e take");
  } finally {
    // Keep the fixed account tidy, even if the test failed half-way.
    await page.goto("/profile");
    await page.locator(".song-row", { hasText: title }).getByRole("button", { name: /Delete/ }).click();
    await expect(page.locator(".song-row-title", { hasText: title })).toHaveCount(0);
  }
});
