import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  PencilLine,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Modal pratinjau surat yang merender PDF asli langsung dari Template Google Docs,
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
  const [pdfBlobUrl, setPdfBlobUrl] = useState('');

  useEffect(() => {
    if (!isOpen || !previewData?.pdf_base64) {
      setPdfBlobUrl('');
      return undefined;
    }

    try {
      const byteChars = atob(previewData.pdf_base64);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i += 1) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([new Uint8Array(byteNumbers)], {
        type: 'application/pdf',
      });
      const objectUrl = URL.createObjectURL(blob);
      setPdfBlobUrl(objectUrl);

      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    } catch {
      setPdfBlobUrl('');
      return undefined;
    }
  }, [isOpen, previewData]);

  if (!isOpen || !previewData || !payload) return null;

  const nextUsed = quota.used + 1;
  const remainingAfter = Math.max(0, quota.max - nextUsed);
  const viewerUrl = pdfBlobUrl
    ? `${pdfBlobUrl}#toolbar=0&navpanes=0&view=FitH`
    : previewData.pdf_preview_url || '';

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
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#0C4A8A] text-white">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold truncate">
                Pratinjau Surat dari Template Resmi
              </h3>
              <p className="text-xs text-blue-100">
                Nomor Surat: <strong>{previewData.nomor_surat_full}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {viewerUrl && (
                <a
                  href={pdfBlobUrl || previewData.pdf_preview_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Buka Penuh</span>
                </a>
              )}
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
          </div>

          {/* Info Bar Kuota */}
          <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Jika isi surat sudah benar, klik{' '}
              <strong>Sudah Fix, Generate &amp; Kirim</strong> (kesempatan ke-
              <strong>{nextUsed}</strong> dari <strong>{quota.max}</strong>,
              sisa setelah ini: <strong>{remainingAfter}x</strong>) untuk
              mengirim PDF ke <strong>{payload.email}</strong>.
            </span>
          </div>

          {/* Viewer PDF Asli dari Template Google Docs */}
          <div className="flex-1 bg-slate-200/90 p-2 sm:p-4 overflow-hidden flex flex-col min-h-[440px]">
            {viewerUrl ? (
              <iframe
                title="Pratinjau PDF Surat Resmi"
                src={viewerUrl}
                className="w-full h-full min-h-[460px] sm:min-h-[560px] bg-white rounded-xl border border-slate-300 shadow-sm"
              />
            ) : previewData.html ? (
              <iframe
                title="Pratinjau HTML Surat Resmi"
                srcDoc={previewData.html}
                className="w-full h-full min-h-[460px] sm:min-h-[560px] bg-white rounded-xl border border-slate-300 shadow-sm"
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
