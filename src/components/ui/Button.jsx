import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#0C4A8A] text-white hover:bg-[#093A6E] focus:ring-[#1565C0]/30 shadow-sm disabled:bg-slate-300 disabled:text-slate-500',
  secondary:
    'bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-500/30 shadow-sm disabled:bg-slate-300 disabled:text-slate-500',
  outline:
    'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:border-[#0C4A8A]/50 focus:ring-[#1565C0]/15 disabled:opacity-50',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-400/20 disabled:opacity-50',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-5 py-3 text-sm sm:text-base rounded-xl gap-2',
};

/**
 * Tombol reusable dengan dukungan loading spinner dan ikon Lucide.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus:ring-4 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}
