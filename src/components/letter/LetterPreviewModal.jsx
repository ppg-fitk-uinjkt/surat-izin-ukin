import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, QrCode, GraduationCap } from 'lucide-react';
import { Button } from '../ui/Button';
import { formatTanggalSuratHariIni } from '../../utils/dateFormatter';

/**
 * Pratinjau surat resmi sesuai tata letak dokumen Word FITK UIN Jakarta.
 */
export function LetterPreviewModal({ isOpen, onClose, data, existing, config }) {
  if (!isOpen || !data) return null;

  const prefix = config?.letter_number_prefix || 'B-404/F.1/PPG/KP.01.1/12/2026';
  const nomorSurat = existing?.nomor_surat || '0001 (Draft)';
  const tanggalSurat = existing?.tanggal_surat || formatTanggalSuratHariIni();
  const signerName = config?.signer_name || 'Nur Luthfi Rizqa Herianingtyas, M.Pd';
  const signerNip = config?.signer_nip || '199404012020122019';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="bg-white w-full max-w-3xl max-h-[92vh] rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
        >
          {/* Modal Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Pratinjau Dokumen Surat Resmi
              </h3>
              <p className="text-xs text-slate-500">
                Pastikan seluruh isian data sudah benar sebelum dikirim ke email.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
              >
                Cetak
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
                aria-label="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Letter Sheet Body */}
          <div className="p-4 sm:p-8 overflow-y-auto bg-slate-100/80">
            <div className="bg-white mx-auto max-w-[700px] p-6 sm:p-10 rounded-xl shadow-sm border border-slate-200 font-serif text-[13px] sm:text-[14px] leading-relaxed text-slate-900">
              {/* Kop Surat */}
              <div className="flex items-center gap-4 pb-3 border-b-[3px] border-uin-700">
                <div className="w-16 h-16 rounded-xl border-2 border-uin-700 bg-uin-50 flex flex-col items-center justify-center text-uin-800 shrink-0">
                  <GraduationCap className="w-8 h-8" />
                  <span className="text-[9px] font-sans font-bold tracking-wider">
                    UIN JKT
                  </span>
                </div>
                <div className="flex-1 text-center font-sans">
                  <p className="text-xs sm:text-sm font-semibold tracking-wide text-slate-800">
                    KEMENTERIAN AGAMA
                  </p>
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    UNIVERSITAS ISLAM NEGERI (UIN) SYARIF HIDAYATULLAH JAKARTA
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    FAKULTAS ILMU TARBIYAH DAN KEGURUAN
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-slate-600 mt-0.5">
                    Jl. Ir. H. Juanda No. 95 Ciputat 15412, Indonesia &bull; Telp. (62-21) 740 1925 &bull; Website: https://fitk.uinjkt.ac.id
                  </p>
                </div>
              </div>

              {/* Nomor, Lampiran, Hal & Tanggal */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-y-1">
                <div className="sm:col-span-8 space-y-0.5">
                  <div className="flex">
                    <span className="w-16 shrink-0">Nomor</span>
                    <span className="mr-2">:</span>
                    <span>
                      {prefix} {nomorSurat}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="w-16 shrink-0">Lamp.</span>
                    <span className="mr-2">:</span>
                    <span>-</span>
                  </div>
                  <div className="flex items-start">
                    <span className="w-16 shrink-0">Hal</span>
                    <span className="mr-2">:</span>
                    <span className="font-bold">
                      Permohonan Izin Mengajar dan Perekaman Video Pembelajaran untuk Uji Kinerja (UKIN) PPG
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-4 sm:text-right">
                  Tangerang Selatan, {tanggalSurat}
                </div>
              </div>

              {/* Penerima */}
              <div className="mt-5">
                <p>
                  Yth. Kepala {data.panggilan || '{{Panggilan}}'}{' '}
                  {data.nama_kepala_sekolah || '{{Nama Kepala Sekolah}}'}
                </p>
                <p>{data.nama_sekolah || '{{Nama Sekolah}}'}</p>
                <p>di</p>
                <p className="pl-6">Tempat</p>
              </div>

              {/* Isi Pembuka */}
              <div className="mt-4 space-y-3 text-justify">
                <p className="italic">
                  Assalamu&apos;alaikum warahmatullahi wabarakatuh
                </p>
                <p>
                  Dengan hormat, dalam rangka pelaksanaan Program Pendidikan Profesi Guru (PPG) Tahun 2026 pada Fakultas Ilmu Tarbiyah dan Keguruan UIN Syarif Hidayatullah Jakarta, mahasiswa PPG diwajibkan mengikuti Uji Kinerja (UKIN) sebagai salah satu syarat kelulusan. Uji Kinerja dilaksanakan melalui praktik mengajar di kelas yang direkam dalam bentuk video pembelajaran untuk dinilai oleh penguji.
                </p>
                <p>
                  Sehubungan dengan hal tersebut, kami mohon kesediaan Bapak/Ibu untuk memberikan izin kepada mahasiswa kami berikut ini:
                </p>
              </div>

              {/* Tabel Mahasiswa */}
              <div className="my-3 pl-6 sm:pl-10 space-y-1">
                <div className="flex">
                  <span className="w-44 shrink-0">Nama</span>
                  <span className="mr-2">:</span>
                  <span className="font-semibold">{data.nama_lengkap}</span>
                </div>
                <div className="flex">
                  <span className="w-44 shrink-0">Nomor Pendaftaran/NIM</span>
                  <span className="mr-2">:</span>
                  <span>{data.nomor_akun}</span>
                </div>
                <div className="flex">
                  <span className="w-44 shrink-0">Bidang Studi</span>
                  <span className="mr-2">:</span>
                  <span>{data.bidang_studi}</span>
                </div>
                <div className="flex">
                  <span className="w-44 shrink-0">Jenis Program</span>
                  <span className="mr-2">:</span>
                  <span>PPG Dalam Jabatan</span>
                </div>
              </div>

              <p className="text-justify">
                untuk melaksanakan praktik mengajar dan melakukan perekaman video pembelajaran di sekolah/madrasah yang Bapak/Ibu pimpin, dengan rincian sebagai berikut:
              </p>

              {/* Tabel Pelaksanaan */}
              <div className="my-3 pl-6 sm:pl-10 space-y-1">
                <div className="flex">
                  <span className="w-44 shrink-0">Kelas/Mata Pelajaran</span>
                  <span className="mr-2">:</span>
                  <span>
                    {data.kelas_mengajar || '{{Kelas}}'} /{' '}
                    {data.mata_pelajaran || '{{Mata Pelajaran}}'}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-44 shrink-0">Waktu Pelaksanaan</span>
                  <span className="mr-2">:</span>
                  <span>
                    {data.hari_tanggal_pelaksanaan || '{{Hari, Tanggal Pelaksanaan}}'}{' '}
                    pukul {data.pukul_mulai || '{{Pukul Mulai}}'} sampai{' '}
                    {data.pukul_selesai || '{{Pukul Selesai}}'} WIB
                  </span>
                </div>
              </div>

              {/* Penutup */}
              <div className="mt-3 space-y-3 text-justify">
                <p>
                  Video pembelajaran hanya digunakan untuk keperluan penilaian Uji Kinerja PPG dan tidak dipublikasikan untuk kepentingan lain. Selama perekaman, mahasiswa akan mematuhi tata tertib sekolah/madrasah serta menjaga kenyamanan dan privasi peserta didik.
                </p>
                <p>
                  Demikian permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.
                </p>
                <p className="italic">
                  Wassalamu&apos;alaikum warahmatullahi wabarakatuh.
                </p>
              </div>

              {/* QR Code & Tanda Tangan */}
              <div className="mt-7 flex items-end justify-between gap-4">
                <div className="flex flex-col items-center p-2.5 border border-slate-200 rounded-xl bg-slate-50">
                  <QrCode className="w-14 h-14 text-slate-800" />
                  <span className="font-sans text-[10px] text-slate-500 mt-1">
                    QR Verifikasi Surat
                  </span>
                </div>

                <div className="text-left min-w-[230px]">
                  <p>an. Dekan</p>
                  <p>Kaprodi PPG</p>
                  <div className="h-14 flex items-center text-[11px] font-sans italic text-uin-700/70">
                    [Tanda Tangan &amp; Stempel Digital FITK]
                  </div>
                  <p className="font-bold underline">{signerName}</p>
                  <p>NIP. {signerNip}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
