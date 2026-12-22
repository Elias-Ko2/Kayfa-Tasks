import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function BookmarkDetails() {
  const { id } = useParams();
  const [bookmark, setBookmark] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const [bookmarkRes, notesRes] = await Promise.all([
        api.get(`/api/bookmarks/${id}`),
        api.get('/api/notes'),
      ]);

      const bmData = bookmarkRes.data;
      setBookmark(bmData);

      if (Array.isArray(bmData.notes)) {
        setNotes(bmData.notes);
      } else {
        const relatedNotes = notesRes.data.filter(
          (n) => n.categoryName === bmData.categoryName
        );
        setNotes(relatedNotes);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load bookmark details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/api/notes', {
        title: noteTitle,
        content: noteContent,
        categoryId: Number(bookmark?.categoryId),
      });
      toast.success('Note added successfully');
      setNoteTitle('');
      setNoteContent('');
      fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add note');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    const confirmed = window.confirm('Are you sure you want to delete this note?');
    if (!confirmed) return;

    try {
      await api.delete(`/api/notes/${noteId}`);
      toast.success('Note deleted successfully');
      fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete note');
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-gray-500">Loading details...</div>;
  }

  if (!bookmark) {
    return (
      <div className="bg-white p-8 rounded-xl border border-gray-200 text-center space-y-3">
        <p className="text-gray-500">Bookmark not found.</p>
        <Link to="/bookmarks" className="text-blue-600 hover:underline font-medium">
          Back to Bookmarks
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/bookmarks" className="inline-block text-sm text-blue-600 hover:underline font-medium">
        ← Back to Bookmarks
      </Link>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-800">{bookmark.title}</h1>
          <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
            {bookmark.categoryName || 'Uncategorized'}
          </span>
        </div>

        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline break-all block"
        >
          {bookmark.url}
        </a>

        <div className="flex flex-wrap gap-3 text-sm pt-2 border-t border-gray-100">
          <span className={`px-3 py-1 rounded-lg font-medium ${bookmark.isFavorite ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
            {bookmark.isFavorite ? '★ Favorite' : 'Not Favorite'}
          </span>
          <span className={`px-3 py-1 rounded-lg font-medium ${bookmark.isArchived ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-600'}`}>
            {bookmark.isArchived ? 'Archived' : 'Active'}
          </span>
          {bookmark.createdAt && (
            <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-600">
              Created: {new Date(bookmark.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Related Notes</h2>

        <form onSubmit={handleAddNote} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
          <input
            type="text"
            required
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            required
            rows="3"
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Write your note here..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Adding...' : 'Add Note'}
          </button>
        </form>

        {notes.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-gray-200 text-center text-gray-500">
            No notes for this category yet.
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <div
                key={note.id}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <h3 className="font-semibold text-gray-800">{note.title}</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{note.content}</p>
                </div>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium shrink-0 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}