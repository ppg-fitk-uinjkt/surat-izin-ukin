import React from 'react';

/**
 * Komponen input reusable dengan gaya modern clean serta dukungan elemen kanan (misal tombol lihat password).
 */
export function InputField({
  id,
  label,
  required = false,
  icon: Icon,
  rightElement = null,
  error = '',
  helper = '',
  readOnly = false,
  disabled = false,
  className = '',
  ...props
}) {
  const isLocked = readOnly || disabled;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-700"
        >
          <span>
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
          </span>
          {readOnly && (
            <span className="text-[11px] font-medium text-slate-400">
              Dari database
            </span>
          )}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={id}
          readOnly={readOnly}
          disabled={disabled}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:ring-4 ${
            Icon ? 'pl-10' : ''
          } ${rightElement ? 'pr-20' : ''} ${
            isLocked
              ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
              : error
                ? 'bg-rose-50/40 border-rose-300 text-slate-900 focus:bg-white focus:border-rose-500 focus:ring-rose-500/15'
                : 'bg-slate-100/85 border-slate-200/80 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1565C0] focus:ring-[#1565C0]/15'
          }`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">
            {rightElement}
          </div>
        )}
      </div>
      {error ? (
        <p className="text-xs text-rose-600 font-medium">{error}</p>
      ) : helper ? (
        <p className="text-xs text-slate-500">{helper}</p>
      ) : null}
    </div>
  );
}
