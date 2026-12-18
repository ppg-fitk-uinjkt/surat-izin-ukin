# Product Requirements Document (PRD)
## Sistem Web Form Generator Surat Permohonan Izin Mengajar & Perekaman Video Pembelajaran UKIN PPG 2026

**Institusi:** Fakultas Ilmu Tarbiyah dan Keguruan (FITK) — UIN Syarif Hidayatullah Jakarta  
**Program:** Pendidikan Profesi Guru (PPG) Dalam Jabatan Batch 1 Tahun 2026  
**Versi Dokumen:** 1.0  
**Tanggal:** 18 Desember 2026  

---

## 1. Ringkasan Eksekutif

Aplikasi ini adalah sistem **web form generator surat resmi** untuk mahasiswa PPG Dalam Jabatan FITK UIN Syarif Hidayatullah Jakarta dalam rangka pengajuan **Permohonan Izin Mengajar dan Perekaman Video Pembelajaran Uji Kinerja (UKIN)**.

Sistem dirancang untuk menggantikan pengisian template Word secara manual dengan alur otomatis:
1. Mahasiswa cukup memasukkan **Nomor Akun** (`Nomor Pendaftaran/NIM`).
2. Sistem membaca data resmi mahasiswa dari **Google Sheets** dan langsung menampilkan isian yang sesuai pada form.
3. Mahasiswa melengkapi data sekolah/madrasah tujuan, jadwal pelaksanaan UKIN, dan alamat email.
4. Backend **Google Apps Script** mengisi seluruh placeholder `{{...}}` pada template surat, menyisipkan **QR Code** verifikasi, menghasilkan **PDF resmi berkop FITK + TTE/stempel Kaprodi PPG**, menyimpannya di **Google Drive**, mencatatnya di **Google Sheets**, dan **mengirimkan surat PDF langsung ke email mahasiswa**.
5. Mahasiswa hanya diperbolehkan melakukan generate/pembuatan surat maksimal **3 kali** (1 kali buat + 2 kali edit), dengan mekanisme **edit/timpa (overwrite)** pada baris database yang sama—bukan menambah baris baru.
6. Seluruh pengaturan operasional dikelola langsung melalui **worksheet `Settings` di Google Sheets** tanpa perlu membangun halaman admin terpisah.

---

## 2. Analisis Data Sumber (Excel & Template Surat Word)

### 2.1. Data Mahasiswa (File Excel — `Sheet1`)
Berdasarkan file Excel pada folder kerja, terdapat **2.021 data mahasiswa** (baris 2 s.d. 2022) dengan struktur kolom berikut:

| Kolom | Header | Tipe Data | Contoh Nilai | Keterangan |
|---|---|---|---|---|
| A | `No.` | Integer | `1` – `2021` | Nomor urut data |
| B | `Nomor Akun` | String (12–14 digit) | `20286261180003`, `91000081103635`, `327698001745` | Kunci unik pencarian (Primary Key lookup) |
| C | `Nama Lengkap` | String | `ABDUL KHAKIM. M` | Nama resmi mahasiswa |
| D | `Bidang Studi` | String | `Akidah Akhlak`, `Guru Kelas MI`, `Bahasa Arab`, `Fiqih`, `Guru Kelas RA`, `Pendidikan Agama Islam`, `Qur'an Hadits`, `Sejarah Kebudayaan Islam` | Bidang studi PPG mahasiswa |
| E | `Kelas` | String | `Akidah Akhlak 2`, `Bahasa Arab dan GKMI`, `Fiqih 1`, `GKRA 3`, `PAI 1`, `Quran Hadits 4`, `SKI 1` | Rombel / Kelas PPG di LPTK |

> **Catatan Data:** Beberapa data memiliki format angka panjang sehingga wajib diperlakukan sebagai **String/Plain Text (`@`)** di Google Sheets dan JavaScript agar tidak kehilangan presisi atau berubah menjadi notasi ilmiah.

### 2.2. Analisis Template Surat & Pemetaan Placeholder `{{...}}`
Berdasarkan template surat resmi FITK UIN Jakarta (`Nomor: B-404/F.1/PPG/KP.01.1/12/2026 {{Nomor Surat}}`):

