import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Building2,
  UserRound,
  Calendar,
  Clock,
  BookMarked,
  GraduationCap,
  FileCheck2,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { InputField } from '../ui/InputField';
import { SelectField } from '../ui/SelectField';
import { Button } from '../ui/Button';
import { AlertBanner } from '../ui/AlertBanner';
import { StudentProfileCard } from './StudentProfileCard';
import {
  formatHariTanggalIndo,
  isValidEmail,
  isTimeRangeValid,
} from '../../utils/dateFormatter';

export function LetterFormStep({
  config,
  student,
  quota,
  existingSubmission,
  onChangeAccount,
  onRequestPreview,
  previewLoading,
  submitError,
}) {
  const isLocked = quota.is_locked;
  const isEditMode = quota.used > 0 && !isLocked;

  const [form, setForm] = useState({
    nama_lengkap: '',
    email: '',
    panggilan: '',
    nama_kepala_sekolah: '',
    jenis_sekolah: '',
    nama_sekolah: '',
    kelas_mengajar: '',
    mata_pelajaran: '',
    tanggal_pelaksanaan_iso: '',
    pukul_mulai: '',
    pukul_selesai: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      nama_lengkap:
        existingSubmission?.nama_lengkap || student?.nama_lengkap || '',
      email: existingSubmission?.email || '',
      panggilan: existingSubmission?.panggilan || '',
      nama_kepala_sekolah: existingSubmission?.nama_kepala_sekolah || '',
      jenis_sekolah: existingSubmission?.jenis_sekolah || '',
      nama_sekolah: existingSubmission?.nama_sekolah || '',
      kelas_mengajar: existingSubmission?.kelas_mengajar || '',
      mata_pelajaran:
        existingSubmission?.mata_pelajaran || student?.bidang_studi || '',
      tanggal_pelaksanaan_iso:
        existingSubmission?.tanggal_pelaksanaan_iso || '',
      pukul_mulai: existingSubmission?.pukul_mulai || '',
      pukul_selesai: existingSubmission?.pukul_selesai || '',
    });
    setErrors({});
  }, [existingSubmission, student]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const formattedHariTanggal = formatHariTanggalIndo(
    form.tanggal_pelaksanaan_iso
  );

  const buildPayload = () => ({
    nomor_akun: student.nomor_akun,
    nama_lengkap: form.nama_lengkap.trim(),
    bidang_studi: student.bidang_studi,
    kelas_ppg: student.kelas_ppg,
    email: form.email.trim(),
    panggilan: form.panggilan,
    nama_kepala_sekolah: form.nama_kepala_sekolah.trim(),
    jenis_sekolah: form.jenis_sekolah,
    nama_sekolah: form.nama_sekolah.trim(),
    kelas_mengajar: form.kelas_mengajar.trim(),
    mata_pelajaran: form.mata_pelajaran.trim(),
    tanggal_pelaksanaan_iso: form.tanggal_pelaksanaan_iso,
    hari_tanggal_pelaksanaan: formattedHariTanggal,
    pukul_mulai: form.pukul_mulai,
    pukul_selesai: form.pukul_selesai,
  });

  const validate = () => {
    const nextErrors = {};
    if (!form.nama_lengkap.trim()) {
      nextErrors.nama_lengkap = 'Nama lengkap wajib diisi.';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Masukkan alamat email aktif yang valid.';
    }
    if (!form.panggilan) {
      nextErrors.panggilan = 'Pilih panggilan Kepala Sekolah.';
    }
    if (!form.nama_kepala_sekolah.trim()) {
      nextErrors.nama_kepala_sekolah = 'Nama Kepala Sekolah wajib diisi.';
    }
    if (!form.jenis_sekolah) {
      nextErrors.jenis_sekolah = 'Pilih Sekolah atau Madrasah.';
    }
    if (!form.nama_sekolah.trim()) {
      nextErrors.nama_sekolah = 'Nama Sekolah/Madrasah wajib diisi.';
    }
    if (!form.kelas_mengajar.trim()) {
      nextErrors.kelas_mengajar = 'Kelas mengajar wajib diisi.';
    }
    if (!form.mata_pelajaran.trim()) {
      nextErrors.mata_pelajaran = 'Mata pelajaran wajib diisi.';
    }
    if (!form.tanggal_pelaksanaan_iso) {
      nextErrors.tanggal_pelaksanaan_iso = 'Pilih tanggal pelaksanaan UKIN.';
    }
    if (!form.pukul_mulai) {
      nextErrors.pukul_mulai = 'Jam mulai wajib diisi.';
    }
    if (!form.pukul_selesai) {
      nextErrors.pukul_selesai = 'Jam selesai wajib diisi.';
    } else if (
      form.pukul_mulai &&
      !isTimeRangeValid(form.pukul_mulai, form.pukul_selesai)
    ) {
      nextErrors.pukul_selesai = 'Jam selesai harus lebih akhir dari jam mulai.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleGenerateClick = (e) => {
    e.preventDefault();
    if (isLocked) return;
    if (!validate()) return;
    onRequestPreview(buildPayload());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <StudentProfileCard
        student={student}
        displayName={form.nama_lengkap}
        quota={quota}
        onChangeAccount={onChangeAccount}
      />

      {isLocked && (
        <AlertBanner variant="error" title="Kuota Generate Surat Telah Habis (3/3)">
          <p>
            Nomor Akun <strong>{student.nomor_akun}</strong> telah menggunakan
            seluruh kesempatan generate/edit surat ({quota.max} kali). Pengubahan
            data dikunci, namun Anda tetap dapat membuka file PDF surat terakhir.
          </p>
        </AlertBanner>
      )}

      {isEditMode && (
        <AlertBanner variant="warning" title="Mode Perbaikan Surat (Nomor Surat Baru)">
          Data pengajuan terakhir Anda sudah dimuat untuk memudahkan perbaikan.
          Saat disetujui dan dikirim, sistem akan menerbitkan surat baru dengan{' '}
          <strong>nomor surat baru</strong> (tercatat sebagai baris baru pada
          riwayat) dan mengirim PDF terbaru ke email Anda.
        </AlertBanner>
      )}

      <Card className="shadow-xl border-white/40">
        <form onSubmit={handleGenerateClick} className="space-y-7">
          {/* Bagian 1: Identitas Mahasiswa */}
          <section className="space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                1. Identitas Mahasiswa pada Surat
              </h3>
              <p className="text-xs text-slate-500">
                Periksa nama lengkap Anda. Anda dapat memperbaiki ejaan atau menambahkan gelar jika diperlukan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="nama_lengkap"
                label="Nama Lengkap"
                required
                icon={UserRound}
                placeholder="Masukkan nama lengkap beserta gelar"
                value={form.nama_lengkap}
                onChange={handleChange('nama_lengkap')}
                error={errors.nama_lengkap}
                disabled={isLocked}
                helper="Dapat diubah sesuai penulisan resmi pada surat."
              />
              <InputField
                id="auto_nomor_akun"
                label="Nomor Pendaftaran / NIM"
                value={student.nomor_akun}
                readOnly
              />
              <InputField
                id="auto_bidang_studi"
                label="Bidang Studi"
                value={student.bidang_studi}
                readOnly
              />
              <InputField
                id="auto_jenis_program"
                label="Jenis Program"
                value={config?.program_title || 'PPG Dalam Jabatan'}
                readOnly
              />
            </div>
          </section>

          {/* Bagian 2: Email & Tujuan Sekolah */}
          <section className="space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                2. Email Penerima &amp; Tujuan Surat
              </h3>
              <p className="text-xs text-slate-500">
                File PDF surat resmi akan dikirim ke email di bawah ini dan ditujukan kepada pimpinan sekolah/madrasah.
              </p>
            </div>

            <InputField
              id="email"
              type="email"
              label="Alamat Email Penerima"
              required
              icon={Mail}
              placeholder="contoh: nama.mahasiswa@gmail.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              disabled={isLocked}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectField
                id="panggilan"
                label="Sapaan Kepala Sekolah"
                required
                icon={UserRound}
                options={config?.panggilan_options || ['Bapak', 'Ibu']}
                placeholder="Pilih sapaan"
                value={form.panggilan}
                onChange={handleChange('panggilan')}
                error={errors.panggilan}
                disabled={isLocked}
              />

              <InputField
                id="nama_kepala_sekolah"
                label="Nama Kepala Sekolah / Madrasah"
                required
                icon={UserRound}
                placeholder="Contoh: Drs. H. Ahmad Fauzi, M.Pd"
                value={form.nama_kepala_sekolah}
                onChange={handleChange('nama_kepala_sekolah')}
                error={errors.nama_kepala_sekolah}
                disabled={isLocked}
                className="sm:col-span-2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectField
                id="jenis_sekolah"
                label="Jenis Sekolah / Madrasah"
                required
                icon={Building2}
                options={config?.jenis_sekolah_options || ['Sekolah', 'Madrasah']}
                placeholder="Pilih jenis"
                value={form.jenis_sekolah}
                onChange={handleChange('jenis_sekolah')}
                error={errors.jenis_sekolah}
                disabled={isLocked}
              />

              <InputField
                id="nama_sekolah"
                label="Nama Sekolah / Madrasah"
                required
                icon={Building2}
                placeholder="Contoh: MAN 1 Tangerang Selatan / MI Al-Hidayah"
                value={form.nama_sekolah}
                onChange={handleChange('nama_sekolah')}
                error={errors.nama_sekolah}
                disabled={isLocked}
                className="sm:col-span-2"
              />
            </div>
          </section>

          {/* Bagian 3: Jadwal Pelaksanaan UKIN */}
          <section className="space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                3. Rincian Praktik Mengajar &amp; Perekaman UKIN
              </h3>
              <p className="text-xs text-slate-500">
                Isi kelas, mata pelajaran, tanggal, dan jam pelaksanaan perekaman video pembelajaran.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="kelas_mengajar"
                label="Kelas yang Diajar"
                required
                icon={GraduationCap}
                placeholder="Contoh: Kelas VIII A / Kelas 4 / Kelompok B"
                value={form.kelas_mengajar}
                onChange={handleChange('kelas_mengajar')}
                error={errors.kelas_mengajar}
                disabled={isLocked}
              />

              <InputField
                id="mata_pelajaran"
                label="Mata Pelajaran"
                required
                icon={BookMarked}
                placeholder="Contoh: Akidah Akhlak"
                value={form.mata_pelajaran}
                onChange={handleChange('mata_pelajaran')}
                error={errors.mata_pelajaran}
                disabled={isLocked}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField
                id="tanggal_pelaksanaan_iso"
                type="date"
                label="Tanggal Pelaksanaan"
                required
                icon={Calendar}
                value={form.tanggal_pelaksanaan_iso}
                onChange={handleChange('tanggal_pelaksanaan_iso')}
                error={errors.tanggal_pelaksanaan_iso}
                disabled={isLocked}
                helper={
                  formattedHariTanggal
                    ? `Di surat: ${formattedHariTanggal}`
                    : 'Format otomatis ke hari & tanggal Indonesia'
                }
              />

              <InputField
                id="pukul_mulai"
                type="time"
                label="Pukul Mulai (WIB)"
                required
                icon={Clock}
                value={form.pukul_mulai}
                onChange={handleChange('pukul_mulai')}
                error={errors.pukul_mulai}
                disabled={isLocked}
              />

              <InputField
                id="pukul_selesai"
                type="time"
                label="Pukul Selesai (WIB)"
                required
                icon={Clock}
                value={form.pukul_selesai}
                onChange={handleChange('pukul_selesai')}
                error={errors.pukul_selesai}
                disabled={isLocked}
              />
            </div>
          </section>

          {submitError && (
            <AlertBanner variant="error" title="Terjadi Kesalahan">
              {submitError}
            </AlertBanner>
          )}

          {/* Action Bar: Hanya tombol Generate (Pratinjau muncul setelah klik Generate) */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              {existingSubmission?.pdf_url && (
                <a
                  href={existingSubmission.pdf_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#0C4A8A] bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Lihat PDF Terakhir</span>
                </a>
              )}
            </div>

            {isLocked ? (
              <Button variant="secondary" icon={Lock} disabled>
                Kuota Edit Telah Penuh (3/3)
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                loading={previewLoading}
                icon={FileCheck2}
                className="w-full sm:w-auto"
              >
                {previewLoading
                  ? 'Menyiapkan Pratinjau Template...'
                  : 'Generate Surat'}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </motion.div>
  );
}
