import React, { useState, useEffect } from 'react';
import { Search, UserCheck, ShieldAlert, Mail, User as UserIcon } from 'lucide-react';
import userService from '../../services/userService';
import Toast from '../../components/Toast';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        per_page: 8,
        search: search || undefined,
        role: roleFilter || undefined,
      };
      const data = await userService.getUsers(params);
      setUsers(data.users);
      setTotalUsers(data.total);
      setTotalPages(data.pages);
    } catch (error) {
      setToast({ message: 'Failed to fetch users', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchUsers();
  };

  const userHeaders = [
    { key: 'name', label: 'User Name / Email' },
    { key: 'role', label: 'Authorized Role' },
    { key: 'created', label: 'Registered On' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">User Accounts</h2>
        <p className="text-slate-500 dark:text-slate-400">
          Manage system users and role credentials.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <form onSubmit={handleSearchSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="admin">Admins</option>
          <option value="student">Students</option>
        </select>
      </form>

      {/* Users Data Display */}
      <DataTable
        headers={userHeaders}
        data={users}
        isLoading={loading}
        emptyMessage="No users matching selection criteria found."
        renderRow={(usr) => (
          <tr key={usr.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
            <td className="px-6 py-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold border border-slate-200 dark:border-slate-700">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-white leading-none mb-1">{usr.name}</h5>
                  <p className="text-xs text-slate-400 flex items-center space-x-1">
                    <Mail className="w-3 h-3" />
                    <span>{usr.email}</span>
                  </p>
                </div>
              </div>
            </td>
            <td className="px-6 py-4">
              {usr.role === 'admin' ? (
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Administrator</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Student Portal</span>
                </span>
              )}
            </td>
            <td className="px-6 py-4">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {usr.created_at ? new Date(usr.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
              </span>
            </td>
          </tr>
        )}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(page)}
      />
    </div>
  );
}
