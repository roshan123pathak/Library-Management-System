import React, { useState, useEffect } from 'react';
import { BookOpen, Calendar, Clock, AlertTriangle, RefreshCw, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import dashboardService from '../../services/dashboardService';
import issueService from '../../services/issueService';
import Toast from '../../components/Toast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function StudentDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchDashboard = async () => {
    try {
      const data = await dashboardService.getStudentDashboard();
      setDashboardData(data);
    } catch (error) {
      setToast({ message: 'Failed to fetch student dashboard', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRenew = async (issueId) => {
    try {
      await issueService.renewBook(issueId);
      setToast({ message: 'Book renewed successfully!', type: 'success' });
      fetchDashboard();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Renewal failed',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    { title: 'Currently Issued', value: dashboardData?.currently_issued_count || 0, icon: <BookOpen className="w-5 h-5 text-primary-500" />, bg: 'bg-primary-50 dark:bg-primary-950/20' },
    { title: 'Pending Requests', value: dashboardData?.pending_requests || 0, icon: <Clock className="w-5 h-5 text-amber-500" />, bg: 'bg-amber-50 dark:bg-amber-950/20' },
    { title: 'Overdue Books', value: dashboardData?.overdue_count || 0, icon: <AlertTriangle className="w-5 h-5 text-rose-500" />, bg: 'bg-rose-50 dark:bg-rose-950/20' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">My Portal</h2>
          <p className="text-slate-500 dark:text-slate-400">
            Check your current active loans, renewals, and pending requests.
          </p>
        </div>
        <Link
          to="/student/books"
          className="flex items-center space-x-1.5 px-5 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold shadow-md shadow-primary-500/20 transition-all duration-200 justify-center"
        >
          <span>Browse Library</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-sm"
          >
            <div className={`p-3.5 rounded-2xl ${card.bg}`}>{card.icon}</div>
            <div>
              <p className="text-xs font-semibold text-slate-400">{card.title}</p>
              <h4 className="text-xl font-extrabold text-slate-850 dark:text-white">{card.value}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* Currently Issued Books list */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">My Active Book Loans</h3>

        {dashboardData?.issued_books.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-semibold">No active loans</p>
            <p className="text-xs text-slate-400">You don't have any books checked out right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dashboardData?.issued_books.map((issue) => (
              <div
                key={issue.issue_id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-800 dark:text-white leading-snug">
                      {issue.book_title}
                    </h4>
                    {issue.is_overdue ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30">
                        Overdue
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">by {issue.book_author}</p>
                </div>

                <div className="border-t border-slate-50 dark:border-slate-800/80 pt-4 flex items-center justify-between">
                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                    <p className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Issued: {issue.issue_date}</span>
                    </p>
                    <p className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span className={issue.is_overdue ? 'text-rose-500 font-bold' : ''}>
                        Due: {issue.due_date} ({issue.days_remaining} days left)
                      </span>
                    </p>
                  </div>

                  <button
                    onClick={() => handleRenew(issue.issue_id)}
                    className="flex items-center space-x-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-primary-500 hover:text-white rounded-xl text-xs font-bold transition-all duration-200"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Renew</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
