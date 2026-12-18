import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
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
  const [nikPassword, setNikPassword] = useState('');
  const [showNik, setShowNik] = useState(false);
  const [errors, setErrors] = useState({ account: '', nik: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedAccount = accountNumber.trim();
    const cleanedNik = nikPassword.trim();
    const nextErrors = { account: '', nik: '' };

    if (!cleanedAccount) {
      nextErrors.account = 'Masukkan Nomor Akun / NIM PPG Anda.';
    }
    if (!cleanedNik) {
      nextErrors.nik = 'Masukkan NIK Anda sebagai password.';
    }

    if (nextErrors.account || nextErrors.nik) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ account: '', nik: '' });
    onLookup(cleanedAccount, cleanedNik);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.25 }}
    >
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-white/20">
        {/* Panel Kiri Biru */}
        <div className="md:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#1976D2] via-[#0F58A8] to-[#083A7A] p-7 sm:p-9 text-white flex flex-col justify-between">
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
              <span>Login aman menggunakan Nomor Akun &amp; NIK</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0" />
              <span>Pratinjau surat resmi sebelum dikirim</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0" />
              <span>Maksimal {maxLimit}x penerbitan surat</span>
            </div>
          </div>
        </div>

        {/* Panel Kanan Putih (Form Login Nomor Akun & NIK) */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center bg-white relative overflow-hidden">
          <div className="pointer-events-none hidden sm:block absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-tr from-[#0F58A8] to-[#42A5F5] opacity-90" />

          <div className="relative z-10 max-w-md w-full mx-auto">
            <h3 className="text-2xl font-bold text-slate-900">Masuk</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Masukkan <strong>Nomor Akun</strong> dan <strong>NIK</strong>{' '}
              (sebagai password) untuk mulai membuat surat izin UKIN.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <InputField
                id="nomor_akun_lookup"
                label="Nomor Akun"
                required
                icon={User}
                placeholder="Masukkan Nomor Akun Anda"
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value);
                  if (errors.account) {
                    setErrors((prev) => ({ ...prev, account: '' }));
                  }
                }}
                error={errors.account}
                autoComplete="username"
              />

              <InputField
                id="nik_password_lookup"
                type={showNik ? 'text' : 'password'}
                label="NIK (Password)"
                required
                icon={Lock}
                placeholder="Masukkan 16 digit NIK Anda"
                value={nikPassword}
                onChange={(e) => {
                  setNikPassword(e.target.value);
                  if (errors.nik) {
                    setErrors((prev) => ({ ...prev, nik: '' }));
                  }
                }}
                error={errors.nik}
                autoComplete="current-password"
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowNik((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#0C4A8A] hover:bg-blue-50 transition-colors"
                    aria-label={showNik ? 'Sembunyikan NIK' : 'Lihat NIK'}
                  >
                    {showNik ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Tutup</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Lihat</span>
                      </>
                    )}
                  </button>
                }
              />

              <AnimatePresence>
                {errorMessage && (
                  <AlertBanner variant="error" title="Gagal Masuk">
                    {errorMessage}
                  </AlertBanner>
                )}
              </AnimatePresence>

              <div className="pt-1">
                <Button
                  type="submit"
                  size="lg"
                  loading={loading}
                  icon={ArrowRight}
                  className="w-full"
                >
                  Masuk &amp; Lanjutkan
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
