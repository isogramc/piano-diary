import { test, expect } from "@playwright/test";
import { USERS } from "./users.js";
import { savedSession, supabaseAs } from "./helpers.js";

// Runs as Bob, looking at Alice's things.
test.use({ storageState: USERS.bob.stateFile });

async function aliceSongWithTracks() {
  const aliceId = savedSession("alice").user.id;
  // Songs are public, so a logged-out client can find Alice's (her example songs have tracks).
  const { data, error } = await supabaseAs(null).from("songs").select("id, title").eq("user_id", aliceId).limit(1);
  if (error) throw error;
  return data[0];
}

test("Bob can see Alice's song but not her tracks, and can't edit it", async ({ page }) => {
  const song = await aliceSongWithTracks();
  test.skip(!song, "Alice has no songs - add example songs to her account first.");

  // Straight to the database as Bob: row-level security must return nothing.
  const { data: tracks, error } = await supabaseAs("bob").from("tracks").select("id").eq("song_id", song.id);
  expect(error).toBeNull();
  expect(tracks).toHaveLength(0);

  // And in the app.
  await page.goto(`/edit/${song.id}`);
  await expect(page.getByRole("heading", { name: song.title })).toBeVisible();
  await expect(page.locator(".track-count")).toContainText("private");
  await expect(page.locator(".track-item")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Edit song/ })).toHaveCount(0);
});

test("Bob can't change Alice's song through the API either", async () => {
  const song = await aliceSongWithTracks();
  test.skip(!song, "Alice has no songs.");
  const { data } = await supabaseAs("bob").from("songs").update({ title: "hacked" }).eq("id", song.id).select();
  expect(data ?? []).toHaveLength(0); // no rows changed
});
