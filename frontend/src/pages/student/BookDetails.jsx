import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { BookOpen, Calendar, ArrowLeft, Heart, CheckCircle, RefreshCw, Send, AlertCircle } from 'lucide-react';
import bookService from '../../services/bookService';
import favoriteService from '../../services/favoriteService';
import issueService from '../../services/issueService';
import Toast from '../../components/Toast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [issueStatus, setIssueStatus] = useState(null); // 'none', 'pending', 'active'
  const [issueLoading, setIssueLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchDetails = async () => {
    try {
      const bookData = await bookService.getBook(id);
      setBook(bookData);

      // Check favorite status
      const favCheck = await favoriteService.checkFavorite(id);
      setIsFavorite(favCheck.is_favorite);

      // Check user's issue status for this book
      const history = await issueService.getMyHistory({ page: 1, per_page: 20 });
      const relativeIssue = history.issues.find(
        (issue) => issue.book_id === parseInt(id) && (issue.status === 'pending' || issue.status === 'approved')
      );

      if (relativeIssue) {
        setIssueStatus(relativeIssue.status);
      } else {
        setIssueStatus('none');
      }
    } catch (error) {
      setToast({ message: 'Failed to load book details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoriteService.removeFavorite(id);
        setIsFavorite(false);
        setToast({ message: 'Removed from favorites', type: 'info' });
      } else {
        await favoriteService.addFavorite(id);
        setIsFavorite(true);
        setToast({ message: 'Added to favorites', type: 'success' });
      }
    } catch (error) {
      setToast({ message: 'Failed to update favorites', type: 'error' });
    }
  };

  const handleRequestIssue = async () => {
    setIssueLoading(true);
    try {
      await issueService.requestIssue(id);
      setToast({ message: 'Issue request submitted successfully', type: 'success' });
      setIssueStatus('pending');
      fetchDetails();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to submit issue request',
        type: 'error',
      });
    } finally {
      setIssueLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-12 h-12 mx-auto text-rose-500 mb-4" />
        <h3 className="text-xl font-bold">Book Not Found</h3>
        <Link to="/student/books" className="text-primary-500 hover:underline mt-2 inline-block">
          Back to browsing
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Back link */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-white font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Details layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Book Cover Cover Card */}
        <div className="space-y-4">
          <div className="aspect-[3/4] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden flex items-center justify-center shadow-sm p-4">
            {book.image ? (
              <img src={book.image} alt={book.title} className="w-full h-full object-cover rounded-2xl" />
            ) : (
              <BookOpen className="w-20 h-20 text-slate-300" />
            )}
          </div>

          <button
            onClick={toggleFavorite}
            className={`w-full py-3.5 rounded-2xl font-bold border flex items-center justify-center space-x-2 transition-all duration-200 ${
              isFavorite
                ? 'bg-rose-50 border-rose-100 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30'
                : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}</span>
          </button>
        </div>

        {/* Book Info Column */}
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 text-xs font-bold rounded-full border border-primary-100 dark:border-primary-900/30">
              {book.category_name || 'General'}
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 dark:text-white leading-tight">
              {book.title}
            </h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-semibold">
              by <span className="text-slate-700 dark:text-slate-200">{book.author}</span>
            </p>
          </div>

          {/* Key details specs grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ISBN</p>
              <p className="font-semibold text-slate-750 dark:text-slate-200 text-sm mt-0.5">{book.isbn}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Publisher</p>
              <p className="font-semibold text-slate-750 dark:text-slate-200 text-sm mt-0.5">{book.publisher || 'N/A'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Publication Year</p>
              <p className="font-semibold text-slate-750 dark:text-slate-200 text-sm mt-0.5">{book.publication_year || 'N/A'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Language</p>
              <p className="font-semibold text-slate-750 dark:text-slate-200 text-sm mt-0.5">{book.language || 'English'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Copies</p>
              <p className="font-semibold text-slate-750 dark:text-slate-200 text-sm mt-0.5">{book.total_copies}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Available Copies</p>
              <p className={`font-bold text-sm mt-0.5 ${book.available_copies > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {book.available_copies}
              </p>
            </div>
          </div>

          {/* Issue Section Card */}
          <div className="bg-slate-100/50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-850 dark:text-white">Request Circulation Issue</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Authorized issue period: 14 days. Eligible for a single 7-day renewal extension.
              </p>
            </div>

            <div>
              {issueStatus === 'pending' ? (
                <div className="inline-flex items-center space-x-1.5 px-5 py-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold text-sm rounded-2xl border border-amber-100 dark:border-amber-900/30">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Request Pending</span>
                </div>
              ) : issueStatus === 'approved' ? (
                <div className="inline-flex items-center space-x-1.5 px-5 py-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold text-sm rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                  <CheckCircle className="w-4 h-4" />
                  <span>Already Issued</span>
                </div>
              ) : book.available_copies <= 0 ? (
                <button
                  disabled
                  className="px-6 py-3 bg-slate-200 dark:bg-slate-800 text-slate-400 rounded-2xl font-bold text-sm cursor-not-allowed"
                >
                  Out of Stock
                </button>
              ) : (
                <button
                  onClick={handleRequestIssue}
                  disabled={issueLoading}
                  className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold text-sm shadow-md shadow-primary-500/20 flex items-center space-x-2 transition-all duration-200 disabled:opacity-50"
                >
                  {issueLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Request Issue</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
