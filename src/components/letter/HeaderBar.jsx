import React from 'react';
import { MailCheck } from 'lucide-react';

export function HeaderBar({ config }) {
  return (
    <header className="w-full border-b border-white/15 bg-[#083873]/55 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="bg-white px-3 py-1.5 rounded-xl shadow-sm shrink-0 flex items-center justify-center">
            <img
              src="/logo-institusi.png"
              alt="Logo Kemenag, UIN Jakarta, dan FITK"
              className="h-9 sm:h-10 w-auto object-contain block"
            />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Surat Izin Mengajar UKIN PPG
            </h1>
            <p className="text-xs text-blue-100/85">
              FITK UIN Syarif Hidayatullah Jakarta &bull;{' '}
              {config?.batch_label || 'Batch 1 Tahun 2026'}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-medium text-white self-start sm:self-auto">
          <MailCheck className="w-3.5 h-3.5 text-sky-200" />
          <span>Otomatis Terkirim ke Email</span>
        </div>
      </div>
    </header>
  );
}
