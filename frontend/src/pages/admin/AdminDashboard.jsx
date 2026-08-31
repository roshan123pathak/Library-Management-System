import React, { useState, useEffect } from 'react';
import { Book, Users, Clock, AlertTriangle, CheckSquare, Activity, Check, X } from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import issueService from '../../services/issueService';
import Toast from '../../components/Toast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [pendingIssues, setPendingIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const [statsData, activitiesData, pendingData] = await Promise.all([
        dashboardService.getAdminStats(),
        dashboardService.getRecentActivity(8),
        issueService.getAllIssues({ page: 1, per_page: 5, status: 'pending' }),
      ]);

      setStats(statsData);
      setActivities(activitiesData);
      setPendingIssues(pendingData.issues);
    } catch (error) {
      console.error('Error fetching dashboard details:', error);
      setToast({ message: 'Failed to load dashboard data', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await issueService.approveRequest(id);
      setToast({ message: 'Request approved successfully', type: 'success' });
      fetchDashboardData();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Approval failed',
        type: 'error',
      });
    }
  };

  const handleReject = async (id) => {
    try {
      await issueService.rejectRequest(id);
      setToast({ message: 'Request rejected', type: 'warning' });
      fetchDashboardData();
    } catch (error) {
      setToast({ message: 'Rejection failed', type: 'error' });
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
    { title: 'Total Books', value: stats?.total_books, icon: <Book className="w-6 h-6 text-primary-500" />, bg: 'bg-primary-50 dark:bg-primary-950/20' },
    { title: 'Total Users', value: stats?.total_users, icon: <Users className="w-6 h-6 text-indigo-500" />, bg: 'bg-indigo-50 dark:bg-indigo-950/20' },
    { title: 'Issued Today', value: stats?.books_issued_today, icon: <Clock className="w-6 h-6 text-emerald-500" />, bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
    { title: 'Overdue Books', value: stats?.overdue_books, icon: <AlertTriangle className="w-6 h-6 text-rose-500" />, bg: 'bg-rose-50 dark:bg-rose-950/20' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Greeting Banner */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Admin Dashboard</h2>
        <p className="text-slate-500 dark:text-slate-400">
          Overview of library inventory, transactions, and pending requests.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className={`p-4 rounded-2xl ${card.bg}`}>{card.icon}</div>
            <div>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{card.title}</p>
              <h4 className="text-2xl font-bold text-slate-800 dark:text-white">{card.value}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Section: Pending Requests & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Requests */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Pending Requests</h3>
            <span className="bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 text-xs font-bold px-2.5 py-1 rounded-full border border-primary-100 dark:border-primary-900/30">
              {stats?.pending_requests || 0} Pending
            </span>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            {pendingIssues.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <CheckSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="font-semibold">All caught up!</p>
                <p className="text-xs text-slate-400">No pending issue requests to review.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingIssues.map((issue) => (
                  <div key={issue.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800 dark:text-white">
                        {issue.book_title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Requested by <span className="font-semibold text-slate-700 dark:text-slate-300">{issue.user_name}</span>
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleApprove(issue.id)}
                        className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-xl transition-all duration-200"
                        title="Approve Request"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReject(issue.id)}
                        className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl transition-all duration-200"
                        title="Reject Request"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-primary-500" />
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Recent Activity</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4 max-h-[400px] overflow-y-auto">
            {activities.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No recent transactions logged.</p>
            ) : (
              <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-3 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
                {activities.map((act) => (
                  <div key={act.id} className="relative pl-7 group">
                    <span className="absolute left-1.5 top-2 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 bg-primary-500 ring-4 ring-primary-100 dark:ring-primary-950/50"></span>
                    <div className="space-y-0.5">
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
                        {act.action}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
