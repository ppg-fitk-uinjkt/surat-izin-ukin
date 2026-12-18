import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Loader2, ShieldAlert } from 'lucide-react';
import {
  fetchAppConfig,
  lookupStudentByAccount,
  submitLetterRequest,
  isMockMode,
} from './services/letterApi';
import { HeaderBar } from './components/letter/HeaderBar';
import { StepIndicator } from './components/letter/StepIndicator';
import { AccountLookupStep } from './components/letter/AccountLookupStep';
import { LetterFormStep } from './components/letter/LetterFormStep';
import { SuccessSummaryStep } from './components/letter/SuccessSummaryStep';
import { LetterPreviewModal } from './components/letter/LetterPreviewModal';
import { ConfirmSubmitModal } from './components/letter/ConfirmSubmitModal';
import { Card } from './components/ui/Card';

export default function App() {
  const mockMode = isMockMode();

  const [config, setConfig] = useState(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState('');

  const [step, setStep] = useState(1); // 1: Lookup, 2: Form/Edit, 3: Success
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [student, setStudent] = useState(null);
  const [quota, setQuota] = useState({ used: 0, max: 3, remaining: 3, is_locked: false });
  const [existingSubmission, setExistingSubmission] = useState(null);

  const [previewState, setPreviewState] = useState({ open: false, data: null, existing: null });
  const [confirmState, setConfirmState] = useState({ open: false, payload: null });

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

  const handleLookup = async (nomorAkun) => {
    setLookupLoading(true);
    setLookupError('');
    setSubmitError('');

    try {
      const res = await lookupStudentByAccount(nomorAkun);
      if (!res?.ok) {
        setLookupError(res?.message || 'Nomor Akun tidak ditemukan.');
        return;
      }

      setStudent(res.data.student);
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
    setExistingSubmission(null);
    setSubmitResult(null);
    setLookupError('');
    setSubmitError('');
  };

  const handleOpenPreview = (data, existing) => {
    setPreviewState({ open: true, data, existing });
  };

  const handleRequestSubmit = (payload) => {
    setSubmitError('');
    setConfirmState({ open: true, payload });
  };

  const handleConfirmSubmit = async () => {
    if (!confirmState.payload) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await submitLetterRequest(confirmState.payload);
      if (!res?.ok) {
        setSubmitError(res?.message || 'Gagal memproses permohonan surat.');
        setConfirmState({ open: false, payload: null });
        return;
      }

      setQuota(res.data.quota);
      setExistingSubmission(res.data.submission || confirmState.payload);
      setSubmitResult(res.data);
      setConfirmState({ open: false, payload: null });
      setStep(3);
    } catch (err) {
      setSubmitError(err.message || 'Terjadi gangguan jaringan saat mengirim.');
      setConfirmState({ open: false, payload: null });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditAgain = () => {
    setStep(2);
    setSubmitError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <HeaderBar config={config} mockMode={mockMode} />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {configLoading ? (
          <Card className="flex flex-col items-center justify-center py-14 text-slate-500 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-uin-700" />
            <p className="text-sm font-medium">Memuat konfigurasi layanan...</p>
          </Card>
        ) : configError ? (
          <Card className="text-center py-12 space-y-2">
            <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">
              Layanan Sedang Tidak Tersedia
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">{configError}</p>
          </Card>
        ) : config && !config.system_enabled ? (
          <Card className="text-center py-12 space-y-3">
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
                  mockMode={mockMode}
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
                  onOpenPreview={handleOpenPreview}
                  onRequestSubmit={handleRequestSubmit}
                  submitting={submitting}
                  submitError={submitError}
                />
              )}

              {step === 3 && student && submitResult && (
                <SuccessSummaryStep
                  key="step-3"
                  student={student}
                  result={submitResult}
                  onEditAgain={handleEditAgain}
                  onOpenPreview={() =>
                    handleOpenPreview(submitResult.submission, {
                      nomor_surat: submitResult.nomor_surat,
                      tanggal_surat: submitResult.tanggal_surat,
                    })
                  }
                  onResetHome={handleChangeAccount}
                />
              )}
            </AnimatePresence>
          </>
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-5 mt-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            &copy; 2026 Program PPG FITK UIN Syarif Hidayatullah Jakarta.
          </p>
          <p>
            Bantuan:{' '}
            <a
              href={`mailto:${config?.contact_helpdesk || 'fitk@apps.uinjkt.ac.id'}`}
              className="font-medium text-uin-700 hover:underline"
            >
              {config?.contact_helpdesk || 'fitk@apps.uinjkt.ac.id'}
            </a>
          </p>
        </div>
      </footer>

      <LetterPreviewModal
        isOpen={previewState.open}
        onClose={() => setPreviewState({ open: false, data: null, existing: null })}
        data={previewState.data}
        existing={previewState.existing}
        config={config}
      />

      <ConfirmSubmitModal
        isOpen={confirmState.open}
        onClose={() => !submitting && setConfirmState({ open: false, payload: null })}
        onConfirm={handleConfirmSubmit}
        payload={confirmState.payload}
        quota={quota}
        loading={submitting}
      />
    </div>
  );
}
