import React from 'react';

/**
 * Container card reusable dengan batas lengkung maksimal rounded-2xl.
 */
export function Card({ children, className = '', padding = 'p-6 sm:p-8' }) {
  return (
    <div
      className={`bg-white border border-slate-200/90 rounded-2xl shadow-sm ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
