import React from 'react';
import { ArrowUpDown } from 'lucide-react';

export default function DataTable({ headers, data, onSort, isLoading, renderRow, emptyMessage }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800/80 table-shadow bg-white dark:bg-slate-900/50">
      <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
        <thead className="bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            {headers.map((header) => (
              <th
                key={header.key}
                scope="col"
                className={`px-6 py-4 font-bold ${
                  header.sortable ? 'cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/60 select-none' : ''
                }`}
                onClick={() => header.sortable && onSort && onSort(header.key)}
              >
                <div className="flex items-center space-x-1.5">
                  <span>{header.label}</span>
                  {header.sortable && <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 bg-transparent">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                {headers.map((_, colIdx) => (
                  <td key={colIdx} className="px-6 py-4">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className="px-6 py-12 text-center text-slate-400">
                {emptyMessage || 'No records found.'}
              </td>
            </tr>
          ) : (
            data.map((item, index) => renderRow(item, index))
          )}
        </tbody>
      </table>
    </div>
  );
}
