import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const VARIANT_MAP = {
  info: {
    container: 'bg-uin-50/80 border-uin-200 text-uin-900',
    iconClass: 'text-uin-600',
    Icon: Info,
  },
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    iconClass: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-900',
    iconClass: 'text-amber-600',
    Icon: AlertTriangle,
  },
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-900',
    iconClass: 'text-rose-600',
    Icon: AlertCircle,
  },
};

/**
 * Banner notifikasi/alert reusable dengan animasi Framer Motion.
 */
export function AlertBanner({
  variant = 'info',
  title,
  children,
  className = '',
}) {
  const config = VARIANT_MAP[variant] || VARIANT_MAP.info;
  const Icon = config.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className={`flex items-start gap-3 p-4 rounded-2xl border ${config.container} ${className}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconClass}`} />
      <div className="text-xs sm:text-sm space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>
    </motion.div>
  );
}
