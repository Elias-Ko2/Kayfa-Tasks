import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [archivedOnly, setArchivedOnly] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    categoryId: '',
    favoritesOnly: false,
    archivedOnly: false,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bookmarksRes, categoriesRes] = await Promise.all([
        api.get('/api/bookmarks'),
        api.get('/api/categories'),
      ]);
      setBookmarks(bookmarksRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim() || !categoryId) return;

    setSubmitting(true);
    const payload = {
      title,
      url,
      categoryId: Number(categoryId),
    };

    try {
      if (editingId) {
        await api.put(`/api/bookmarks/${editingId}`, payload);
        toast.success('Bookmark updated successfully');
      } else {
        await api.post('/api/bookmarks', payload);
        toast.success('Bookmark added successfully');
      }
      setTitle('');
      setUrl('');
      setCategoryId('');
      setEditingId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (bookmark) => {
    setEditingId(bookmark.id);
    setTitle(bookmark.title);
    setUrl(bookmark.url);
    setCategoryId(String(bookmark.categoryId || ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setCategoryId('');
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this bookmark?');
    if (!confirmed) return;

    try {
      await api.delete(`/api/bookmarks/${id}`);
      toast.success('Bookmark deleted successfully');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete bookmark');
    }
  };

  const handleToggleFavorite = async (bookmark) => {
    try {
      await api.patch(`/api/bookmarks/${bookmark.id}/favorite`);
      toast.success(bookmark.isFavorite ? 'Removed from favorites' : 'Added to favorites');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update favorite status');
    }
  };

  const handleToggleArchive = async (bookmark) => {
    try {
      await api.patch(`/api/bookmarks/${bookmark.id}/archive`);
      toast.success(bookmark.isArchived ? 'Bookmark unarchived' : 'Bookmark archived');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update archive status');
    }
  };

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: searchInput.trim().toLowerCase(),
      categoryId: categoryFilter,
      favoritesOnly,
      archivedOnly,
    });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setCategoryFilter('');
    setFavoritesOnly(false);
    setArchivedOnly(false);
    setAppliedFilters({
      search: '',
      categoryId: '',
      favoritesOnly: false,
      archivedOnly: false,
    });
  };

  const getCategoryName = (catId) => {
    const found = categories.find((c) => c.id === catId);
    return found ? (found.categoryName || found.name) : 'Uncategorized';
  };

  const filteredBookmarks = bookmarks.filter((b) => {
    if (appliedFilters.search) {
      const matchTitle = b.title?.toLowerCase().includes(appliedFilters.search);
      const matchUrl = b.url?.toLowerCase().includes(appliedFilters.search);
      if (!matchTitle && !matchUrl) return false;
    }
    if (appliedFilters.categoryId && String(b.categoryId) !== appliedFilters.categoryId) {
      return false;
    }
    if (appliedFilters.favoritesOnly && !b.isFavorite) {
      return false;
    }
    if (appliedFilters.archivedOnly && !b.isArchived) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Bookmarks</h1>

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bookmark title..."
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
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

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Saving...' : editingId ? 'Update Bookmark' : 'Add Bookmark'}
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

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or URL..."
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.categoryName || cat.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={favoritesOnly}
              onChange={(e) => setFavoritesOnly(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
            Favorites only
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={archivedOnly}
              onChange={(e) => setArchivedOnly(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
            Archived only
          </label>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleApplyFilters}
            className="bg-gray-800 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-900 cursor-pointer"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleClearFilters}
            className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200 cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Loading bookmarks...</div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-gray-200 text-center text-gray-500">
          No bookmarks found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/bookmarks/${bookmark.id}`}
                    className="text-lg font-bold text-gray-800 hover:text-blue-600 transition"
                  >
                    {bookmark.title}
                  </Link>
                  <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium shrink-0">
                    {bookmark.categoryName || getCategoryName(bookmark.categoryId)}
                  </span>
                </div>

                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline break-all block"
                >
                  {bookmark.url}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                <button
                  onClick={() => handleToggleFavorite(bookmark)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition ${
                    bookmark.isFavorite
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {bookmark.isFavorite ? '★ Favorite' : '☆ Favorite'}
                </button>

                <button
                  onClick={() => handleToggleArchive(bookmark)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition ${
                    bookmark.isArchived
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {bookmark.isArchived ? 'Unarchive' : 'Archive'}
                </button>

                <Link
                  to={`/bookmarks/${bookmark.id}`}
                  className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-medium"
                >
                  Details
                </Link>

                <button
                  onClick={() => handleEdit(bookmark)}
                  className="text-xs bg-yellow-50 text-yellow-700 hover:bg-yellow-100 px-3 py-1.5 rounded-lg font-medium cursor-pointer"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(bookmark.id)}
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