import { Link } from "react-router";
import FallbackImage from "./FallbackImage";
import defaultSong from "../assets/default-song.svg";
import { TrashIcon } from "./Icons";

// One of your own songs in the workspace sidebar.
function SongRow({ id, image, title, description, handleDelete }) {
  return (
    <li className="song-row project-card">
      <FallbackImage src={image} fallback={defaultSong} className="song-row-cover" />
      <div className="song-row-text">
        <Link to={`/edit/${id}`} className="song-row-title">{title || "Untitled song"}</Link>
        {description && <div className="song-row-desc">{description}</div>}
      </div>
      <button className="icon-btn danger" onClick={() => handleDelete(id)} aria-label={`Delete ${title || "song"}`} title="Delete song">
        <TrashIcon width={17} height={17} />
      </button>
    </li>
  );
}
export default SongRow;
