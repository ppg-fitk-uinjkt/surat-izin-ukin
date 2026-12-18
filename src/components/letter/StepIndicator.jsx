import React from 'react';
import { Check, Search, FileEdit, Send } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Cek Nomor Akun', Icon: Search },
  { id: 2, title: 'Lengkapi / Edit Surat', Icon: FileEdit },
  { id: 3, title: 'Terkirim ke Email', Icon: Send },
];

export function StepIndicator({ currentStep }) {
  return (
    <nav aria-label="Tahapan pengajuan surat" className="mb-6">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const Icon = isCompleted ? Check : step.Icon;

          return (
            <li
              key={step.id}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border transition-all ${
                isActive
                  ? 'bg-white border-uin-600 shadow-sm text-uin-800'
                  : isCompleted
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                    : 'bg-slate-100/70 border-slate-200/80 text-slate-400'
              }`}
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-semibold ${
                  isActive
                    ? 'bg-uin-700 text-white'
                    : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider opacity-70">
                  Langkah {step.id}
                </p>
                <p className="text-xs sm:text-sm font-semibold truncate">
                  {step.title}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
