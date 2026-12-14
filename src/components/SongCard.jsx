import FallbackImage from "./FallbackImage";
import defaultSong from "../assets/default-song.svg";

// Read-only song card (landing page and song page header).
function SongCard({ image, title, description, genre }) {
  return (
    <article className="song-card project-card">
      <FallbackImage src={image} fallback={defaultSong} className="song-card-cover" />
      <div className="song-card-body">
        <h3 className="song-card-title">{title || "Untitled song"}</h3>
        {description && <p className="song-card-desc">{description}</p>}
        {genre && <div className="song-card-footer"><span className="badge">{genre}</span></div>}
      </div>
    </article>
  );
}
export default SongCard;
