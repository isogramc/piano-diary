import Playback from './Playback'

function SelectableList({ tracks, selectedId, handleSelected, onDelete }) {
  if (!tracks.length) return <p className="empty-state">No tracks yet. Record one from your practice room.</p>;

  return (
    <ul className="track-list selectable-list">
      {tracks.map((track) => (
        <li key={track.id} className={`track-item list-item ${selectedId === track.id ? 'active' : ''}`}>
          <Playback track={track} onDelete={onDelete} onSelect={handleSelected} selected={selectedId === track.id} />
        </li>
      ))}
    </ul>
  );
}

export default SelectableList
