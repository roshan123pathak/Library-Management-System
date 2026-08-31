import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash, Search, Filter, BookOpen, Layers, X, Loader2 } from 'lucide-react';
import bookService from '../../services/bookService';
import Toast from '../../components/Toast';
import Modal from '../../components/Modal';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';

export default function BookManagement() {
  // Books state
  const [books, setBooks] = useState([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableFilter, setAvailableFilter] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [loading, setLoading] = useState(true);

  // Categories state
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryLoading, setCategoryLoading] = useState(false);

  // Modals state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    category_id: '',
    publication_year: '',
    language: 'English',
    total_copies: 1,
    available_copies: '',
    image: '',
  });

  const [formSubmitLoading, setFormSubmitLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        per_page: 50,
        search: search || undefined,
        category_id: selectedCategory || undefined,
        available: availableFilter === 'yes' ? true : availableFilter === 'no' ? false : undefined,
        sort: sortBy,
      };
      const data = await bookService.getBooks(params);
      setBooks(data.books);
      setTotalBooks(data.total);
      setTotalPages(data.pages);
    } catch (error) {
      setToast({ message: 'Failed to fetch books', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await bookService.getCategories();
      setCategories(data);
    } catch (error) {
      setToast({ message: 'Failed to fetch categories', type: 'error' });
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [currentPage, selectedCategory, availableFilter, sortBy]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBooks();
  };

  const handleOpenAddModal = () => {
    setEditingBook(null);
    setFormData({
      title: '',
      author: '',
      isbn: '',
      publisher: '',
      category_id: categories[0]?.id || '',
      publication_year: new Date().getFullYear(),
      language: 'English',
      total_copies: 1,
      available_copies: '',
      image: '',
    });
    setBookModalOpen(true);
  };

  const handleOpenEditModal = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      category_id: book.category_id || '',
      publication_year: book.publication_year || '',
      language: book.language || 'English',
      total_copies: book.total_copies || 1,
      available_copies: book.available_copies || '',
      image: book.image || '',
    });
    setBookModalOpen(true);
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitLoading(true);
    try {
      const payload = {
        ...formData,
        category_id: formData.category_id ? parseInt(formData.category_id) : null,
        publication_year: formData.publication_year ? parseInt(formData.publication_year) : null,
        total_copies: parseInt(formData.total_copies),
        available_copies: formData.available_copies ? parseInt(formData.available_copies) : null,
      };

      if (editingBook) {
        await bookService.updateBook(editingBook.id, payload);
        setToast({ message: 'Book updated successfully', type: 'success' });
      } else {
        await bookService.createBook(payload);
        setToast({ message: 'Book added successfully', type: 'success' });
      }
      setBookModalOpen(false);
      fetchBooks();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Operation failed',
        type: 'error',
      });
    } finally {
      setFormSubmitLoading(false);
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await bookService.deleteBook(id);
      setToast({ message: 'Book deleted successfully', type: 'success' });
      fetchBooks();
    } catch (error) {
      setToast({ message: 'Failed to delete book', type: 'error' });
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setCategoryLoading(true);
    try {
      await bookService.createCategory({ category_name: newCategoryName });
      setToast({ message: 'Category added successfully', type: 'success' });
      setNewCategoryName('');
      fetchCategories();
    } catch (error) {
      setToast({ message: 'Failed to add category', type: 'error' });
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await bookService.deleteCategory(id);
      setToast({ message: 'Category deleted successfully', type: 'success' });
      fetchCategories();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to delete category',
        type: 'error',
      });
    }
  };

  const bookHeaders = [
    { key: 'title', label: 'Book Details' },
    { key: 'isbn', label: 'ISBN / Publisher' },
    { key: 'category', label: 'Category' },
    { key: 'copies', label: 'Copies' },
    { key: 'actions', label: 'Actions' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Book Inventory</h2>
          <p className="text-slate-500 dark:text-slate-400">Add, edit, or remove catalog records.</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setCategoryModalOpen(true)}
            className="flex items-center space-x-2 px-5 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Layers className="w-5 h-5" />
            <span>Categories</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center space-x-2 px-5 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold shadow-md shadow-primary-500/20 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Add Book</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <form onSubmit={handleSearchSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search by title or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={availableFilter}
            onChange={(e) => {
              setAvailableFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="yes">Available</option>
            <option value="no">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="latest">Latest Addition</option>
            <option value="title_asc">Alphabetical (A-Z)</option>
            <option value="title_desc">Alphabetical (Z-A)</option>
            <option value="year">Publication Year</option>
          </select>
        </div>
      </form>

      {/* Books Table Display */}
      <DataTable
        headers={bookHeaders}
        data={books}
        isLoading={loading}
        emptyMessage="No books matching criteria found in inventory."
        renderRow={(book) => (
          <tr key={book.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
            <td className="px-6 py-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-100 dark:border-slate-800">
                  {book.image ? (
                    <img src={book.image} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-white leading-snug">{book.title}</h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400">by {book.author}</p>
                </div>
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">ISBN: {book.isbn}</p>
                <p className="text-slate-400">Pub: {book.publisher || 'N/A'}</p>
              </div>
            </td>
            <td className="px-6 py-4">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {book.category_name || 'Unassigned'}
              </span>
            </td>
            <td className="px-6 py-4">
              <div className="text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Total: <span className="font-bold">{book.total_copies}</span>
                </p>
                <p className="text-slate-400">
                  Available:{' '}
                  <span className={`font-bold ${book.available_copies > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {book.available_copies}
                  </span>
                </p>
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleOpenEditModal(book)}
                  className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary-500 hover:text-white dark:hover:bg-primary-500 rounded-xl transition-all duration-200"
                  title="Edit Book"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteBook(book.id)}
                  className="p-2 bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl transition-all duration-200"
                  title="Delete Book"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* Add / Edit Book Modal */}
      <Modal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title={editingBook ? 'Edit Book Details' : 'Add New Book'}
        size="lg"
      >
        <form onSubmit={handleBookSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Book Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="e.g. Design Patterns"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Author
              </label>
              <input
                type="text"
                required
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="e.g. Erich Gamma"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ISBN
              </label>
              <input
                type="text"
                required
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="e.g. 9780201633610"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Publisher
              </label>
              <input
                type="text"
                value={formData.publisher}
                onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="e.g. Addison-Wesley"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Publication Year
              </label>
              <input
                type="number"
                value={formData.publication_year}
                onChange={(e) => setFormData({ ...formData, publication_year: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="e.g. 1994"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Total Copies
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.total_copies}
                onChange={(e) => setFormData({ ...formData, total_copies: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Available Copies (Optional)
              </label>
              <input
                type="number"
                min="0"
                value={formData.available_copies}
                onChange={(e) => setFormData({ ...formData, available_copies: e.target.value })}
                placeholder="Defaults to Total Copies"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Language
              </label>
              <input
                type="text"
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Book Image URL
              </label>
              <input
                type="url"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="https://image-url.com/book.jpg"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setBookModalOpen(false)}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-750 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitLoading}
              className="px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 transition-all duration-200 disabled:opacity-50"
            >
              {formSubmitLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span>Save Book</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Categories Modal */}
      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title="Manage Categories"
        size="md"
      >
        <div className="space-y-5">
          {/* Add Category Form */}
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              required
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="New category name..."
            />
            <button
              type="submit"
              disabled={categoryLoading}
              className="px-5 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-bold flex items-center justify-center transition-all duration-200 disabled:opacity-50"
            >
              {categoryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Add</span>}
            </button>
          </form>

          {/* List Categories */}
          <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden max-h-[250px] overflow-y-auto">
            {categories.length === 0 ? (
              <p className="p-4 text-center text-sm text-slate-400">No categories created yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {categories.map((c) => (
                  <div key={c.id} className="p-3 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/35 transition-colors">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {c.category_name}
                    </span>
                    <button
                      onClick={() => handleDeleteCategory(c.id)}
                      className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                      title="Delete Category"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
