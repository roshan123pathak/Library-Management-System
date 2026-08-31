import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, ShieldAlert, Loader2, Save } from 'lucide-react';
import userService from '../../services/userService';
import Toast from '../../components/Toast';

export default function Profile() {
  const { user, updateProfileState } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!name || !email) {
      setToast({ message: 'Name and email are required', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const updatedUser = await userService.updateProfile({ name, email });
      updateProfileState(updatedUser);
      setToast({ message: 'Profile updated successfully!', type: 'success' });
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to update profile',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Account Settings</h2>
        <p className="text-slate-500 dark:text-slate-400">
          View or update your profile configurations.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        {/* Profile Avatar Card */}
        <div className="flex items-center space-x-4 border-b border-slate-50 dark:border-slate-800/80 pb-6">
          <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-950 flex items-center justify-center text-primary-700 dark:text-primary-300 font-extrabold text-2xl border border-primary-200 dark:border-primary-800">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-850 dark:text-white">{user?.name}</h4>
            <p className="text-xs text-slate-450 capitalize font-medium">{user?.role} Account</p>
          </div>
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <User className="w-5 h-5" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="w-5 h-5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Account Role
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <ShieldAlert className="w-5 h-5" />
              </span>
              <input
                type="text"
                disabled
                value={user?.role}
                className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 capitalize focus:outline-none cursor-not-allowed"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-50 dark:border-slate-800/80 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 transition-all duration-200 shadow-md shadow-primary-500/20 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
