import { useState } from "react";
import { updateSong, errorMessage } from "../services/db";

function EditProject({ song, onSaved, onCancel }) {
  const [formData, setFormData] = useState({
    title: song.title ?? "",
    description: song.description ?? "",
    image: song.image ?? "",
    genre: song.genre ?? "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      onSaved(await updateSong(song.id, formData));
    } catch (err) {
      setError(errorMessage(err, "Couldn't save your changes."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="card edit-form">
      <h2>Edit song</h2>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="ep-title">Title</label>
          <input id="ep-title" name="title" className="input" value={formData.title} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="ep-genre">Genre</label>
          <input id="ep-genre" name="genre" className="input" value={formData.genre} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="ep-description">Description</label>
          <input id="ep-description" name="description" className="input" value={formData.description} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="ep-image">Cover image link</label>
          <input id="ep-image" name="image" type="url" className="input" value={formData.image} onChange={handleChange} placeholder="https://…" />
        </div>
      </div>
      {error && <p className="alert error-message">{error}</p>}
      <div className="row form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
export default EditProject;
