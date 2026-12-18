import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, AlertTriangle, X } from 'lucide-react';
import { Button } from '../ui/Button';

export function ConfirmSubmitModal({
  isOpen,
  onClose,
  onConfirm,
  payload,
  quota,
  loading,
}) {
  if (!isOpen || !payload) return null;

  const nextUsed = quota.used + 1;
  const remainingAfter = Math.max(0, quota.max - nextUsed);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.18 }}
          className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Konfirmasi Generate &amp; Kirim Surat
            </h3>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4 text-sm text-slate-600">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-semibold">
                  Penggunaan ke-{nextUsed} dari maksimal {quota.max} kesempatan
                </p>
                <p className="mt-0.5">
                  {quota.used > 0
                    ? 'Data pada database akan menimpa (overwrite) data Anda sebelumnya.'
                    : 'Data Anda akan disimpan dan surat PDF akan digenerate.'}{' '}
                  Sisa kesempatan edit setelah ini:{' '}
                  <strong>{remainingAfter}x</strong>.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Email Tujuan</span>
                <span className="font-semibold text-slate-900 text-right break-all">
                  {payload.email}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Sekolah Tujuan</span>
                <span className="font-semibold text-slate-900 text-right">
                  {payload.nama_sekolah}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Jadwal UKIN</span>
                <span className="font-semibold text-slate-900 text-right">
                  {payload.hari_tanggal_pelaksanaan} ({payload.pukul_mulai}–
                  {payload.pukul_selesai} WIB)
                </span>
              </div>
            </div>
          </div>

          <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Periksa Lagi
            </Button>
            <Button
              variant="primary"
              icon={Send}
              loading={loading}
              onClick={onConfirm}
            >
              Ya, Generate &amp; Kirim
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
