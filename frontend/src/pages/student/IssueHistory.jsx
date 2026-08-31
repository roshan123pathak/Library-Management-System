import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, CheckCircle, Clock, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import issueService from '../../services/issueService';
import Toast from '../../components/Toast';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';

const STATUS_CONFIG = {
  approved: {
    label: 'Active Loan',
    icon: <BookOpen className="w-3.5 h-3.5" />,
    class: 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30',
  },
  pending: {
    label: 'Pending',
    icon: <Clock className="w-3.5 h-3.5" />,
    class: 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
  },
  returned: {
    label: 'Returned',
    icon: <CheckCircle className="w-3.5 h-3.5" />,
    class: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
  },
  rejected: {
    label: 'Rejected',
    icon: <XCircle className="w-3.5 h-3.5" />,
    class: 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
  },
  overdue: {
    label: 'Overdue',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
    class: 'bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-900/30',
  },
};

export default function IssueHistory() {
  const [issues, setIssues] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await issueService.getMyHistory({ page: currentPage, per_page: 10 });
      setIssues(data.issues);
      setTotalPages(data.pages);
    } catch (error) {
      setToast({ message: 'Failed to load issue history', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [currentPage]);

  const handleRenew = async (issueId) => {
    try {
      await issueService.renewBook(issueId);
      setToast({ message: 'Book renewed successfully!', type: 'success' });
      fetchHistory();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Renewal failed',
        type: 'error',
      });
    }
  };

  const headers = [
    { key: 'book', label: 'Book Title' },
    { key: 'dates', label: 'Issue / Due Date' },
    { key: 'return', label: 'Return Date' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Action' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Issue History</h2>
        <p className="text-slate-500 dark:text-slate-400">
          All your past and present book issue transactions.
        </p>
      </div>

      {/* Data Table */}
      <DataTable
        headers={headers}
        data={issues}
        isLoading={loading}
        emptyMessage="No book issue history found."
        renderRow={(issue) => {
          const statusCfg = STATUS_CONFIG[issue.status] || STATUS_CONFIG.pending;
          const canRenew = issue.status === 'approved' || issue.status === 'overdue';

          return (
            <tr key={issue.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
              <td className="px-6 py-4">
                <h5 className="font-bold text-slate-800 dark:text-white leading-snug">
                  {issue.book_title || `Book #${issue.book_id}`}
                </h5>
              </td>
              <td className="px-6 py-4">
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  {issue.issue_date ? (
                    <p className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>Issued: {issue.issue_date}</span>
                    </p>
                  ) : (
                    <p className="text-slate-300 dark:text-slate-600 italic">Not yet issued</p>
                  )}
                  {issue.due_date && (
                    <p className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>Due: {issue.due_date}</span>
                    </p>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                {issue.return_date ? (
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-emerald-500" />
                    <span>{issue.return_date}</span>
                  </span>
                ) : (
                  <span className="text-slate-300 dark:text-slate-600 italic">—</span>
                )}
              </td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusCfg.class}`}>
                  {statusCfg.icon}
                  <span>{statusCfg.label}</span>
                </span>
              </td>
              <td className="px-6 py-4">
                {canRenew ? (
                  <button
                    onClick={() => handleRenew(issue.id)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-primary-500 hover:text-white transition-all duration-200"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Renew</span>
                  </button>
                ) : (
                  <span className="text-slate-300 dark:text-slate-600 text-xs">—</span>
                )}
              </td>
            </tr>
          );
        }}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(page)}
      />
    </div>
  );
}
