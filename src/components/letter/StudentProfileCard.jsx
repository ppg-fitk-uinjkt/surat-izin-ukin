import React from 'react';
import {
  UserCheck,
  BookOpen,
  Hash,
  Users,
  RefreshCw,
  Lock,
  PencilLine,
  FilePlus2,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function StudentProfileCard({
  student,
  displayName,
  quota,
  onChangeAccount,
}) {
  const isLocked = quota.is_locked;
  const isEditMode = quota.used > 0 && !isLocked;

  const badgeTone = isLocked ? 'rose' : isEditMode ? 'amber' : 'emerald';
  const badgeIcon = isLocked ? Lock : isEditMode ? PencilLine : FilePlus2;
  const badgeLabel = isLocked
    ? `Kuota Habis (${quota.used}/${quota.max})`
    : isEditMode
      ? `Buat Perbaikan (${quota.used}/${quota.max})`
      : `Buat Surat Baru (${quota.used}/${quota.max})`;

  const progressPercent = Math.min(
    100,
    Math.round((quota.used / quota.max) * 100)
  );

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-white/40 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={badgeTone} icon={badgeIcon}>
              {badgeLabel}
            </Badge>
            <span className="text-xs text-slate-500">
              Sisa kesempatan:{' '}
              <strong className="text-slate-800">{quota.remaining}x</strong>
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {displayName || student.nama_lengkap}
          </h2>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={onChangeAccount}
          className="self-start shrink-0"
        >
          Ganti Nomor Akun
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <Hash className="w-4 h-4 text-[#0C4A8A] shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-slate-500">Nomor Akun / NIM</p>
            <p className="text-xs sm:text-sm font-mono font-semibold text-slate-800 truncate">
              {student.nomor_akun}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <BookOpen className="w-4 h-4 text-[#0C4A8A] shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-slate-500">Bidang Studi</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
              {student.bidang_studi}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <Users className="w-4 h-4 text-[#0C4A8A] shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-slate-500">Kelas PPG</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
              {student.kelas_ppg}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span className="inline-flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
            Kuota Pembuatan &amp; Edit Surat
          </span>
          <span className="font-semibold text-slate-700">
            {quota.used} dari {quota.max} terpakai
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-lg overflow-hidden">
          <div
            className={`h-full transition-all duration-300 rounded-lg ${
              isLocked
                ? 'bg-rose-500'
                : isEditMode
                  ? 'bg-amber-500'
                  : 'bg-[#1565C0]'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
