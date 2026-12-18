const APPS_SCRIPT_URL = (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim();

function ensureEndpoint() {
  if (!APPS_SCRIPT_URL) {
    throw new Error(
      'VITE_APPS_SCRIPT_URL belum diatur pada file .env.local.'
    );
  }
  return APPS_SCRIPT_URL;
}

/**
 * Mengambil konfigurasi publik dari worksheet Settings.
 */
export async function fetchAppConfig() {
  const endpoint = ensureEndpoint();
  const url = `${endpoint}?action=config&_t=${Date.now()}`;
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    throw new Error('Gagal memuat konfigurasi layanan dari Google Apps Script.');
  }
  return res.json();
}

/**
 * Memverifikasi login mahasiswa berdasarkan Nomor Akun dan NIK (password) melalui POST
 * agar NIK tidak terekspos di URL query string.
 */
export async function lookupStudentByAccount(nomorAkun, nik) {
  const cleanAccount = String(nomorAkun || '').trim();
  const cleanNik = String(nik || '').trim();
  if (!cleanAccount || !cleanNik) {
    return { ok: false, message: 'Nomor Akun dan NIK wajib diisi.' };
  }

  const endpoint = ensureEndpoint();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'lookup',
      payload: {
        nomor_akun: cleanAccount,
        nik: cleanNik,
      },
    }),
  });
  if (!res.ok) {
    throw new Error('Gagal menghubungi server untuk verifikasi akun.');
  }
  return res.json();
}

/**
 * Memverifikasi keaslian dokumen surat dari hasil scan QR Code (?verify=nomor_akun&no=nomor_surat).
 */
export async function verifyDocumentByAccount(nomorAkun, nomorSurat = '') {
  const cleanAccount = String(nomorAkun || '').trim();
  if (!cleanAccount) {
    return { ok: false, message: 'Parameter verifikasi tidak ditemukan.' };
  }

  const endpoint = ensureEndpoint();
  const params = new URLSearchParams({
    action: 'verify',
    nomor_akun: cleanAccount,
    _t: String(Date.now()),
  });
  if (nomorSurat) {
    params.set('no', String(nomorSurat).trim());
  }

  const url = `${endpoint}?${params.toString()}`;
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    throw new Error('Gagal menghubungi server verifikasi dokumen.');
  }
  return res.json();
}

/**
 * Membuat pratinjau surat langsung dari Template Google Docs yang tersedia (tidak memotong kuota).
 */
export async function previewLetterFromTemplate(payload) {
  const endpoint = ensureEndpoint();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'preview',
      payload,
    }),
  });

  if (!res.ok) {
    throw new Error('Gagal memuat pratinjau surat dari template.');
  }
  return res.json();
}

/**
 * Mengirimkan form surat untuk digenerate ke PDF final, disimpan (overwrite) di Google Sheets/Drive, dan dikirim ke email.
 */
export async function submitLetterRequest(payload) {
  const endpoint = ensureEndpoint();
  const res = await fetch(endpoint, {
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