| No | Placeholder di Template | Sumber Data | Mode Input di Form | Aturan & Format |
|---|---|---|---|---|
| 1 | `{{Nomor Surat}}` | Sistem / Backend | Otomatis (Read-only) | Nomor urut/kode surat yang digabung setelah prefix `B-404/F.1/PPG/KP.01.1/12/2026` (format dari worksheet `Settings`). |
| 2 | `{{Tanggal Surat}}` | Sistem / Backend | Otomatis (Read-only) | Tanggal generate/update surat dalam format Indonesia, misal: `18 Desember 2026`. |
| 3 | `{{Panggilan}}` | Input User | Dropdown (`Select`) | Opsi panggilan Kepala Sekolah (`Bapak` / `Ibu`), daftar opsi dapat diatur di `Settings`. |
| 4 | `{{Nama Kepala Sekolah}}` | Input User | Text Input | Nama Kepala Sekolah/Madrasah tujuan surat (contoh: `Drs. H. Ahmad Fauzi, M.Pd`). |
| 5 | `{{Nama Sekolah}}` | Input User | Text Input | Nama lengkap sekolah/madrasah tempat praktik UKIN (contoh: `MA Negeri 1 Tangerang Selatan`). |
| 6 | `{{Nama Lengkap}}` | Google Sheets (`Col C`) | Auto-fill & Terkunci | Diambil otomatis saat lookup `Nomor Akun`. Tidak dapat diubah user. |
| 7 | `{{Nomor Akun}}` | Input Awal User + Sheets (`Col B`) | Lookup Step & Terkunci | Dimasukkan di langkah awal; setelah ditemukan, terkunci pada form surat. |
| 8 | `{{Bidang Studi}}` | Google Sheets (`Col D`) | Auto-fill & Terkunci | Diambil otomatis dari database berdasarkan `Nomor Akun`. |
| 9 | `{{Kelas}}` | Input User | Text Input | Kelas di sekolah/madrasah tempat praktik mengajar UKIN (contoh: `Kelas VIII A`, `Kelas 5`, `Kelompok B`). *Catatan: `Kelas PPG` dari Col E tetap ditampilkan di kartu profil mahasiswa sebagai info rombel.* |
| 10 | `{{Mata Pelajaran}}` | Input User (Prefilled) | Text Input | Terisi awal dengan nilai `Bidang Studi` mahasiswa, namun dapat disesuaikan jika nama mata pelajaran spesifik di sekolah berbeda. |
| 11 | `{{Hari, Tanggal Pelaksanaan}}` | Input User | Date Picker | User memilih tanggal; sistem memformat ke `Hari, DD Bulan YYYY` (contoh: `Senin, 21 Desember 2026`). |
| 12 | `{{Pukul Mulai}}` | Input User | Time Picker (`HH:mm`) | Waktu mulai praktik mengajar dalam WIB (contoh: `08:00`). |
| 13 | `{{Pukul Selesai}}` | Input User | Time Picker (`HH:mm`) | Waktu selesai praktik mengajar dalam WIB (contoh: `09:30`), harus lebih besar dari `Pukul Mulai`. |
| 14 | `{{QR Code}}` | Sistem / Backend | Otomatis (Gambar) | QR Code verifikasi keaslian surat yang mengarah ke URL arsip PDF Google Drive / metadata surat. |
| 15 | *(Non-template)* `Email Penerima` | Input User | Email Input | Alamat email aktif tujuan pengiriman file PDF surat otomatis. |

### 2.3. Elemen Statis Surat (Tetap pada Template)
- **Kop Surat:** Kementerian Agama — UIN Syarif Hidayatullah Jakarta — Fakultas Ilmu Tarbiyah dan Keguruan, lengkap dengan logo UIN, alamat, telepon, fax, website, email resmi.
- **Perihal:** `Permohonan Izin Mengajar dan Perekaman Video Pembelajaran untuk Uji Kinerja (UKIN) PPG`
- **Lampiran:** `-`
- **Jenis Program:** `PPG Dalam Jabatan`
- **Penandatangan:** `an. Dekan / Kaprodi PPG` — **Nur Luthfi Rizqa Herianingtyas, M.Pd** (`NIP. 199404012020122019`) beserta tanda tangan dan stempel resmi FITK UIN Jakarta.

---

