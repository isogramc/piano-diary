import { trackDuration } from "./notes";

export const trackTitle = (track) => {
  if (track.isChallenge) return `Daily challenge${track.challengeGame ? ` · ${track.challengeGame}` : ""}`;
  const text = track.instructions?.trim() || "Untitled track";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const trackLength = (track) => `${track.notes.length} notes · ${Math.max(1, Math.round(trackDuration(track)))}s`;
