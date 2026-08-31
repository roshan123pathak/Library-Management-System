import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Heart, Trash } from 'lucide-react';
import favoriteService from '../../services/favoriteService';
import Toast from '../../components/Toast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function Favorites() {
  const [favoriteBooks, setFavoriteBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchFavorites = async () => {
    try {
      const data = await favoriteService.listFavorites();
      setFavoriteBooks(data);
    } catch (error) {
      setToast({ message: 'Failed to fetch favorites', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleRemove = async (e, bookId) => {
    e.preventDefault(); // Prevent navigating to details page
    try {
      await favoriteService.removeFavorite(bookId);
      setFavoriteBooks((prev) => prev.filter((b) => b.id !== bookId));
      setToast({ message: 'Removed from favorites', type: 'info' });
    } catch (error) {
      setToast({ message: 'Failed to remove favorite', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">My Favorite Books</h2>
        <p className="text-slate-500 dark:text-slate-400">
          Your saved books for quick reference and catalog review.
        </p>
      </div>

      {favoriteBooks.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-16 text-center text-slate-400 max-w-xl mx-auto">
          <Heart className="w-16 h-16 mx-auto mb-4 text-slate-355" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">No favorites saved</h3>
          <p className="text-sm text-slate-550 dark:text-slate-400 mb-6">
            Browse books and click the heart icon to save titles here.
          </p>
          <Link
            to="/student/books"
            className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold text-sm shadow-md shadow-primary-500/20 transition-all duration-200"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {favoriteBooks.map((book) => (
            <Link
              key={book.id}
              to={`/student/books/${book.id}`}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/80 p-4 space-y-4 hover:shadow-lg transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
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
                  {/* Remove Button */}
                  <button
                    onClick={(e) => handleRemove(e, book.id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-rose-500 rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all duration-200"
                    title="Remove Favorite"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>

                {/* Details */}
                <div className="mt-3.5 space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    {book.category_name || 'General'}
                  </span>
                  <h4 className="font-bold text-slate-855 dark:text-white line-clamp-1 group-hover:text-primary-500 transition-colors leading-snug">
                    {book.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    by {book.author}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-50 dark:border-slate-800/80 flex items-center justify-between mt-auto">
                <span
                  className={`px-2 py-0.5 rounded-lg text-[9px] font-bold ${
                    book.available_copies > 0
                      ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : 'bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
                  }`}
                >
                  {book.available_copies > 0 ? 'Available' : 'Out of Stock'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {book.available_copies} copies left
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