## 3. Arsitektur Teknis & Tech Stack

| Layer | Teknologi | Keterangan |
|---|---|---|
| **Frontend** | **React.js (`.jsx`)** + Vite | Tanpa TypeScript (`.tsx` tidak digunakan). Menggunakan **reusable components**. |
| **Styling** | **Tailwind CSS v3** | Desain clean, profesional, modern, responsive, **maksimal `rounded-2xl`** (dilarang menggunakan `rounded-3xl`). |
| **Animasi** | **`framer-motion`** | Transisi antar langkah (Lookup → Form → Sukses), feedback kartu, dan animasi modal/preview yang halus. |
| **Ikon** | **`lucide-react`** | Ikon konsisten dan ringan untuk seluruh UI. |
| **Backend API** | **Google Apps Script** | Web App endpoint (`doGet`, `doPost`) untuk lookup, validasi kuota, generate surat, upload PDF, dan kirim email. |
| **Database** | **Google Sheets** | 3 sheet: `Master_Mahasiswa`, `Permohonan_Surat`, `Settings`. |
| **File Storage** | **Google Drive** | Menyimpan Template Google Docs dan hasil export PDF surat. |
| **Email Service** | **Apps Script `MailApp` / `GmailApp`** | Pengiriman otomatis email berisi ringkasan + lampiran PDF surat resmi. |
| **Source Control** | **GitHub** | Repository kode frontend & script Apps Script. |
| **Deployment** | **Cloudflare Workers Static Assets** | Hosting SPA hasil build Vite (`dist/`) menggunakan konfigurasi `wrangler.jsonc`. |

---

## 4. Desain Database Google Sheets (Worksheet-Driven Configuration)

Tidak ada halaman admin di aplikasi web. Seluruh pengaturan operasional dilakukan langsung melalui spreadsheet oleh admin/pengelola prodi.

### 4.1. Sheet `Master_Mahasiswa` (Read-Only dari Web)
Berisi data import dari file Excel (`2.021` baris):
- `no`
- `nomor_akun` *(Format Plain Text `@`)*
- `nama_lengkap`
- `bidang_studi`
- `kelas_ppg`

### 4.2. Sheet `Permohonan_Surat` (1 Baris per `nomor_akun` — Overwrite/Timpa)
Setiap mahasiswa **hanya memiliki maksimal 1 baris data**. Pembuatan ulang (edit) **menimpa baris yang sama**, bukan menambah baris baru.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `nomor_akun` | String | Kunci unik mahasiswa (1 baris per akun) |
| `nama_lengkap` | String | Snapshot nama dari master |
| `bidang_studi` | String | Snapshot bidang studi dari master |
| `kelas_ppg` | String | Snapshot kelas PPG dari master |
| `email` | String | Email penerima surat |
| `nomor_surat` | String | Nomor surat yang digenerate (dipertahankan saat edit, atau sesuai aturan setting) |
| `tanggal_surat` | String | Tanggal generate/edit terakhir |
| `panggilan` | String | `Bapak` / `Ibu` |
| `nama_kepala_sekolah` | String | Nama Kepala Sekolah |
| `nama_sekolah` | String | Nama Sekolah/Madrasah |
| `kelas_mengajar` | String | Isian `{{Kelas}}` pada surat |
| `mata_pelajaran` | String | Isian `{{Mata Pelajaran}}` pada surat |
| `tanggal_pelaksanaan_iso` | String | Format `YYYY-MM-DD` untuk prefill input date saat mode edit |
| `hari_tanggal_pelaksanaan` | String | Format teks surat, misal `Senin, 21 Desember 2026` |
| `pukul_mulai` | String | Format `HH:mm` |
| `pukul_selesai` | String | Format `HH:mm` |
| `jumlah_generate` | Integer | Counter penggunaan (`1`, `2`, `3`) |
| `drive_file_id` | String | ID file PDF terbaru di Google Drive |
| `pdf_url` | String | URL akses/unduh PDF di Google Drive |
| `status_email` | String | `SENT` / `FAILED` + timestamp |
| `created_at` | ISO Datetime | Waktu pertama kali generate |
| `updated_at` | ISO Datetime | Waktu edit/timpa terakhir |

### 4.3. Sheet `Settings` (Kontrol Penuh Tanpa Laman Admin)
Struktur 3 kolom: `key` | `value` | `description`

