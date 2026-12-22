import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [notesRes, categoriesRes] = await Promise.all([
        api.get('/api/notes'),
        api.get('/api/categories'),
      ]);
      setNotes(notesRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !categoryId) return;

    setSubmitting(true);
    const payload = {
      title,
      content,
      categoryId: Number(categoryId),
    };

    try {
      if (editingId) {
        await api.put(`/api/notes/${editingId}`, payload);
        toast.success('Note updated successfully');
      } else {
        await api.post('/api/notes', payload);
        toast.success('Note added successfully');
      }
      setTitle('');
      setContent('');
      setCategoryId('');
      setEditingId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    const matchedCat = categories.find(
      (c) => (c.categoryName || c.name) === note.categoryName
    );
    setCategoryId(matchedCat ? String(matchedCat.id) : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setCategoryId('');
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this note?');
    if (!confirmed) return;

    try {
      await api.delete(`/api/notes/${id}`);
      toast.success('Note deleted successfully');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete note');
    }
  };

  const handleTogglePin = async (note) => {
    try {
      await api.patch(`/api/notes/${note.id}/pin`);
      toast.success(note.pinned ? 'Note unpinned' : 'Note pinned');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update pin status');
    }
  };

  const filteredNotes = notes
    .filter((note) => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchTitle = note.title?.toLowerCase().includes(q);
        const matchContent = note.content?.toLowerCase().includes(q);
        if (!matchTitle && !matchContent) return false;
      }
      if (categoryFilter && note.categoryName !== categoryFilter) {
        return false;
      }
      if (pinnedOnly && !note.pinned) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Notes</h1>

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.categoryName || cat.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          required
          rows="3"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your note content..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Saving...' : editingId ? 'Update Note' : 'Add Note'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-300 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => {
            const label = cat.categoryName || cat.name;
            return (
              <option key={cat.id} value={label}>
                {label}
              </option>
            );
          })}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={pinnedOnly}
            onChange={(e) => setPinnedOnly(e.target.checked)}
            className="w-4 h-4 accent-blue-600"
          />
          Pinned only
        </label>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Loading notes...</div>
      ) : filteredNotes.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-gray-200 text-center text-gray-500">
          No notes found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`bg-white p-4 rounded-xl shadow-sm border flex flex-col justify-between gap-4 ${
                note.pinned ? 'border-amber-400 bg-amber-50/30' : 'border-gray-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-gray-800">{note.title}</h3>
                  <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium shrink-0">
                    {note.categoryName || 'Uncategorized'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{note.content}</p>
                {note.createdAt && (
                  <p className="text-xs text-gray-400">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                <button
                  onClick={() => handleTogglePin(note)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition ${
                    note.pinned
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {note.pinned ? '📌 Pinned' : 'Pin'}
                </button>
                <button
                  onClick={() => handleEdit(note)}
                  className="text-xs bg-yellow-50 text-yellow-700 hover:bg-yellow-100 px-3 py-1.5 rounded-lg font-medium cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}