import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Users,
  PieChart,
  Heart,
  User,
  History,
  LogOut,
  X,
  Library
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <Home className="w-5 h-5" /> },
    { name: 'Book Management', path: '/admin/books', icon: <BookOpen className="w-5 h-5" /> },
    { name: 'User Management', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { name: 'Reports', path: '/admin/reports', icon: <PieChart className="w-5 h-5" /> },
  ];

  const studentLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: <Home className="w-5 h-5" /> },
    { name: 'Browse Books', path: '/student/books', icon: <BookOpen className="w-5 h-5" /> },
    { name: 'My Favorites', path: '/student/favorites', icon: <Heart className="w-5 h-5" /> },
    { name: 'Issue History', path: '/student/history', icon: <History className="w-5 h-5" /> },
    { name: 'My Profile', path: '/student/profile', icon: <User className="w-5 h-5" /> },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  const baseLinkClass =
    'flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all-300 duration-200';
  const activeLinkClass =
    'bg-primary-500 text-white shadow-md shadow-primary-500/20 dark:shadow-primary-500/10';
  const inactiveLinkClass =
    'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-primary-600 dark:hover:text-primary-400';

  return (
    <>
      {/* Mobile Sidebar backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 z-50 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50 dark:border-slate-800/50">
            <div className="flex items-center space-x-2 text-primary-600 dark:text-primary-400">
              <Library className="w-6 h-6" />
              <span className="font-extrabold text-lg tracking-tight text-slate-800 dark:text-white">
                SmartLibrary
              </span>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Links navigation list */}
          <nav className="p-4 space-y-1.5">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `${baseLinkClass} ${isActive ? activeLinkClass : inactiveLinkClass}`
                }
              >
                {link.icon}
                <span>{link.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-50 dark:border-slate-800/50">
          <button
            onClick={() => {
              onClose();
              logout();
            }}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-2xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all-300"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