| `key` | Contoh `value` | Fungsi |
|---|---|---|
| `system_enabled` | `TRUE` | `TRUE` untuk membuka form, `FALSE` untuk menutup layanan sementara |
| `closed_message` | `Layanan pengajuan surat izin UKIN saat ini sedang ditutup.` | Pesan yang tampil di web jika `system_enabled = FALSE` |
| `max_generate_limit` | `3` | Batas maksimal generate/edit per `Nomor Akun` (default: `3`) |
| `letter_number_prefix` | `B-404/F.1/PPG/KP.01.1/12/2026` | Prefix tetap sebelum `{{Nomor Surat}}` |
| `letter_number_counter` | `1` | Nomor urut berjalan untuk surat baru (otomatis bertambah untuk akun baru) |
| `letter_number_pad` | `4` | Jumlah digit padding nomor surat (misal `0001`) |
| `letter_number_suffix` | `` | Akhiran opsional setelah nomor urut |
| `reuse_letter_number_on_edit` | `TRUE` | Jika `TRUE`, saat user edit suratnya, nomor surat lama tetap dipakai |
| `template_doc_id` | `<GOOGLE_DOCS_ID>` | ID Google Docs template surat resmi |
| `output_folder_id` | `<GOOGLE_DRIVE_FOLDER_ID>` | ID Folder Drive tempat menyimpan PDF hasil generate |
| `overwrite_drive_file` | `TRUE` | Jika `TRUE`, file PDF lama di Drive dipindahkan ke Trash saat edit agar Drive bersih |
| `panggilan_options` | `Bapak,Ibu` | Daftar pilihan dropdown `{{Panggilan}}` dipisah koma |
| `email_subject_template` | `[FITK UIN Jakarta] Surat Permohonan Izin Mengajar UKIN PPG - {{Nama Lengkap}}` | Template subjek email |
| `email_cc` | `` | Opsional alamat email CC (kosongkan jika tidak perlu) |
| `program_title` | `Program Pendidikan Profesi Guru (PPG) Dalam Jabatan` | Judul program untuk header/info web |
| `batch_label` | `Batch 1 Tahun 2026` | Label batch untuk banner informasi web |
| `contact_helpdesk` | `fitk@apps.uinjkt.ac.id` | Kontak bantuan yang tampil di footer web |

---

## 5. Alur Pengguna (User Flow) & Aturan Bisnis

### 5.1. Alur Utama
1. **Inisialisasi Halaman (`GET ?action=config`)**
   - Frontend mengambil konfigurasi publik dari `Settings` (`system_enabled`, `closed_message`, `max_generate_limit`, `panggilan_options`, `batch_label`, `contact_helpdesk`).
   - Jika `system_enabled = FALSE`, web menampilkan halaman informasi penutupan layanan sesuai `closed_message`.
2. **Langkah 1 — Verifikasi Nomor Akun (`GET ?action=lookup&nomor_akun=...`)**
   - User hanya memasukkan **Nomor Akun**.
   - Backend mencari pada `Master_Mahasiswa`:
     - **Tidak ditemukan:** Tampilkan alert error informatif (*"Nomor Akun tidak terdaftar pada data PPG FITK UIN Jakarta Batch 1 2026"*).
     - **Ditemukan:** Backend juga mengecek `Permohonan_Surat` untuk `nomor_akun` tersebut.
3. **Langkah 2 — Pengisian / Edit Form Surat**
   - UI menampilkan **Kartu Identitas Mahasiswa** (Nama Lengkap, Nomor Akun, Bidang Studi, Kelas PPG) yang terkunci (`read-only`).
   - UI menampilkan **Indikator Kuota Generate**:
     - `0/3` (Belum pernah buat — Mode **Buat Surat Baru**)
     - `1/3` atau `2/3` (Sudah pernah buat — Mode **Edit Surat & Timpa Database**, seluruh input otomatis terisi dengan data terakhir yang tersimpan)
     - `3/3` (**Kuota Habis** — Form terkunci, user tidak dapat submit lagi, namun dapat melihat detail surat terakhir & tombol unduh PDF terakhir dari Google Drive).
   - User melengkapi/mengubah field:
     - `Email Penerima`
     - `Panggilan Kepala Sekolah` (`{{Panggilan}}`)
     - `Nama Kepala Sekolah` (`{{Nama Kepala Sekolah}}`)
     - `Nama Sekolah/Madrasah` (`{{Nama Sekolah}}`)
     - `Kelas Mengajar` (`{{Kelas}}`)
     - `Mata Pelajaran` (`{{Mata Pelajaran}}`)
     - `Tanggal Pelaksanaan` (`{{Hari, Tanggal Pelaksanaan}}`)
     - `Pukul Mulai` (`{{Pukul Mulai}}`) & `Pukul Selesai` (`{{Pukul Selesai}}`)
   - Tersedia panel/drawer **Pratinjau Surat (Live Preview)** agar mahasiswa dapat memeriksa susunan teks dan ejaan sebelum generate.
