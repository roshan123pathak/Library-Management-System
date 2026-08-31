import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Shield, Users, ArrowRight, Library, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12 md:py-20 flex flex-col items-center justify-center space-y-16">
      {/* Hero Header Section */}
      <div className="text-center space-y-6 max-w-3xl">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-full text-sm font-bold border border-primary-100 dark:border-primary-900/30">
          <Library className="w-4 h-4" />
          <span>Next-Generation Library System</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 dark:text-white tracking-tight leading-tight">
          Manage & Issue Books <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-indigo-500">Smarter</span>
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
          A premium, production-level library automation portal built for universities. Search catalogs, request issues instantly, and track returns through a role-based dashboard.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
              className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold flex items-center space-x-2 transition-all duration-200 shadow-lg shadow-primary-500/25 w-full sm:w-auto justify-center"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-8 py-3.5 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold flex items-center space-x-2 transition-all duration-200 shadow-lg shadow-primary-500/25 w-full sm:w-auto justify-center"
              >
                <span>Sign In Portal</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/signup"
                className="px-8 py-3.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-2xl font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-200 w-full sm:w-auto justify-center"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid md:grid-cols-3 gap-8 w-full">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 space-y-4 hover:shadow-lg transition-all duration-300">
          <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/40 rounded-2xl flex items-center justify-center text-primary-600 dark:text-primary-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Smart Search & Filter</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Search titles, authors, publishers instantly. Filter catalog items by categories and real-time copy availability.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 space-y-4 hover:shadow-lg transition-all duration-300">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Secure Issue Flow</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Students request issues with one-click. Admins approve/reject, log return events, and track overdue logs.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 space-y-4 hover:shadow-lg transition-all duration-300">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Admin Controls</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Full control over user registers, categories, book CRUD inventories, and automated reports with trends.
          </p>
        </div>
      </div>
    </div>
  );
}
