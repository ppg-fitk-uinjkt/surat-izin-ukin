import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, KeyRound, ArrowRight, Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { InputField } from '../ui/InputField';
import { Button } from '../ui/Button';
import { AlertBanner } from '../ui/AlertBanner';
import { MOCK_STUDENTS } from '../../data/mockStudents';

export function AccountLookupStep({
  onLookup,
  loading,
  errorMessage,
  mockMode,
  maxLimit = 3,
}) {
  const [accountNumber, setAccountNumber] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = accountNumber.trim();
    if (!cleaned) {
      setValidationError('Masukkan Nomor Akun / NIM PPG Anda terlebih dahulu.');
      return;
    }
    setValidationError('');
    onLookup(cleaned);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <Card>
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-uin-50 text-uin-700 text-xs font-semibold mb-3 border border-uin-100">
            <KeyRound className="w-3.5 h-3.5" />
            Verifikasi Data Mahasiswa PPG
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Masukkan Nomor Akun Anda
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Sistem akan membaca data resmi Anda (Nama Lengkap, Bidang Studi, dan
            Kelas) secara otomatis serta mengecek riwayat pembuatan surat (maksimal{' '}
            <strong className="font-semibold text-slate-800">
              {maxLimit} kali
            </strong>{' '}
            melalui fitur edit).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <InputField
            id="nomor_akun_lookup"
            label="Nomor Akun / Nomor Pendaftaran PPG"
            required
            icon={Search}
            placeholder="Contoh: 20286261180003"
            value={accountNumber}
            onChange={(e) => {
              setAccountNumber(e.target.value);
              if (validationError) setValidationError('');
            }}
            error={validationError}
            helper="Gunakan Nomor Akun sesuai daftar peserta PPG Daljab 2026 FITK UIN Jakarta."
            autoComplete="off"
          />

          <AnimatePresence>
            {errorMessage && (
              <AlertBanner variant="error" title="Data Tidak Ditemukan">
                {errorMessage}
              </AlertBanner>
            )}
          </AnimatePresence>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
            <Button
              type="submit"
              size="lg"
              loading={loading}
              icon={ArrowRight}
              className="w-full sm:w-auto"
            >
              Cek Data &amp; Lanjutkan
            </Button>
          </div>
        </form>

        {mockMode && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Sampel Nomor Akun untuk Uji Coba Preview Localhost:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {MOCK_STUDENTS.slice(0, 6).map((s) => (
                <button
                  key={s.nomor_akun}
                  type="button"
                  onClick={() => {
                    setAccountNumber(s.nomor_akun);
                    setValidationError('');
                  }}
                  className="text-left px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-uin-50 hover:border-uin-200 transition-colors text-xs"
                >
                  <span className="font-mono font-semibold text-slate-800 block">
                    {s.nomor_akun}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {s.nama_lengkap} &bull; {s.bidang_studi}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