4. **Langkah 3 — Generate, Overwrite Database & Kirim Email (`POST`)**
   - Menggunakan `LockService.getScriptLock()` di Apps Script untuk mencegah konflik nomor surat dan race condition kuota.
   - Validasi ulang kuota (`jumlah_generate < max_generate_limit`).
   - Jika belum pernah ada baris di `Permohonan_Surat`, buat 1 baris baru dengan `jumlah_generate = 1` dan ambil `letter_number_counter` terbaru.
   - Jika sudah ada baris di `Permohonan_Surat` (Mode Edit), **timpa seluruh kolom data pada baris tersebut**, naikkan `jumlah_generate` (`+1`), dan hapus/trash file PDF lama jika `overwrite_drive_file = TRUE`.
   - Salin Template Google Docs → ganti semua tag `{{...}}` → sisipkan gambar `{{QR Code}}` (via endpoint/layanan QR image yang aman, misalnya `quickchart.io/qr` atau Google Chart/generator internal ke blob PNG) → konversi ke PDF → simpan ke Folder Google Drive (`Anyone with link can view` atau sesuai kebijakan akses).
   - Kirim email ke `email` user dengan attachment file PDF surat resmi dan ringkasan detail surat di badan email HTML.
5. **Langkah 4 — Konfirmasi Sukses**
   - Tampilkan nomor surat, status pengiriman email, sisa kuota edit (`misal: Sisa 2 dari 3 kesempatan`), dan tombol langsung untuk melihat/mengunduh PDF hasil generate.

### 5.2. Aturan Bisnis Penting
- **Strict 3x Limit & Overwrite:** User maksimal melakukan aksi generate/kirim **3 kali** per `Nomor Akun`. Aksi ke-2 dan ke-3 adalah **fitur edit** yang menimpa baris data sebelumnya di sheet `Permohonan_Surat` sehingga jumlah baris di database tetap **1 baris per mahasiswa**.
- **Anti-Spam / Validasi Input:** Validasi format email, jam selesai > jam mulai, tanggal valid, dan konfirmasi sebelum submit agar kuota tidak terbuang karena typo.
- **Keamanan & Privasi:** Tidak menampilkan daftar seluruh mahasiswa di frontend. Lookup dilakukan per `Nomor Akun` melalui API Apps Script.

---

## 6. Spesifikasi UI/UX & Komponen Frontend

### 6.1. Prinsip Desain
- **Clean, Profesional, Modern, Responsive** (optimal di mobile & desktop).
- **Maksimal border-radius `rounded-2xl`**: Semua container, card, panel preview, dan modal menggunakan maksimal `rounded-2xl` (komponen input/tombol menggunakan `rounded-xl` atau `rounded-lg`). Tidak menggunakan `rounded-3xl`.
- **Palet Warna Institusional:**
  - Primer: Biru Akademik / Indigo-Blue (`#0B4F8A` / `sky-700` – `blue-800`) selaras dengan kop surat & stempel FITK UIN Jakarta.
  - Sekunder/Aksen: Teal/Emerald untuk status validasi & kuota tersedia; Amber untuk peringatan sisa kuota edit; Rose untuk kuota habis/error.
  - Background: Slate terang (`bg-slate-50`) dengan card putih (`bg-white`) dan border halus (`border-slate-200`).

