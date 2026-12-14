// Everything the app reads or writes in the database goes through here.
// Rows are converted to the camelCase shapes the components use.
import { supabase } from "./supabase";

const SONG_COLUMNS = "id, user_id, title, description, genre, image";
const TRACK_COLUMNS = "id, song_id, instructions, notes, times, durations, is_challenge, challenge_date, solution, solved";

const toSong = (row) =>
  row && { id: row.id, userId: row.user_id, title: row.title, description: row.description, genre: row.genre, image: row.image };

const toTrack = (row) =>
  row && {
    id: row.id,
    songId: row.song_id,
    instructions: row.instructions,
    notes: row.notes,
    times: row.times,
    durations: row.durations,
    isChallenge: row.is_challenge,
    challengeGame: row.challenge_date,
    solutionCg: row.solution,
    solved: row.solved,
  };

async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

const songFields = ({ title, description, genre, image }) => ({
  title: (title ?? "").trim(),
  description: (description ?? "").trim(),
  genre: (genre ?? "").trim(),
  image: (image ?? "").trim(),
});

// ---------- Songs ----------
export async function listRecentSongs(limit = 8) {
  const rows = await run(supabase.from("songs").select(SONG_COLUMNS).order("id", { ascending: false }).limit(limit));
  return rows.map(toSong);
}

export async function listMySongs(userId) {
  const rows = await run(supabase.from("songs").select(SONG_COLUMNS).eq("user_id", userId).order("id"));
  return rows.map(toSong);
}

export async function getSong(id) {
  return toSong(await run(supabase.from("songs").select(SONG_COLUMNS).eq("id", id).single()));
}

export async function createSong(fields) {
  return toSong(await run(supabase.from("songs").insert(songFields(fields)).select(SONG_COLUMNS).single()));
}

export async function updateSong(id, fields) {
  return toSong(await run(supabase.from("songs").update(songFields(fields)).eq("id", id).select(SONG_COLUMNS).single()));
}

export async function deleteSong(id) {
  await run(supabase.from("songs").delete().eq("id", id)); // its tracks are deleted with it
}

// New accounts get example songs automatically; this is for accounts that have none.
export async function addExampleSongs() {
  await run(supabase.rpc("add_example_songs"));
}

// ---------- Tracks ----------
export async function listTracks(songId) {
  const rows = await run(supabase.from("tracks").select(TRACK_COLUMNS).eq("song_id", songId).order("id"));
  return rows.map(toTrack);
}

export async function createTrack(track) {
  const row = {
    song_id: track.songId,
    instructions: track.instructions ?? "",
    notes: track.notes,
    times: track.times,
    durations: track.durations,
    is_challenge: Boolean(track.isChallenge),
    challenge_date: track.challengeGame ?? null,
    solution: track.solutionCg ?? [],
    solved: Boolean(track.solved),
  };
  return toTrack(await run(supabase.from("tracks").insert(row).select(TRACK_COLUMNS).single()));
}

export async function deleteTrack(id) {
  await run(supabase.from("tracks").delete().eq("id", id));
}

// ---------- Errors ----------
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  const message = error?.message || "";
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return "Can't reach the server. Check your internet connection and try again.";
  }
  if (error?.code === "PGRST116") return "That song doesn't exist, or it isn't yours.";
  if (error?.code === "42501") return "You don't have permission to do that.";
  if (error?.code === "P0001") return message; // friendly messages raised by the database itself
  return fallback;
}
