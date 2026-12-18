import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Loader2, ShieldAlert } from 'lucide-react';
import {
  fetchAppConfig,
  lookupStudentByAccount,
  previewLetterFromTemplate,
  submitLetterRequest,
} from './services/letterApi';
import { HeaderBar } from './components/letter/HeaderBar';
import { StepIndicator } from './components/letter/StepIndicator';
import { AccountLookupStep } from './components/letter/AccountLookupStep';
import { LetterFormStep } from './components/letter/LetterFormStep';
import { SuccessSummaryStep } from './components/letter/SuccessSummaryStep';
import { LetterPreviewModal } from './components/letter/LetterPreviewModal';
import { VerifyDocumentPage } from './components/letter/VerifyDocumentPage';
import { Card } from './components/ui/Card';

export default function App() {
  const urlParams = new URLSearchParams(window.location.search);
  const verifyAccount = urlParams.get('verify');
  const verifyNo = urlParams.get('no') || '';
  const [config, setConfig] = useState(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState('');

  const [step, setStep] = useState(1); // 1: Lookup, 2: Form/Edit, 3: Success
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [student, setStudent] = useState(null);
  const [authNik, setAuthNik] = useState('');
  const [quota, setQuota] = useState({
    used: 0,
    max: 3,
    remaining: 3,
    is_locked: false,
  });
  const [existingSubmission, setExistingSubmission] = useState(null);

  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewModal, setPreviewModal] = useState({
    open: false,
    data: null,
    payload: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitResult, setSubmitResult] = useState(null);

  useEffect(() => {
    let active = true;
    fetchAppConfig()
      .then((res) => {
        if (!active) return;
        if (res?.ok) {
          setConfig(res.data);
        } else {
          setConfigError(res?.message || 'Konfigurasi sistem gagal dimuat.');
        }
      })
      .catch((err) => {
        if (!active) return;
        setConfigError(err.message || 'Tidak dapat terhubung ke server.');
      })
      .finally(() => {
        if (active) setConfigLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLookup = async (nomorAkun, nik) => {
    setLookupLoading(true);
    setLookupError('');
    setSubmitError('');

    try {
      const res = await lookupStudentByAccount(nomorAkun, nik);
      if (!res?.ok) {
        setLookupError(res?.message || 'Nomor Akun atau NIK tidak sesuai.');
        return;
      }

      setStudent(res.data.student);
      setAuthNik(nik);
      setQuota(res.data.quota);
      setExistingSubmission(res.data.submission || null);
      setStep(2);
    } catch (err) {
      setLookupError(err.message || 'Terjadi kesalahan saat membaca database.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleChangeAccount = () => {
    setStep(1);
    setStudent(null);
    setAuthNik('');
    setExistingSubmission(null);
    setSubmitResult(null);
    setLookupError('');
    setSubmitError('');
    setPreviewModal({ open: false, data: null, payload: null });
  };

  const handleRequestPreview = async (payload) => {
    setPreviewLoading(true);
    setSubmitError('');
    const authedPayload = { ...payload, nik: authNik };

    try {
      const res = await previewLetterFromTemplate(authedPayload);
      if (!res?.ok) {
        setSubmitError(
          res?.message || 'Gagal menyiapkan pratinjau dari template surat.'
        );
        return;
      }

      setPreviewModal({
        open: true,
        data: res.data,
        payload: {
          ...authedPayload,
          temp_preview_file_id: res.data.temp_file_id || '',
        },
      });
    } catch (err) {
      setSubmitError(err.message || 'Gagal memuat pratinjau template surat.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConfirmGenerate = async () => {
    if (!previewModal.payload) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await submitLetterRequest(previewModal.payload);
      if (!res?.ok) {
        setSubmitError(res?.message || 'Gagal memproses permohonan surat.');
        setPreviewModal({ open: false, data: null, payload: null });
        return;
      }

      setQuota(res.data.quota);
      setExistingSubmission(res.data.submission || previewModal.payload);
      setSubmitResult(res.data);
      setPreviewModal({ open: false, data: null, payload: null });
      setStep(3);
    } catch (err) {
      setSubmitError(err.message || 'Terjadi gangguan jaringan saat mengirim.');
      setPreviewModal({ open: false, data: null, payload: null });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditAgain = () => {
    setStep(2);
    setSubmitError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1666C5] via-[#0F53A6] to-[#083878] relative overflow-x-hidden">
      {/* Dekorasi latar belakang bernuansa biru modern */}
      <div className="pointer-events-none fixed -top-24 -left-24 w-96 h-96 rounded-full bg-sky-400/15 blur-2xl" />
      <div className="pointer-events-none fixed -bottom-28 -right-24 w-[28rem] h-[28rem] rounded-full bg-blue-950/35 blur-2xl" />

      <HeaderBar config={config} />

      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {verifyAccount ? (
          <VerifyDocumentPage verifyAccount={verifyAccount} verifyNo={verifyNo} />
        ) : configLoading ? (
          <Card className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3 shadow-xl">
            <Loader2 className="w-7 h-7 animate-spin text-[#0C4A8A]" />
            <p className="text-sm font-medium">Memuat konfigurasi layanan...</p>
          </Card>
        ) : configError ? (
          <Card className="text-center py-12 space-y-2 shadow-xl">
            <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">
              Layanan Sedang Tidak Tersedia
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {configError}
            </p>
          </Card>
        ) : config && !config.system_enabled ? (
          <Card className="text-center py-12 space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Layanan Ditutup Sementara
            </h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              {config.closed_message ||
                'Pengajuan surat izin mengajar UKIN saat ini sedang ditutup sesuai pengaturan admin.'}
            </p>
          </Card>
        ) : (
          <>
            <StepIndicator currentStep={step} />

            <AnimatePresence mode="wait">
              {step === 1 && (
                <AccountLookupStep
                  key="step-1"
                  onLookup={handleLookup}
                  loading={lookupLoading}
                  errorMessage={lookupError}
                  maxLimit={config?.max_generate_limit || 3}
                />
              )}

              {step === 2 && student && (
                <LetterFormStep
                  key="step-2"
                  config={config}
                  student={student}
                  quota={quota}
                  existingSubmission={existingSubmission}
                  onChangeAccount={handleChangeAccount}
                  onRequestPreview={handleRequestPreview}
                  previewLoading={previewLoading}
                  submitError={submitError}
                />
              )}

              {step === 3 && student && submitResult && (
                <SuccessSummaryStep
                  key="step-3"
                  student={student}
                  result={submitResult}
                  onEditAgain={handleEditAgain}
                  onResetHome={handleChangeAccount}
                />
              )}
            </AnimatePresence>
          </>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/15 bg-[#072E62]/55 backdrop-blur-sm py-4 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-center text-xs text-blue-100/85 text-center">
          <p>
            &copy; 2026 Program PPG FITK UIN Syarif Hidayatullah Jakarta.
          </p>
        </div>
      </footer>

      <LetterPreviewModal
        isOpen={previewModal.open}
        onClose={() =>
          !submitting &&
          setPreviewModal({ open: false, data: null, payload: null })
        }
        onConfirmGenerate={handleConfirmGenerate}
        previewData={previewModal.data}
        payload={previewModal.payload}
        quota={quota}
        submitting={submitting}
      />
    </div>
  );
}