### 6.2. Daftar Reusable Components (`src/components/ui/` & `src/components/letter/`)
- `ui/Card.jsx` — Container dengan variasi padding & maksimal `rounded-2xl`.
- `ui/Button.jsx` — Tombol reusable (`primary`, `secondary`, `outline`, `ghost`), mendukung state `loading` & ikon Lucide.
- `ui/InputField.jsx` — Input teks/email/date/time dengan label, ikon kiri, helper text, error message, dan state `readOnly/disabled`.
- `ui/SelectField.jsx` — Dropdown reusable yang konsisten dengan `InputField`.
- `ui/Badge.jsx` — Badge status kuota & mode (`Buat Baru`, `Mode Edit`, `Kuota Habis`).
- `ui/AlertBanner.jsx` — Banner info/warning/error dengan animasi `framer-motion`.
- `letter/HeaderBar.jsx` — Header resmi FITK UIN Jakarta + informasi batch.
- `letter/StepIndicator.jsx` — Indikator 3 tahap: `1. Cek Akun` → `2. Isi/Edit Surat` → `3. Selesai & Email`.
- `letter/AccountLookupStep.jsx` — Form input `Nomor Akun` + tombol cek data.
- `letter/StudentProfileCard.jsx` — Menampilkan data master terkunci (`Nama Lengkap`, `Nomor Akun`, `Bidang Studi`, `Kelas PPG`) dan progress kuota `X / 3`.
- `letter/LetterFormStep.jsx` — Form seluruh field `{{...}}` yang perlu diisi user + tombol preview & submit.
- `letter/LetterPreviewModal.jsx` — Pratinjau interaktif surat resmi menyerupai layout Word FITK UIN Jakarta secara real-time sebelum dikirim.
- `letter/SuccessSummaryStep.jsx` — Tampilan hasil sukses kirim email, nomor surat, link PDF Drive, serta opsi kembali edit jika kuota masih tersisa.

---

## 7. Spesifikasi Kontrak API (Google Apps Script)

> **Catatan Teknis CORS:** Google Apps Script Web App tidak mendukung preflight `OPTIONS` untuk `application/json`. Oleh karena itu, request `POST` dari React dikirim menggunakan `Content-Type: text/plain;charset=utf-8` berisi JSON string, lalu di-parse oleh Apps Script via `JSON.parse(e.postData.contents)`.

### 7.1. `GET ?action=config`
Response `200 OK`:
```json
{
  "ok": true,
  "data": {
    "system_enabled": true,
    "closed_message": "",
    "max_generate_limit": 3,
    "letter_number_prefix": "B-404/F.1/PPG/KP.01.1/12/2026",
    "panggilan_options": ["Bapak", "Ibu"],
    "program_title": "Program Pendidikan Profesi Guru (PPG) Dalam Jabatan",
    "batch_label": "Batch 1 Tahun 2026",
    "contact_helpdesk": "fitk@apps.uinjkt.ac.id"
  }
}
```

### 7.2. `GET ?action=lookup&nomor_akun=20286261180003`
Response `200 OK` (ditemukan):
```json
{
  "ok": true,
  "data": {
    "student": {
      "nomor_akun": "20286261180003",
      "nama_lengkap": "ABDUL KHAKIM. M",
      "bidang_studi": "Akidah Akhlak",
      "kelas_ppg": "Akidah Akhlak 2"
    },
    "quota": {
      "used": 1,
      "max": 3,
      "remaining": 2,
      "is_locked": false
    },
    "submission": {
      "email": "abdul.khakim@example.com",
      "nomor_surat": "0001",
      "tanggal_surat": "18 Desember 2026",
      "panggilan": "Bapak",
      "nama_kepala_sekolah": "H. Ahmad Fauzi, M.Pd",
      "nama_sekolah": "MA Negeri 1 Tangerang Selatan",
      "kelas_mengajar": "Kelas X IPA 1",
      "mata_pelajaran": "Akidah Akhlak",
      "tanggal_pelaksanaan_iso": "2026-12-21",
      "hari_tanggal_pelaksanaan": "Senin, 21 Desember 2026",
      "pukul_mulai": "08:00",
      "pukul_selesai": "09:30",
      "pdf_url": "https://drive.google.com/file/d/.../view",
      "updated_at": "2026-12-18T14:30:00.000Z"
    }
  }
}
```

