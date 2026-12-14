import { useEffect, useRef, useState } from "react";
import { deleteTrack, errorMessage } from "../services/db";
import { playTrack, stopPlayback } from "../music/piano";
import { trackTitle, trackLength } from "../music/tracks";
import { PlayIcon, StopIcon, TrashIcon } from "./Icons";

// Play / stop / delete controls for one recorded track.
function Playback({ track, onDelete, onSelect, selected = false, showTitle = true }) {
  const [playing, setPlaying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const playingRef = useRef(false);
  playingRef.current = playing;

  // Stop the sound if this player disappears while it is playing.
  useEffect(() => () => { if (playingRef.current) stopPlayback(); }, []);

  if (!track?.notes?.length) return null;

  const handlePlay = async () => {
    setPlaying(true);
    await playTrack(track, { onEnd: () => setPlaying(false) });
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this track?")) return;
    setDeleting(true);
    try {
      if (playing) stopPlayback();
      await deleteTrack(track.id);
      onDelete?.(track.id);
    } catch (err) {
      alert(errorMessage(err, "Couldn't delete the track."));
      setDeleting(false);
    }
  };

  return (
    <div className="playback">
      {showTitle && onSelect && (
        <button type="button" className="playback-info track-select" onClick={() => onSelect(track)} aria-pressed={selected}>
          <span className="playback-title">{trackTitle(track)}</span>
          <span className="playback-meta">
            {trackLength(track)}
            {track.isChallenge && (
              <span className={`badge ${track.solved ? "badge-success" : "badge-ribbon"}`}>{track.solved ? "Solved" : "Not solved"}</span>
            )}
            {selected && <span className="badge badge-accent">In play-along</span>}
          </span>
        </button>
      )}
      {showTitle && !onSelect && (
        <div className="playback-info">
          <span className="playback-title">{trackTitle(track)}</span>
          <span className="playback-meta">
            {trackLength(track)}
            {track.isChallenge && (
              <span className={`badge ${track.solved ? "badge-success" : "badge-ribbon"}`}>{track.solved ? "Solved" : "Not solved"}</span>
            )}
          </span>
        </div>
      )}
      <div className="playback-buttons">
        {playing ? (
          <button className="icon-btn primary" onClick={stopPlayback} aria-label="Stop"><StopIcon width={16} height={16} /></button>
        ) : (
          <button className="icon-btn primary" onClick={handlePlay} aria-label="Play"><PlayIcon width={16} height={16} /></button>
        )}
        <button className="icon-btn danger" onClick={handleDelete} disabled={deleting} aria-label="Delete track" title="Delete track">
          <TrashIcon width={17} height={17} />
        </button>
      </div>
    </div>
  );
}
export default Playback
