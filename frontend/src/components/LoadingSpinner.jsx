import React from 'react';

export default function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className={`flex flex-col items-center justify-center space-y-2 ${className}`}>
      <div
        className={`${sizeClasses[size]} border-primary-500 border-t-transparent rounded-full animate-spin`}
      />
      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
        Loading...
      </span>
    </div>
  );
}

export function SkeletonRow({ cols = 5 }) {
  return (
    <tr className="animate-pulse border-b border-slate-100 dark:border-slate-800">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
        </td>
      ))}
    </tr>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-4 space-y-4 animate-pulse">
      <div className="aspect-[3/4] bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
      <div className="flex justify-between items-center pt-2">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3"></div>
      </div>
    </div>
  );
}
