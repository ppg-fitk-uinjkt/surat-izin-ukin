import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  MailCheck,
  FileText,
  PencilLine,
  Eye,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { AlertBanner } from '../ui/AlertBanner';

export function SuccessSummaryStep({
  student,
  result,
  onEditAgain,
  onOpenPreview,
  onResetHome,
}) {
  const { quota, nomor_surat_full, tanggal_surat, pdf_url, submission } = result;
  const isMockPdf = !pdf_url || pdf_url === '#preview-pdf-lokal';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="emerald" icon={MailCheck}>
                Terkirim ke Email
              </Badge>
              <Badge tone={quota.is_locked ? 'rose' : 'blue'}>
                Kuota Terpakai: {quota.used}/{quota.max}
              </Badge>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Surat Permohonan Izin UKIN Berhasil Dibuat!
            </h2>
            <p className="text-sm text-slate-600">
              File PDF surat resmi telah dikirimkan ke{' '}
              <strong className="text-slate-900">{submission?.email}</strong>.
              Silakan cek kotak masuk atau folder spam email Anda.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm">
          <div>
            <p className="text-slate-500 text-xs">Nomor Surat</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {nomor_surat_full}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Tanggal Terbit</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {tanggal_surat}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Nama Mahasiswa</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {student.nama_lengkap} ({student.nomor_akun})
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Sekolah Tujuan</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {submission?.nama_sekolah}
            </p>
          </div>
        </div>

        <div className="mt-4">
          {quota.is_locked ? (
            <AlertBanner variant="warning" title="Batas Maksimal Tercapai (3/3)">
              Anda telah menggunakan seluruh kesempatan pembuatan/edit surat (3 kali).
              Perubahan data tidak dapat dilakukan kembali.
            </AlertBanner>
          ) : (
            <AlertBanner variant="info" title="Masih Tersedia Fitur Edit">
              Jika terdapat kesalahan ketik pada surat, Anda masih memiliki{' '}
              <strong>{quota.remaining} kesempatan edit</strong>. Perubahan akan
              menimpa data lama dan mengirim PDF baru ke email Anda.
            </AlertBanner>
          )}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {isMockPdf ? (
              <Button variant="primary" icon={Eye} onClick={onOpenPreview}>
                Lihat Pratinjau Surat
              </Button>
            ) : (
              <a
                href={pdf_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-uin-700 text-white text-sm font-medium hover:bg-uin-800 transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Unduh PDF di Drive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {!quota.is_locked && (
              <Button variant="outline" icon={PencilLine} onClick={onEditAgain}>
                Edit Surat ({quota.remaining}x tersisa)
              </Button>
            )}
          </div>

          <Button variant="ghost" icon={RotateCcw} onClick={onResetHome}>
            Cek Nomor Akun Lain
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
