import React from 'react';
import { Check, Search, FileEdit, Send } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Cek Akun', Icon: Search },
  { id: 2, title: 'Isi & Pratinjau', Icon: FileEdit },
  { id: 3, title: 'Selesai', Icon: Send },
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
                  ? 'bg-white border-white shadow-lg text-[#0C4A8A]'
                  : isCompleted
                    ? 'bg-emerald-500/20 border-emerald-300/40 text-white backdrop-blur-sm'
                    : 'bg-white/10 border-white/15 text-blue-100/75 backdrop-blur-sm'
              }`}
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-semibold ${
                  isActive
                    ? 'bg-[#0C4A8A] text-white'
                    : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/15 text-blue-100'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider opacity-75">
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
