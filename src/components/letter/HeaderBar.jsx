import React from 'react';
import { GraduationCap, MailCheck, FlaskConical } from 'lucide-react';
import { Badge } from '../ui/Badge';

export function HeaderBar({ config, mockMode }) {
  return (
    <header className="bg-white border-b border-slate-200/90 sticky top-0 z-30 backdrop-blur-md bg-white/95">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-uin-700 text-white flex items-center justify-center shadow-sm shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Surat Izin Mengajar UKIN PPG
              </h1>
              {mockMode && (
                <Badge tone="amber" icon={FlaskConical}>
                  Preview Localhost
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              FITK UIN Syarif Hidayatullah Jakarta &bull;{' '}
              {config?.batch_label || 'Batch 1 Tahun 2026'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Badge tone="blue" icon={MailCheck}>
            Kirim Otomatis ke Email
          </Badge>
        </div>
      </div>
    </header>
  );
}
