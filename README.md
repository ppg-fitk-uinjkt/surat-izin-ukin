# Generator Surat Permohonan Izin Mengajar & Perekaman UKIN PPG 2026

Aplikasi web form untuk mahasiswa **PPG Dalam Jabatan FITK UIN Syarif Hidayatullah Jakarta** guna membuat surat permohonan izin mengajar dan perekaman video pembelajaran UKIN yang otomatis tersimpan di **Google Drive**, tercatat di **Google Sheets**, dan terkirim dalam bentuk **PDF resmi ke email**.

## Fitur Utama
- **Lookup Nomor Akun**: User cukup mengisi `Nomor Akun`, sistem otomatis mengisi `Nama Lengkap`, `Bidang Studi`, dan `Kelas PPG`.
- **Auto-Fill & Mode Edit (Maksimal 3x Overwrite)**: Setiap akun hanya memiliki **1 baris data** di Google Sheets. Pengajuan ulang ke-2 dan ke-3 menggunakan mode edit yang **menimpa baris lama** (tidak menambah baris baru), lalu otomatis mengunci form setelah 3 kali generate.
- **Konfigurasi 100% via Worksheet `Settings`**: Buka/tutup layanan, batas kuota, prefix nomor surat, ID template Google Docs, ID folder Drive, opsi panggilan, dan subjek email diatur langsung dari Google Sheets tanpa laman admin.
- **Kirim Langsung ke Email + QR Code**: Surat PDF berkop resmi FITK UIN Jakarta + tanda tangan Kaprodi PPG + QR Code verifikasi langsung dikirimkan ke alamat email mahasiswa.

## Menjalankan Preview Localhost

1. Pastikan Node.js (v18+) sudah terpasang.
2. Install dependencies & jalankan server development:
   ```bash
   npm install
   npm run dev
   ```
3. Buka URL localhost yang muncul (biasanya `http://localhost:5173`).
4. Secara default `.env.local` mengaktifkan `VITE_USE_MOCK=true`, sehingga Anda dapat langsung menguji alur Lookup, Auto-fill, Live Preview, Edit/Overwrite 3x, dan Kunci Kuota menggunakan sampel Nomor Akun yang tampil di halaman awal.

## Setup Backend (Otomatis 1x Klik via `Code.gs`)

Anda tidak perlu membuat sheet, kolom, folder Drive, ataupun `Settings` secara manual:

1. Buat **1 Google Spreadsheet baru** (kosong) di Google Drive.
2. Buka **Extensions → Apps Script**, hapus kode bawaan, lalu salin seluruh isi [apps-script/Code.gs](apps-script/Code.gs) dan klik **Save**.
3. Pilih fungsi **`setupAwalSistem`** pada toolbar editor Apps Script lalu klik **Run** (atau refresh Google Spreadsheet Anda, lalu klik menu **`UKIN PPG Tools` → `1. Jalankan Setup Awal Otomatis`**) dan berikan izin akses Drive/Docs/Sheets/Mail.
   - Script otomatis membuat 3 sheet lengkap dengan seluruh header & format Plain Text:
     - `Master_Mahasiswa`
     - `Permohonan_Surat`
     - `Settings` (sudah terisi lengkap beserta ID folder & ID template)
   - Script otomatis membuat folder Google Drive **`UKIN PPG FITK UIN Jakarta 2026`**, subfolder **`Arsip Surat PDF UKIN`**, dan file Google Docs **`Template Surat Izin Mengajar UKIN PPG 2026`** berisi seluruh placeholder `{{...}}`.
4. **Pindahkan Data Master**: Copy & paste baris data mahasiswa dari file Excel Anda (baris 2 s.d. 2022) ke sheet `Master_Mahasiswa` (mulai baris 2, jangan ubah baris header).
5. *(Opsional)* Buka link **Template Surat Docs** yang muncul setelah setup untuk menyisipkan gambar logo UIN Jakarta di kop surat serta gambar tanda tangan/stempel resmi di atas nama Kaprodi PPG.
6. Klik **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`).
7. Salin URL Web App ke `.env.local`:
   ```env
   VITE_USE_MOCK=false
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
   ```

## Push ke GitHub & Deploy ke Cloudflare
1. Commit dan push seluruh repository ke GitHub.
2. Build production:
   ```bash
   npm run build
   ```
3. Deploy ke **Cloudflare Workers Static Assets** menggunakan `wrangler.jsonc`:
   ```bash
   npx wrangler deploy
   ```
   *(Atau hubungkan repository GitHub ke Cloudflare Workers & Pages dengan build command `npm run build` dan direktori output `dist`).*
