import React, { useState, useEffect } from 'react';
import { FileText, AlertTriangle, CheckCircle, Calendar, RefreshCw } from 'lucide-react';
import issueService from '../../services/issueService';
import dashboardService from '../../services/dashboardService';
import Toast from '../../components/Toast';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('issued'); // 'issued' or 'overdue'
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchStats = async () => {
    try {
      const data = await dashboardService.getAdminStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      // If tab is issued, fetch 'approved' issues. If tab is overdue, fetch 'overdue' or 'approved' with overdue check.
      const statusFilter = activeTab === 'overdue' ? 'approved' : 'approved';
      const params = {
        page: currentPage,
        per_page: 8,
        status: statusFilter,
      };

      const data = await issueService.getAllIssues(params);

      if (activeTab === 'overdue') {
        // Filter overdue client-side to make sure we match date
        const today = new Date();
        const overdueOnly = data.issues.filter((issue) => {
          if (!issue.due_date) return false;
          const dueDate = new Date(issue.due_date);
          return dueDate < today && issue.status !== 'returned';
        });
        setTransactions(overdueOnly);
        setTotalPages(1); // Client filter simplification
      } else {
        setTransactions(data.issues);
        setTotalPages(data.pages);
      }
    } catch (error) {
      setToast({ message: 'Failed to load report data', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [activeTab, currentPage]);

  const handleReturn = async (id) => {
    try {
      await issueService.returnBook(id);
      setToast({ message: 'Book returned successfully', type: 'success' });
      fetchStats();
      fetchTransactions();
    } catch (error) {
      setToast({ message: 'Failed to process return', type: 'error' });
    }
  };

  const headers = [
    { key: 'book', label: 'Book Title' },
    { key: 'user', label: 'Issued To' },
    { key: 'issue_date', label: 'Issue Date' },
    { key: 'due_date', label: 'Due Date' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Reports & Audit</h2>
          <p className="text-slate-500 dark:text-slate-400">
            Track circulation metrics, active loans, and overdue accounts.
          </p>
        </div>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-sm">
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Currently Circulating</p>
            <h4 className="text-xl font-extrabold text-slate-800 dark:text-white">
              {stats?.currently_issued || 0} Books
            </h4>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-sm">
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Overdue Catalog</p>
            <h4 className="text-xl font-extrabold text-slate-800 dark:text-white">
              {stats?.overdue_books || 0} Overdue
            </h4>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-sm">
          <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/20 text-blue-500">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Aggregate Returns</p>
            <h4 className="text-xl font-extrabold text-slate-800 dark:text-white">
              {stats?.returned_books || 0} Total
            </h4>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-800">
        <button
          onClick={() => {
            setActiveTab('issued');
            setCurrentPage(1);
          }}
          className={`px-6 py-3.5 text-sm font-bold border-b-2 transition-all-300 ${
            activeTab === 'issued'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Active Loans ({stats?.currently_issued || 0})
        </button>
        <button
          onClick={() => {
            setActiveTab('overdue');
            setCurrentPage(1);
          }}
          className={`px-6 py-3.5 text-sm font-bold border-b-2 transition-all-300 ${
            activeTab === 'overdue'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Overdue Books ({stats?.overdue_books || 0})
        </button>
      </div>

      {/* Data Table */}
      <DataTable
        headers={headers}
        data={transactions}
        isLoading={loading}
        emptyMessage={activeTab === 'overdue' ? 'No overdue book records found.' : 'No active books checked out.'}
        renderRow={(tx) => {
          const isOverdue = tx.due_date && new Date(tx.due_date) < new Date();
          return (
            <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">{tx.book_title}</td>
              <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">{tx.user_name}</td>
              <td className="px-6 py-4">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{tx.issue_date}</span>
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{tx.due_date}</span>
                </span>
              </td>
              <td className="px-6 py-4">
                {isOverdue ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30">
                    Overdue
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                    Active Loan
                  </span>
                )}
              </td>
              <td className="px-6 py-4">
                <button
                  onClick={() => handleReturn(tx.id)}
                  className="flex items-center space-x-1 px-4 py-2 bg-slate-100 dark:bg-slate-855 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-emerald-500 hover:text-white transition-all duration-200"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Mark Returned</span>
                </button>
              </td>
            </tr>
          );
        }}
      />

      {activeTab === 'issued' && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}
    </div>
  );
}