### 7.3. `POST` (Generate / Edit & Timpa Surat)
Request Body (`text/plain` JSON):
```json
{
  "action": "submit",
  "payload": {
    "nomor_akun": "20286261180003",
    "email": "abdul.khakim@example.com",
    "panggilan": "Bapak",
    "nama_kepala_sekolah": "H. Ahmad Fauzi, M.Pd",
    "nama_sekolah": "MA Negeri 1 Tangerang Selatan",
    "kelas_mengajar": "Kelas X IPA 1",
    "mata_pelajaran": "Akidah Akhlak",
    "tanggal_pelaksanaan_iso": "2026-12-21",
    "hari_tanggal_pelaksanaan": "Senin, 21 Desember 2026",
    "pukul_mulai": "08:00",
    "pukul_selesai": "09:30"
  }
}
```

Response `200 OK`:
```json
{
  "ok": true,
  "message": "Surat berhasil digenerate dan dikirim ke email abdul.khakim@example.com",
  "data": {
    "nomor_surat_full": "B-404/F.1/PPG/KP.01.1/12/2026 0001",
    "nomor_surat": "0001",
    "tanggal_surat": "18 Desember 2026",
    "pdf_url": "https://drive.google.com/file/d/.../view",
    "quota": {
      "used": 2,
      "max": 3,
      "remaining": 1,
      "is_locked": false
    },
    "email_status": "SENT"
  }
}
```

---

## 8. Rencana Pengembangan, Preview Localhost & Deployment

1. **Fase 1 — Frontend & Mode Preview Localhost (`Mock API`)**
   - Inisialisasi project Vite + React (`.jsx`) + Tailwind CSS v3 + Framer Motion + Lucide React.
   - Menyediakan **Mock Service** di mode development (`VITE_USE_MOCK=true`) menggunakan sampel data riil dari file Excel + simulasi kuota `0/3 → 3/3` di `localStorage` agar seluruh alur (Lookup → Form → Live Preview → Edit/Overwrite → Lock di 3x) dapat diuji di `http://localhost:5173` sebelum terhubung ke Apps Script live.
2. **Fase 2 — Setup Google Sheets, Google Docs Template, Drive & Apps Script**
   - Buat Google Sheets dengan 3 tab (`Master_Mahasiswa`, `Permohonan_Surat`, `Settings`) sesuai skema bagian 4.
   - Konversi template Word surat menjadi **Google Docs** dengan placeholder `{{...}}` yang persis sama.
   - Deploy `apps-script/Code.gs` sebagai **Web App** (`Execute as: Me`, `Who has access: Anyone`).
   - Masukkan URL Web App Apps Script ke environment variable `VITE_APPS_SCRIPT_URL` dengan `VITE_USE_MOCK=false`.
3. **Fase 3 — Push GitHub & Deploy ke Cloudflare**
   - Push seluruh kode ke repository GitHub.
   - Build aplikasi (`npm run build` → menghasilkan folder `dist/`) dan deploy sebagai **Cloudflare Workers Static Assets** via `wrangler.jsonc` (`npx wrangler deploy` atau integrasi GitHub Cloudflare Workers).

---

## 9. Kriteria Penerimaan (Acceptance Criteria)
- [x] Seluruh placeholder `{{...}}` pada template surat terpetakan lengkap.
- [ ] User cukup mengisi `Nomor Akun` di awal, data mahasiswa otomatis muncul dan terkunci di form.
- [ ] User dapat melakukan generate pertama dan edit hingga total **3 kali**, dan baris database di `Permohonan_Surat` tertimpa (tetap 1 baris per `Nomor Akun`).
- [ ] Pada pemakaian ke-3, tombol submit/edit terkunci otomatis namun PDF terakhir tetap bisa diakses.
- [ ] Surat PDF berkop resmi + QR Code otomatis terkirim ke email mahasiswa dan tersimpan di Google Drive.
- [ ] Seluruh pengaturan sistem dapat diubah dari worksheet `Settings` tanpa halaman admin.
- [ ] Seluruh komponen menggunakan `.jsx`, Tailwind v3, `framer-motion`, `lucide-react`, dan maksimal `rounded-2xl`.
- [ ] Preview aplikasi berjalan lancar di `localhost` sebelum push ke GitHub dan deploy ke Cloudflare.
