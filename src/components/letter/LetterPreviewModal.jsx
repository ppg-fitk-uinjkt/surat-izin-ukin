import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  PencilLine,
  AlertTriangle,
  Loader2,
  MoveVertical,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Button } from '../ui/Button';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Modal pratinjau surat berbasis canvas PDF (tanpa tombol Buka Penuh, tanpa fitur zoom,
 * dan dengan tinggi terbatas agar user wajib scroll untuk membaca keseluruhan surat).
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
  const containerRef = useRef(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState('');

  // Blokir shortcut zoom (Ctrl + +/-/0) dan print/save saat modal pratinjau aktif
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (['+', '-', '=', '_', '0', 'p', 's'].includes(key)) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen]);

  // Render seluruh halaman PDF ke <canvas> agar tidak memakai viewer bawaan browser
  useEffect(() => {
    if (!isOpen || !previewData?.pdf_base64) return undefined;

    let cancelled = false;
    const host = containerRef.current;
    if (host) host.innerHTML = '';

    async function renderPdfPages() {
      setRendering(true);
      setRenderError('');

      try {
        const binaryStr = atob(previewData.pdf_base64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i += 1) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        const loadingTask = pdfjsLib.getDocument({ data: bytes });
        const pdfDoc = await loadingTask.promise;
        if (cancelled) return;

        const targetDisplayWidth = Math.min(680, Math.max(300, (host?.clientWidth || 680) - 24));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
          const page = await pdfDoc.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const cssScale = targetDisplayWidth / baseViewport.width;
          const renderViewport = page.getViewport({ scale: cssScale * dpr });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = `${Math.floor(targetDisplayWidth)}px`;
          canvas.style.height = `${Math.floor(baseViewport.height * cssScale)}px`;
          canvas.className =
            'block mx-auto bg-white rounded-lg shadow-sm border border-slate-300 pointer-events-none select-none';

          const ctx = canvas.getContext('2d');
          await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;

          if (!cancelled && host) {
            host.appendChild(canvas);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError('Gagal merender halaman pratinjau PDF.');
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    }

    renderPdfPages();

    return () => {
      cancelled = true;
    };
  }, [isOpen, previewData]);

  if (!isOpen || !previewData || !payload) return null;

  const nextUsed = quota.used + 1;
  const remainingAfter = Math.max(0, quota.max - nextUsed);

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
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
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="p-2 rounded-xl text-blue-100 hover:text-white hover:bg-white/15 transition-colors disabled:opacity-40 shrink-0"
              aria-label="Tutup pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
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

          {/* Petunjuk Scroll */}
          <div className="px-5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MoveVertical className="w-3.5 h-3.5 text-[#0C4A8A]" />
              Gulir (scroll) ke bawah untuk memeriksa seluruh bagian surat
            </span>
            <span className="text-slate-500">Mode Pratinjau Terproteksi</span>
          </div>

          {/* Area Scroll Terbatas (Wajib Scroll, Tidak Bisa Zoom In/Out & Tidak Bisa Tampil Penuh Sekaligus) */}
          <div
            className="relative bg-slate-200/90 h-[330px] sm:h-[370px] overflow-y-auto overflow-x-hidden p-3 sm:p-4 select-none"
            style={{ touchAction: 'pan-y' }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {/* Watermark overlay tipis agar pratinjau tidak disalahgunakan sebelum dikirim */}
            <div
              aria-hidden="true"
              className="pointer-events-none sticky top-1/2 z-10 h-0 overflow-visible flex items-center justify-center opacity-15"
            >
              <span className="text-xl sm:text-3xl font-extrabold tracking-widest uppercase text-[#0C4A8A] -rotate-12 whitespace-nowrap">
                PRATINJAU &bull; BELUM DIKIRIM
              </span>
            </div>

            {rendering && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-600 gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#0C4A8A]" />
                <span className="text-xs font-medium">
                  Merender halaman pratinjau...
                </span>
              </div>
            )}

            {renderError && (
              <div className="p-6 text-center text-sm text-rose-600 font-medium bg-white rounded-xl border border-rose-200">
                {renderError}
              </div>
            )}

            <div ref={containerRef} className="space-y-4" />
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
