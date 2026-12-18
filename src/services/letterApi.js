import { MOCK_STUDENTS } from '../data/mockStudents';
import { formatTanggalSuratHariIni } from '../utils/dateFormatter';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || '';

const MOCK_STORAGE_KEY = 'ukin_ppg_mock_submissions_v1';
const MOCK_COUNTER_KEY = 'ukin_ppg_mock_counter_v1';

const DEFAULT_CONFIG = {
  system_enabled: true,
  closed_message:
    'Layanan pengajuan surat izin mengajar UKIN saat ini sedang ditutup oleh admin.',
  max_generate_limit: 3,
  letter_number_prefix: 'B-404/F.1/PPG/KP.01.1/12/2026',
  panggilan_options: ['Bapak', 'Ibu'],
  program_title: 'Program Pendidikan Profesi Guru (PPG) Dalam Jabatan',
  batch_label: 'Batch 1 Tahun 2026',
  contact_helpdesk: 'fitk@apps.uinjkt.ac.id',
  signer_name: 'Nur Luthfi Rizqa Herianingtyas, M.Pd',
  signer_nip: '199404012020122019',
};

function readMockStore() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeMockStore(store) {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(store));
}

function nextMockLetterNumber() {
  const current = Number(localStorage.getItem(MOCK_COUNTER_KEY) || '0') + 1;
  localStorage.setItem(MOCK_COUNTER_KEY, String(current));
  return String(current).padStart(4, '0');
}

function delay(ms = 450) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isMockMode() {
  return USE_MOCK || !APPS_SCRIPT_URL;
}

/**
 * Mengambil konfigurasi publik dari worksheet Settings (atau default mock).
 */
export async function fetchAppConfig() {
  if (isMockMode()) {
    await delay(250);
    return {
      ok: true,
      data: DEFAULT_CONFIG,
    };
  }

  const url = `${APPS_SCRIPT_URL}?action=config&_t=${Date.now()}`;
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    throw new Error('Gagal memuat konfigurasi layanan dari server.');
  }
  return res.json();
}

/**
 * Mencari data mahasiswa berdasarkan Nomor Akun dan mengambil status kuota + isian sebelumnya (jika ada).
 */
export async function lookupStudentByAccount(nomorAkun) {
  const cleanAccount = String(nomorAkun || '').trim();
  if (!cleanAccount) {
    return { ok: false, message: 'Nomor Akun wajib diisi.' };
  }

  if (isMockMode()) {
    await delay(400);
    const student = MOCK_STUDENTS.find(
      (item) => item.nomor_akun === cleanAccount
    );

    if (!student) {
      return {
        ok: false,
        message:
          'Nomor Akun tidak ditemukan pada data mahasiswa PPG FITK UIN Jakarta Batch 1 2026.',
      };
    }

    const store = readMockStore();
    const existing = store[cleanAccount] || null;
    const used = existing ? existing.jumlah_generate : 0;
    const max = DEFAULT_CONFIG.max_generate_limit;

    return {
      ok: true,
      data: {
        student,
        quota: {
          used,
          max,
          remaining: Math.max(0, max - used),
          is_locked: used >= max,
        },
        submission: existing,
      },
    };
  }

  const url = `${APPS_SCRIPT_URL}?action=lookup&nomor_akun=${encodeURIComponent(
    cleanAccount
  )}&_t=${Date.now()}`;
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    throw new Error('Gagal menghubungi server lookup data mahasiswa.');
  }
  return res.json();
}

/**
 * Mengirimkan form surat untuk digenerate ke PDF, disimpan (overwrite) di Google Sheets/Drive, dan dikirim ke email.
 */
export async function submitLetterRequest(payload) {
  if (isMockMode()) {
    await delay(750);
    const store = readMockStore();
    const existing = store[payload.nomor_akun] || null;
    const currentUsed = existing ? existing.jumlah_generate : 0;
    const max = DEFAULT_CONFIG.max_generate_limit;

    if (currentUsed >= max) {
      return {
        ok: false,
        message: `Batas maksimal generate/edit surat (${max} kali) untuk Nomor Akun ini telah tercapai.`,
      };
    }

    const nomorSurat = existing?.nomor_surat || nextMockLetterNumber();
    const tanggalSurat = formatTanggalSuratHariIni();
    const nextUsed = currentUsed + 1;
    const nowIso = new Date().toISOString();

    // Mekanisme timpa (overwrite) pada key nomor_akun yang sama
    const updatedRecord = {
      ...payload,
      nomor_surat: nomorSurat,
      tanggal_surat: tanggalSurat,
      jumlah_generate: nextUsed,
      pdf_url: '#preview-pdf-lokal',
      email_status: 'SENT (Simulasi Preview Localhost)',
      created_at: existing?.created_at || nowIso,
      updated_at: nowIso,
    };

    store[payload.nomor_akun] = updatedRecord;
    writeMockStore(store);

    return {
      ok: true,
      message: `Surat berhasil digenerate dan disimulasikan terkirim ke ${payload.email}.`,
      data: {
        nomor_surat_full: `${DEFAULT_CONFIG.letter_number_prefix} ${nomorSurat}`,
        nomor_surat: nomorSurat,
        tanggal_surat: tanggalSurat,
        pdf_url: updatedRecord.pdf_url,
        email_status: updatedRecord.email_status,
        quota: {
          used: nextUsed,
          max,
          remaining: Math.max(0, max - nextUsed),
          is_locked: nextUsed >= max,
        },
        submission: updatedRecord,
      },
    };
  }

  // Menggunakan text/plain agar Google Apps Script tidak memicu CORS preflight OPTIONS
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'submit',
      payload,
    }),
  });

  if (!res.ok) {
    throw new Error('Gagal mengirim permohonan surat ke server.');
  }
  return res.json();
}
