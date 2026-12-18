import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ArrowRight, CheckCircle2 } from 'lucide-react';
import { InputField } from '../ui/InputField';
import { Button } from '../ui/Button';
import { AlertBanner } from '../ui/AlertBanner';

export function AccountLookupStep({
  onLookup,
  loading,
  errorMessage,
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
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.25 }}
    >
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-white/20">
        {/* Panel Kiri Biru (mengikuti tema desain referensi) */}
        <div className="md:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#1976D2] via-[#0F58A8] to-[#083A7A] p-7 sm:p-9 text-white flex flex-col justify-between">
          {/* Dekorasi bulatan halus */}
          <div className="pointer-events-none absolute -top-16 -left-14 w-56 h-56 rounded-full bg-white/10 blur-sm" />
          <div className="pointer-events-none absolute -bottom-16 -right-12 w-52 h-52 rounded-full bg-gradient-to-tr from-[#072F63] to-[#2196F3]/40 opacity-85" />
          <div className="pointer-events-none absolute bottom-10 left-6 w-24 h-24 rounded-full bg-gradient-to-tr from-[#0A3E82] to-[#42A5F5]/40 opacity-75" />

          <div className="relative z-10 space-y-4">
            <span className="inline-block px-3 py-1 rounded-xl bg-white/15 border border-white/20 text-[11px] font-semibold tracking-wider uppercase">
              PPG Daljab 2026
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase">
                Selamat Datang
              </h2>
              <p className="mt-1 text-sm font-medium text-blue-100">
                Layanan Surat Permohonan Izin Mengajar UKIN
              </p>
            </div>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Buat surat izin resmi berkop FITK UIN Syarif Hidayatullah Jakarta
              secara instan dan terima file PDF langsung di email Anda.
            </p>
          </div>

          <div className="relative z-10 mt-8 pt-5 border-t border-white/15 space-y-2.5 text-xs text-blue-50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0" />
              <span>Data studi terisi otomatis dari Nomor Akun</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0" />
              <span>Pratinjau dokumen asli sebelum dikirim</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0" />
              <span>Maksimal {maxLimit}x kesempatan buat &amp; edit surat</span>
            </div>
          </div>
        </div>

        {/* Panel Kanan Putih (Form Input Nomor Akun) */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center bg-white relative overflow-hidden">
          <div className="pointer-events-none hidden sm:block absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-tr from-[#0F58A8] to-[#42A5F5] opacity-90" />

          <div className="relative z-10 max-w-md w-full mx-auto">
            <h3 className="text-2xl font-bold text-slate-900">
              Cek Nomor Akun
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Masukkan Nomor Akun / NIM PPG Anda untuk mulai membuat atau mengedit
              surat izin UKIN.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <InputField
                id="nomor_akun_lookup"
                label="Nomor Akun"
                required
                icon={User}
                placeholder="Masukkan Nomor Akun Anda"
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value);
                  if (validationError) setValidationError('');
                }}
                error={validationError}
                autoComplete="off"
              />

              <AnimatePresence>
                {errorMessage && (
                  <AlertBanner variant="error" title="Data Tidak Ditemukan">
                    {errorMessage}
                  </AlertBanner>
                )}
              </AnimatePresence>

              <Button
                type="submit"
                size="lg"
                loading={loading}
                icon={ArrowRight}
                className="w-full"
              >
                Lanjutkan
              </Button>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
