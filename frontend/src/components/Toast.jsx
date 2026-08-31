import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-blue-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-500" />,
  };

  const bgColors = {
    success: 'bg-white border-emerald-100 dark:bg-slate-900 dark:border-emerald-950/30',
    error: 'bg-white border-rose-100 dark:bg-slate-900 dark:border-rose-950/30',
    info: 'bg-white border-blue-100 dark:bg-slate-900 dark:border-blue-950/30',
    warning: 'bg-white border-amber-100 dark:bg-slate-900 dark:border-amber-950/30',
  };

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex items-center p-4 space-x-3 rounded-2xl border shadow-lg max-w-sm animate-slide-up ${bgColors[type]}`}
      role="alert"
    >
      <div className="flex-shrink-0">{icons[type]}</div>
      <div className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">
        {message}
      </div>
      <button
        onClick={onClose}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg p-0.5"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
