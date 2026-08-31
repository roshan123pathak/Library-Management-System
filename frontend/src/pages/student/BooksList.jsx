import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Heart, Info } from 'lucide-react';
import bookService from '../../services/bookService';
import favoriteService from '../../services/favoriteService';
import Toast from '../../components/Toast';
import Pagination from '../../components/Pagination';
import { BookCardSkeleton } from '../../components/LoadingSpinner';

export default function BooksList() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchCategories = async () => {
    try {
      const cats = await bookService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFavorites = async () => {
    try {
      const favList = await favoriteService.listFavorites();
      const favSet = new Set(favList.map((book) => book.id));
      setFavorites(favSet);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: 8,
        search: search || undefined,
        category_id: selectedCategory || undefined,
        available: availability === 'yes' ? true : availability === 'no' ? false : undefined,
        sort: sortBy,
      };
      const data = await bookService.getBooks(params);
      setBooks(data.books);
      setTotal(data.total);
      setTotalPages(data.pages);
    } catch (error) {
      setToast({ message: 'Failed to fetch book catalog', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchFavorites();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [page, selectedCategory, availability, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  const toggleFavorite = async (bookId) => {
    const isFav = favorites.has(bookId);
    try {
      if (isFav) {
        await favoriteService.removeFavorite(bookId);
        setFavorites((prev) => { const n = new Set(prev); n.delete(bookId); return n; });
        setToast({ message: 'Removed from favorites', type: 'info' });
      } else {
        await favoriteService.addFavorite(bookId);
        setFavorites((prev) => { const n = new Set(prev); n.add(bookId); return n; });
        setToast({ message: 'Added to favorites', type: 'success' });
      }
    } catch (error) {
      setToast({ message: 'Operation failed', type: 'error' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Catalog Explorer</h2>
        <p className="text-slate-500 dark:text-slate-400">
          Find and search library books, check availability, and request issue.
        </p>
      </div>

      {/* Search and Filters */}
      <form onSubmit={handleSearchSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search by title, author, isbn..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
            className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.category_name}</option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => { setAvailability(e.target.value); setPage(1); }}
            className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="">Availability Filter</option>
            <option value="yes">Available Now</option>
            <option value="no">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
            className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="latest">Sort by Latest</option>
            <option value="title_asc">Sort by Title (A-Z)</option>
            <option value="title_desc">Sort by Title (Z-A)</option>
          </select>
        </div>
      </form>

      {/* Books grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)}
        </div>
      ) : books.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-16 text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">No books found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try adjusting your search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => {
            const isFav = favorites.has(book.id);
            return (
              <div
                key={book.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/80 p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group flex flex-col justify-between"
              >
                {/* Entire top section is a clickable link */}
                <Link to={`/student/books/${book.id}`} className="block space-y-3">
                  {/* Book Image */}
                  <div className="aspect-[3/4] bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden relative border border-slate-50 dark:border-slate-800/50">
                    {book.image ? (
                      <img
                        src={book.image}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <BookOpen className="w-10 h-10" />
                      </div>
                    )}

                    {/* Favorite button — stops propagation so card Link isn't triggered */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleFavorite(book.id);
                      }}
                      className={`absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all duration-200 ${
                        isFav ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>

                    {/* Stock badge */}
                    <span className={`absolute bottom-3 left-3 px-2 py-0.5 rounded-lg text-[9px] font-bold ${
                      book.available_copies > 0 ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/95 text-white'
                    }`}>
                      {book.available_copies > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Title & author */}
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      {book.category_name || 'General'}
                    </span>
                    <h4 className="font-bold text-slate-800 dark:text-white line-clamp-2 group-hover:text-primary-500 transition-colors leading-snug">
                      {book.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      by {book.author}
                    </p>
                  </div>
                </Link>

                {/* Bottom bar */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between mt-3">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {book.available_copies}/{book.total_copies} available
                  </span>
                  <Link
                    to={`/student/books/${book.id}`}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-xs font-bold transition-all duration-200"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={(p) => setPage(p)} />
    </div>
  );
}
