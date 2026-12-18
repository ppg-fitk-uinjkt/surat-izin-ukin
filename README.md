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

## Setup Backend (Google Sheets + Drive + Apps Script)

1. Buat Google Spreadsheet dengan 3 sheet:
   - `Master_Mahasiswa`: Import data Excel (`No.`, `Nomor Akun`, `Nama Lengkap`, `Bidang Studi`, `Kelas`). Pastikan kolom `Nomor Akun` diformat sebagai **Plain Text**.
   - `Permohonan_Surat`: Kosongkan atau buat header sesuai `PERMOHONAN_HEADERS` di `apps-script/Code.gs`.
   - `Settings`: Buat 3 kolom (`key`, `value`, `description`) dengan key berikut:
     - `system_enabled` = `TRUE`
     - `closed_message` = `Layanan pengajuan surat izin UKIN saat ini sedang ditutup.`
     - `max_generate_limit` = `3`
     - `letter_number_prefix` = `B-404/F.1/PPG/KP.01.1/12/2026`
     - `letter_number_counter` = `1`
     - `letter_number_pad` = `4`
     - `reuse_letter_number_on_edit` = `TRUE`
     - `template_doc_id` = `<ID_GOOGLE_DOCS_TEMPLATE>`
     - `output_folder_id` = `<ID_FOLDER_GOOGLE_DRIVE>`
     - `overwrite_drive_file` = `TRUE`
     - `panggilan_options` = `Bapak,Ibu`
     - `email_subject_template` = `[FITK UIN Jakarta] Surat Permohonan Izin Mengajar UKIN PPG - {{Nama Lengkap}}`
     - `email_cc` = ``
     - `batch_label` = `Batch 1 Tahun 2026`
     - `contact_helpdesk` = `fitk@apps.uinjkt.ac.id`
2. Konversi file Word template surat menjadi **Google Docs** dengan tag `{{...}}` yang persis sama, lalu salin ID dokumennya ke `template_doc_id`.
3. Buka **Extensions → Apps Script**, salin isi `apps-script/Code.gs`, lalu **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`).
4. Salin URL Web App ke `.env.local`:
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
