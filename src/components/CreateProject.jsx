import { useState } from "react";
import { createSong, errorMessage } from "../services/db";
import { CloseIcon } from "./Icons";

const EMPTY = { title: "", description: "", image: "", genre: "" };

// "New song" dialog.
function CreateProject({ onCreated, onClose }) {
  const [formData, setFormData] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createSong(formData); // the database adds your user id
      setFormData(EMPTY);
      onCreated();
    } catch (err) {
      setError(errorMessage(err, "Couldn't create the song."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="new-song-title" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><CloseIcon /></button>
        <h2 id="new-song-title">New song</h2>
        <p>A song is a folder for the tracks you record while learning it.</p>
        <form onSubmit={create} className="auth-form create-form">
          <div className="field">
            <label htmlFor="cp-title">Title</label>
            <input id="cp-title" name="title" className="input" value={formData.title} onChange={handleChange} required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="cp-description">Description <span className="muted">(optional)</span></label>
            <input id="cp-description" name="description" className="input" value={formData.description} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="cp-genre">Genre <span className="muted">(optional)</span></label>
            <input id="cp-genre" name="genre" className="input" value={formData.genre} onChange={handleChange} placeholder="e.g. classical, pop" />
          </div>
          <div className="field">
            <label htmlFor="cp-image">Cover image link <span className="muted">(optional)</span></label>
            <input id="cp-image" name="image" type="url" className="input" value={formData.image} onChange={handleChange} placeholder="https://…" />
          </div>
          {error && <p className="alert error-message">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? "Creating…" : "Create song"}</button>
        </form>
      </div>
    </div>
  );
}
export default CreateProject;
