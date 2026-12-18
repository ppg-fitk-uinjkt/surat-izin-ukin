import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Komponen dropdown select reusable selaras dengan InputField.
 */
export function SelectField({
  id,
  label,
  required = false,
  icon: Icon,
  options = [],
  placeholder = 'Pilih opsi...',
  error = '',
  helper = '',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-medium text-slate-700"
        >
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <select
          id={id}
          disabled={disabled}
          className={`w-full appearance-none rounded-xl border px-3.5 py-2.5 pr-10 text-sm transition-all focus:outline-none focus:ring-4 ${
            Icon ? 'pl-10' : ''
          } ${
            disabled
              ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
              : error
                ? 'bg-rose-50/40 border-rose-300 text-slate-900 focus:bg-white focus:border-rose-500 focus:ring-rose-500/15'
                : 'bg-slate-100/85 border-slate-200/80 text-slate-900 focus:bg-white focus:border-[#1565C0] focus:ring-[#1565C0]/15'
          }`}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const text = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>
      {error ? (
        <p className="text-xs text-rose-600 font-medium">{error}</p>
      ) : helper ? (
        <p className="text-xs text-slate-500">{helper}</p>
      ) : null}
    </div>
  );
}
