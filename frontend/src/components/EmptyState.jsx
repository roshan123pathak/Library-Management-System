import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title, description, actionButton, icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center glass-card rounded-3xl p-8 max-w-lg mx-auto transition-all-300">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-500 mb-5">
        {icon || <Inbox className="w-8 h-8" />}
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{title || 'No Data Found'}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm leading-relaxed">
        {description || 'There are no items matching this criteria. Try refining search parameters or creating a new item.'}
      </p>
      {actionButton && <div>{actionButton}</div>}
    </div>
  );
}
