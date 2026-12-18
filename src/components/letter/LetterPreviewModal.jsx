import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, PencilLine, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Modal pratinjau surat yang dirender langsung dari template Google Docs asli,
 * lalu menyediakan tombol Generate & Kirim final apabila data sudah fix.
 */
export function LetterPreviewModal({
  isOpen,
  onClose,
  onConfirmGenerate,
  previewData,
  payload,
  quota,
  submitting,
}) {
  if (!isOpen || !previewData || !payload) return null;

  const nextUsed = quota.used + 1;
  const remainingAfter = Math.max(0, quota.max - nextUsed);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="bg-white w-full max-w-4xl max-h-[94vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        >
          {/* Header Modal */}
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#0C4A8A] text-white">
            <div>
              <h3 className="text-sm sm:text-base font-bold">
                Pratinjau Surat dari Template Resmi
              </h3>
              <p className="text-xs text-blue-100">
                Periksa seluruh isi surat di bawah ini. Jika sudah sesuai, klik tombol Generate &amp; Kirim ke Email.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="p-2 rounded-xl text-blue-100 hover:text-white hover:bg-white/15 transition-colors disabled:opacity-40"
              aria-label="Tutup pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Info Bar Kuota */}
          <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Pengiriman final akan menggunakan kesempatan ke-
              <strong>{nextUsed}</strong> dari <strong>{quota.max}</strong>{' '}
              (sisa edit setelah ini: <strong>{remainingAfter}x</strong>) dan
              mengirim PDF ke <strong>{payload.email}</strong>.
            </span>
          </div>

          {/* Isi Pratinjau Asli dari Google Docs Template */}
          <div className="flex-1 bg-slate-200/80 p-3 sm:p-5 overflow-hidden flex flex-col min-h-[420px]">
            {previewData.preview_mode === 'html' && previewData.html ? (
              <iframe
                title="Pratinjau Surat Resmi Template"
                srcDoc={previewData.html}
                className="w-full h-full min-h-[440px] sm:min-h-[540px] bg-white rounded-xl border border-slate-300 shadow-sm"
              />
            ) : previewData.pdf_preview_url ? (
              <iframe
                title="Pratinjau PDF Template"
                src={previewData.pdf_preview_url}
                className="w-full h-full min-h-[440px] sm:min-h-[540px] bg-white rounded-xl border border-slate-300 shadow-sm"
              />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
                Pratinjau template tidak dapat dimuat.
              </div>
            )}
          </div>

          {/* Footer Tombol Konfirmasi / Edit */}
          <div className="px-5 py-4 bg-white border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            <Button
              variant="outline"
              icon={PencilLine}
              onClick={onClose}
              disabled={submitting}
            >
              Ubah Data Kembali
            </Button>

            <Button
              variant="primary"
              size="lg"
              icon={Send}
              loading={submitting}
              onClick={onConfirmGenerate}
            >
              {submitting
                ? 'Menggenerate PDF & Mengirim Email...'
                : `Sudah Fix, Generate & Kirim (${nextUsed}/${quota.max})`}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
