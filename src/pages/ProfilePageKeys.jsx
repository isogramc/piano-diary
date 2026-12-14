import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import PlaybackKeyboard from '../components/PlaybackKeyboard'
import EditProject from '../components/EditProject'
import SelectableList from '../components/SelectableList'
import FallbackImage from '../components/FallbackImage'
import { BackIcon, EditIcon } from '../components/Icons'
import defaultSong from '../assets/default-song.svg'
import { getSong, listTracks, errorMessage } from '../services/db'
import { getPiano } from '../music/piano'
import { useAuth } from '../context/auth.context'
import './styles/ProfilePageKeys.css'

const trackCountText = (count) => (count === 0 ? 'no tracks' : count === 1 ? '1 track' : `${count} tracks`);

function ProfilePageKeys() {
  const { songId } = useParams();
  const { user } = useAuth();

  const [song, setSong] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [error, setError] = useState('');
  const [showEdit, setShowEdit] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);

  useEffect(() => {
    getPiano();
    Promise.all([getSong(songId), listTracks(songId)])
      .then(([songData, trackList]) => {
        setSong(songData);
        setTracks(trackList);
        setSelectedTrack(trackList[0] ?? null);
      })
      .catch((err) => setError(errorMessage(err, "Couldn't load this song.")));
  }, [songId]);

  const handleSaved = (updated) => {
    setSong(updated);
    setShowEdit(false);
  };

  const handleTrackDeleted = (id) => {
    const remaining = tracks.filter((t) => t.id !== id);
    setTracks(remaining);
    if (selectedTrack?.id === id) setSelectedTrack(remaining[0] ?? null);
  };

  const backLink = (
    <Link to="/profile" className="btn btn-ghost back-link"><BackIcon width={18} height={18} /> Practice room</Link>
  );

  if (error) {
    return (
      <div className="page">
        {backLink}
        <p className="alert error-message">{error}</p>
      </div>
    );
  }
  if (!song) return <div className="page"><p className="muted">Loading…</p></div>;
  const isOwner = song.userId === user?.id;

  return (
    <div className="page song-page">
      {backLink}

      <header className="song-hero card song-banner">
        <FallbackImage src={song.image} fallback={defaultSong} className="song-hero-cover" />
        <div className="song-hero-text">
          <span className="eyebrow">Song</span>
          <h1>{song.title || 'Untitled song'}</h1>
          {song.description && <p>{song.description}</p>}
          <div className="row">
            {song.genre && <span className="badge">{song.genre}</span>}
            <span className="small muted track-count">
              {isOwner ? `You have recorded ${trackCountText(tracks.length)} for ${song.title}` : 'Tracks on this song are private to its owner'}
            </span>
          </div>
        </div>
        {isOwner && !showEdit && (
          <button className="btn btn-secondary song-hero-edit" onClick={() => setShowEdit(true)}>
            <EditIcon width={17} height={17} /> Edit song
          </button>
        )}
      </header>

      {showEdit && <EditProject song={song} onSaved={handleSaved} onCancel={() => setShowEdit(false)} />}

      <div className="song-layout">
        <section className="card tracks-card">
          <div className="card-header">
            <div>
              <h2>Tracks</h2>
              <p className="muted">Click a track to load it into the play-along.</p>
            </div>
          </div>
          <SelectableList tracks={tracks} selectedId={selectedTrack?.id} handleSelected={setSelectedTrack} onDelete={handleTrackDeleted} />
        </section>
        <PlaybackKeyboard track={selectedTrack} />
      </div>
    </div>
  );
}

export default ProfilePageKeys
