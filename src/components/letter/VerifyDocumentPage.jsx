import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ShieldX,
  Loader2,
  ArrowLeft,
  FileCheck2,
  UserCheck,
  Building2,
  CalendarClock,
} from 'lucide-react';
import { verifyDocumentByAccount } from '../../services/letterApi';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

/**
 * Halaman verifikasi keaslian surat resmi saat QR Code di-scan (?verify=NOMOR_AKUN).
 */
export function VerifyDocumentPage({ verifyAccount, verifyNo = '' }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [docData, setDocData] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    verifyDocumentByAccount(verifyAccount, verifyNo)
      .then((res) => {
        if (!active) return;
        if (res?.ok && res?.data?.valid) {
          setDocData(res.data);
        } else {
          setError(
            res?.message ||
              'Dokumen tidak ditemukan atau belum pernah diterbitkan secara resmi.'
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Gagal memverifikasi dokumen.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [verifyAccount, verifyNo]);

  const handleBackHome = () => {
    window.location.href = window.location.pathname;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="shadow-2xl border-white/40 max-w-2xl mx-auto">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-600">
            <Loader2 className="w-8 h-8 animate-spin text-[#0C4A8A]" />
            <p className="text-sm font-medium">
              Memverifikasi keaslian dokumen surat...
            </p>
          </div>
        ) : error ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <ShieldX className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <Badge tone="rose">DOKUMEN TIDAK TERDAFTAR</Badge>
              <h2 className="text-xl font-bold text-slate-900">
                Verifikasi Surat Gagal
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {error}
              </p>
            </div>
            <Button variant="outline" icon={ArrowLeft} onClick={handleBackHome}>
              Kembali ke Halaman Utama
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Banner Status Sah */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <Badge tone="emerald" icon={FileCheck2}>
                  DOKUMEN SAH &amp; TERVERIFIKASI
                </Badge>
                <h2 className="text-lg sm:text-xl font-bold text-emerald-950">
                  Surat Permohonan Izin Mengajar UKIN PPG Resmi
                </h2>
                <p className="text-xs sm:text-sm text-emerald-900/90 leading-relaxed">
                  Dokumen ini adalah surat resmi yang <strong>SAH</strong> dan
                  tercatat pada sistem Fakultas Ilmu Tarbiyah dan Keguruan
                  (FITK) UIN Syarif Hidayatullah Jakarta untuk keperluan Uji
                  Kinerja (UKIN) Program Pendidikan Profesi Guru (PPG) Dalam
                  Jabatan Tahun 2026.
                </p>
              </div>
            </div>

            {/* Rincian Dokumen */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Nomor Surat Resmi</p>
                <p className="font-bold text-[#0C4A8A] mt-0.5">
                  {docData.nomor_surat_full}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Tanggal Terbit</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {docData.tanggal_surat}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-[#0C4A8A]" />
                  Mahasiswa PPG
                </p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {docData.nama_lengkap}
                </p>
                <p className="text-xs text-slate-600">
                  NIM/Akun: {docData.nomor_akun} &bull; {docData.bidang_studi}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#0C4A8A]" />
                  {docData.jenis_sekolah} Tujuan
                </p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {docData.nama_sekolah}
                </p>
                <p className="text-xs text-slate-600">
                  Kepala: {docData.panggilan} {docData.nama_kepala_sekolah}
                </p>
              </div>

              <div className="sm:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <CalendarClock className="w-3.5 h-3.5 text-[#0C4A8A]" />
                  Jadwal &amp; Mata Pelajaran UKIN
                </p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {docData.kelas_mengajar} / {docData.mata_pelajaran}
                </p>
                <p className="text-xs text-slate-600">
                  {docData.hari_tanggal_pelaksanaan} pukul {docData.pukul_mulai}{' '}
                  s.d. {docData.pukul_selesai} WIB
                </p>
              </div>
            </div>

            {/* Penandatangan */}
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-slate-500">Pejabat Penandatangan</p>
                <p className="font-bold text-slate-900">
                  {docData.signer_name} (Kaprodi PPG)
                </p>
              </div>
              <p className="font-mono text-slate-700">
                NIP. {docData.signer_nip}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <Button variant="outline" icon={ArrowLeft} onClick={handleBackHome}>
                Buka Form Pengajuan Surat
              </Button>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
