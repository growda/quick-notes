import { useEffect, useState } from 'react';
import { createNote, deleteNote, fetchNotes, updateNote } from './services/api';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchNotes().then(setNotes).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const text = content.trim();
    if (!text || busy) return;

    setError(null);
    setBusy(true);
    try {
      const created = await createNote(text);
      setNotes((prev) => [...prev, created]);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add note');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (e, id) => {
    e.preventDefault();
    const text = editingContent.trim();
    if (!text || busy) return;

    setError(null);
    setBusy(true);
    try {
      const updated = await updateNote(id, text);
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      setEditingId(null);
      setEditingContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (busy) return;

    setError(null);
    setBusy(true);
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditingContent('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <h1>Quick Notes</h1>

      <form onSubmit={handleAdd} className="note-form">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a quick note..."
          aria-label="New note"
          required
          disabled={loading || busy}
        />
        <button type="submit" disabled={loading || busy || !content.trim()}>
          Add
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Loading notes...</p>}

      {!loading && (
        <ul className="note-list">
          {notes.length === 0 ? (
            <li>No notes found.</li>
          ) : (
            notes.map((note) => (
              <li key={note.id} className="list-note">
                {editingId === note.id ? (
                  <form className="edit-form" onSubmit={(e) => handleUpdate(e, note.id)}>
                    <input
                      type="text"
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      aria-label="Edit note"
                      required
                      autoFocus
                      disabled={busy}
                    />
                    <button type="submit" disabled={busy || !editingContent.trim()}>Save</button>
                    <button type="button" onClick={() => setEditingId(null)} disabled={busy}>Cancel</button>
                  </form>
                ) : (
                  <>
                    <span>{note.content}</span>
                    <div className="note-actions">
                      <button type="button" onClick={() => { setEditingId(note.id); setEditingContent(note.content); }} disabled={busy}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(note.id)} className="delete-btn" disabled={busy}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}