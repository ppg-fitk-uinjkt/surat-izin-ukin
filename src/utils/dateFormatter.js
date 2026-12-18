const HARI_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/**
 * Mengubah string tanggal ISO (YYYY-MM-DD) menjadi format surat: "Senin, 21 Desember 2026".
 */
export function formatHariTanggalIndo(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const [year, month, day] = parts;
  const dateObj = new Date(year, month - 1, day);
  if (Number.isNaN(dateObj.getTime())) return '';

  const hari = HARI_ID[dateObj.getDay()];
  const bulan = BULAN_ID[dateObj.getMonth()];
  return `${hari}, ${day} ${bulan} ${year}`;
}

/**
 * Mengembalikan tanggal hari ini dalam format surat: "18 Desember 2026".
 */
export function formatTanggalSuratHariIni(date = new Date()) {
  const day = date.getDate();
  const bulan = BULAN_ID[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${bulan} ${year}`;
}

/**
 * Validasi format email sederhana namun akurat.
 */
export function isValidEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Memastikan pukul selesai lebih besar dari pukul mulai (format HH:mm).
 */
export function isTimeRangeValid(startTime, endTime) {
  if (!startTime || !endTime) return false;
  return endTime > startTime;
}
