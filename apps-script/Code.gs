/**
 * Google Apps Script Backend — Generator Surat Izin Mengajar & Perekaman UKIN PPG
 * FITK UIN Syarif Hidayatullah Jakarta
 *
 * CARA PAKAI SINGKAT:
 * 1. Tempelkan seluruh kode ini di Extensions -> Apps Script pada Google Spreadsheet baru.
 * 2. Jalankan fungsi `setupAwalSistem` (atau lewat menu "UKIN PPG Tools" di Spreadsheet).
 *    Fungsi ini otomatis membuat:
 *    - Sheet `Master_Mahasiswa`, `Permohonan_Surat`, dan `Settings` beserta seluruh kolom & formatnya.
 *    - Folder Google Drive utama + subfolder arsip PDF.
 *    - Template Google Docs resmi berisi seluruh tag {{...}} dan mengisi ID-nya ke sheet `Settings`.
 * 3. Anda tinggal memindahkan/paste data Excel ke sheet `Master_Mahasiswa` (tanpa mengubah header baris 1).
 * 4. Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 */

var SHEET_MASTER = 'Master_Mahasiswa';
var SHEET_SUBMISSIONS = 'Permohonan_Surat';
var SHEET_SETTINGS = 'Settings';

var MASTER_HEADERS = [
  'No.',
  'Nomor Akun',
  'NIK',
  'Nama Lengkap',
  'Bidang Studi',
  'Kelas',
];

var PERMOHONAN_HEADERS = [
  'nomor_akun',
  'nama_lengkap',
  'bidang_studi',
  'kelas_ppg',
  'email',
  'nomor_surat',
  'tanggal_surat',
  'panggilan',
  'nama_kepala_sekolah',
  'nama_sekolah',
  'kelas_mengajar',
  'mata_pelajaran',
  'tanggal_pelaksanaan_iso',
  'hari_tanggal_pelaksanaan',
  'pukul_mulai',
  'pukul_selesai',
  'jumlah_generate',
  'drive_file_id',
  'pdf_url',
  'status_email',
  'created_at',
  'updated_at',
  'jenis_sekolah',
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('UKIN PPG Tools')
    .addItem('1. Jalankan Setup Awal Otomatis (Sheet, Folder & Template)', 'setupAwalSistem')
    .addItem('2. Tampilkan Info ID Folder & Template', 'showSetupSummary_')
    .addToUi();
}

function setupAwalSistem() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var masterSheet = ensureMasterSheet_(ss);
  ensureSubmissionsSheet_(ss);
  var settingsSheet = ensureSettingsSheet_(ss);
  var currentSettings = getSettingsMap_();

  var parentFolder = getSpreadsheetParentFolder_(ss);

  var mainFolder = resolveOrCreateFolder_(
    currentSettings.main_folder_id,
    'UKIN PPG FITK UIN Jakarta 2026',
    parentFolder
  );
  var outputFolder = resolveOrCreateFolder_(
    currentSettings.output_folder_id,
    'Arsip Surat PDF UKIN',
    mainFolder
  );

  var templateDocId = resolveOrCreateTemplateDoc_(
    currentSettings.template_doc_id,
    'Template Surat Izin Mengajar UKIN PPG 2026',
    mainFolder
  );

  var defaultSettings = [
    ['system_enabled', 'TRUE', 'TRUE = form aktif dibuka, FALSE = form ditutup sementara'],
    ['closed_message', 'Layanan pengajuan surat izin mengajar UKIN saat ini sedang ditutup.', 'Pesan yang muncul di web saat system_enabled = FALSE'],
    ['max_generate_limit', '3', 'Maksimal generate surat per Nomor Akun (maksimal 3 baris & 3 nomor surat berbeda)'],
    ['letter_number_prefix', 'B-404.', 'Prefix sebelum nomor urut surat (contoh hasil: B-404.001/F.1/PPG/KP.01.1/12/2026)'],
    ['letter_number_counter', '1', 'Counter nomor urut surat baru (bertambah otomatis)'],
    ['letter_number_pad', '3', 'Jumlah digit padding nomor urut (contoh: 3 -> 001)'],
    ['letter_number_suffix', '/F.1/PPG/KP.01.1/12/2026', 'Akhiran setelah nomor urut surat'],
    ['reuse_letter_number_on_edit', 'FALSE', 'FALSE = setiap perbaikan membuat baris baru & nomor surat baru'],
    ['main_folder_id', mainFolder.getId(), 'ID Folder utama UKIN PPG di Google Drive'],
    ['output_folder_id', outputFolder.getId(), 'ID Folder Drive tempat menyimpan PDF hasil generate'],
    ['template_doc_id', templateDocId, 'ID Google Docs template surat resmi (berisi tag {{...}})'],
    ['overwrite_drive_file', 'FALSE', 'FALSE = seluruh PDF perbaikan tetap disimpan dengan nama file sama'],
    ['panggilan_options', 'Bapak,Ibu', 'Daftar opsi dropdown {{Panggilan}} dipisah koma'],
    ['jenis_sekolah_options', 'Sekolah,Madrasah', 'Daftar opsi dropdown {{Jenis Sekolah}} dipisah koma'],
    ['email_subject_template', '[FITK UIN Jakarta] Surat Permohonan Izin Mengajar UKIN PPG - {{Nama Lengkap}}', 'Template subjek email terkirim'],
    ['email_cc', '', 'Opsional email CC (kosongkan jika tidak perlu)'],
    ['program_title', 'Program Pendidikan Profesi Guru (PPG) Dalam Jabatan', 'Nama program yang tampil di web'],
    ['batch_label', 'Batch 1 Tahun 2026', 'Label batch yang tampil di header web'],
    ['contact_helpdesk', 'fitk@apps.uinjkt.ac.id', 'Email kontak bantuan'],
    ['signer_name', 'Nur Luthfi Rizqa Herianingtyas, M.Pd', 'Nama penandatangan surat (Kaprodi PPG)'],
    ['signer_nip', '199404012020122019', 'NIP penandatangan surat'],
    ['web_base_url', 'https://surat-izin-ukin.pages.dev', 'URL web aktif untuk tautan verifikasi QR Code pada surat'],
  ];

  upsertMissingSettings_(settingsSheet, defaultSettings, {
    main_folder_id: mainFolder.getId(),
    output_folder_id: outputFolder.getId(),
    template_doc_id: templateDocId,
  });

  // Migrasi otomatis format nomor surat lama jika masih pakai default awal
  migrateLegacyLetterNumberSettings_(settingsSheet);

  masterSheet.setColumnWidths(1, 6, 180);
  masterSheet.setColumnWidth(1, 65);
  masterSheet.setColumnWidth(4, 250);
  settingsSheet.setColumnWidth(1, 220);
  settingsSheet.setColumnWidth(2, 320);
  settingsSheet.setColumnWidth(3, 380);

  var summaryMsg =
    'Setup Otomatis Selesai!\n\n' +
    '1. Sheet siap: Master_Mahasiswa, Permohonan_Surat, Settings\n' +
    '2. Folder Utama Drive: ' + mainFolder.getUrl() + '\n' +
    '3. Folder Arsip PDF: ' + outputFolder.getUrl() + '\n' +
    '4. Template Surat Docs: https://docs.google.com/document/d/' + templateDocId + '/edit\n\n' +
    'Format Nomor Surat: B-404.001/F.1/PPG/KP.01.1/12/2026';

  Logger.log(summaryMsg);
  try {
    SpreadsheetApp.getUi().alert('Setup Berhasil', summaryMsg, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (ignoreUiErr) {}

  return {
    ok: true,
    main_folder_id: mainFolder.getId(),
    output_folder_id: outputFolder.getId(),
    template_doc_id: templateDocId,
  };
}

function showSetupSummary_() {
  var settings = getSettingsMap_();
  var msg =
    'Konfigurasi Drive & Template saat ini:\n\n' +
    '- main_folder_id: ' + (settings.main_folder_id || '(belum diset)') + '\n' +
    '- output_folder_id: ' + (settings.output_folder_id || '(belum diset)') + '\n' +
    '- template_doc_id: ' + (settings.template_doc_id || '(belum diset)') + '\n' +
    (settings.template_doc_id
      ? '\nLink Template Docs:\nhttps://docs.google.com/document/d/' + settings.template_doc_id + '/edit'
      : '');
  SpreadsheetApp.getUi().alert('Info Setup UKIN PPG', msg, SpreadsheetApp.getUi().ButtonSet.OK);
}

// ============================================================================
// WEB APP ENDPOINTS (doGet & doPost)
// ============================================================================

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'config';

    if (action === 'config') {
      var settings = getSettingsMap_();
      return jsonResponse_({
        ok: true,
        data: buildPublicConfig_(settings),
      });
    }

    if (action === 'lookup') {
      var nomorAkun = (e && e.parameter && e.parameter.nomor_akun) || '';
      var nikParam = (e && e.parameter && e.parameter.nik) || '';
      return handleLookup_(nomorAkun, nikParam);
    }

    if (action === 'verify') {
      var verifyAkun = (e && e.parameter && e.parameter.nomor_akun) || '';
      var verifyNo = (e && e.parameter && e.parameter.no) || '';
      return handleVerify_(verifyAkun, verifyNo);
    }

    return jsonResponse_({ ok: false, message: 'Action GET tidak dikenal.' });
  } catch (err) {
    return jsonResponse_({ ok: false, message: 'Server error: ' + err.message });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);

    var bodyText = (e && e.postData && e.postData.contents) || '{}';
    var body = JSON.parse(bodyText);

    if (body.action === 'lookup') {
      var lookupPayload = body.payload || {};
      return handleLookup_(lookupPayload.nomor_akun, lookupPayload.nik);
    }

    if (body.action === 'preview') {
      return handlePreview_(body.payload || {});
    }

    if (body.action === 'submit') {
      return handleSubmit_(body.payload || {});
    }

    return jsonResponse_({ ok: false, message: 'Action POST tidak dikenal.' });
  } catch (err) {
    return jsonResponse_({ ok: false, message: 'Server error: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}

function handleLookup_(nomorAkun, nik) {
  var cleanAccount = String(nomorAkun || '').trim();
  var cleanNik = String(nik || '').trim();
  if (!cleanAccount || !cleanNik) {
    return jsonResponse_({
      ok: false,
      message: 'Nomor Akun dan NIK wajib diisi.',
    });
  }

  var settings = getSettingsMap_();
  var maxLimit = Number(settings.max_generate_limit || 3);

  var student = findMasterStudent_(cleanAccount);
  if (!student || String(student.nik || '').trim() !== cleanNik) {
    return jsonResponse_({
      ok: false,
      message:
        'Nomor Akun atau NIK tidak cocok. Pastikan Nomor Akun dan NIK sesuai data PPG FITK UIN Jakarta.',
    });
  }

  var matching = findSubmissionsByAccount_(cleanAccount);
  var used = matching.count;

  return jsonResponse_({
    ok: true,
    data: {
      student: {
        nomor_akun: student.nomor_akun,
        nama_lengkap: student.nama_lengkap,
        bidang_studi: student.bidang_studi,
        kelas_ppg: student.kelas_ppg,
      },
      quota: {
        used: used,
        max: maxLimit,
        remaining: Math.max(0, maxLimit - used),
        is_locked: used >= maxLimit,
      },
      submission: matching.latest ? matching.latest.data : null,
    },
  });
}

function handleVerify_(nomorAkun, nomorSuratParam) {
  var cleanAccount = String(nomorAkun || '').trim();
  if (!cleanAccount) {
    return jsonResponse_({ ok: false, message: 'Parameter verifikasi tidak valid.' });
  }

  var settings = getSettingsMap_();
  var matching = findSubmissionsByAccount_(cleanAccount);
  if (matching.count < 1) {
    return jsonResponse_({
      ok: false,
      message: 'Dokumen tidak ditemukan atau belum pernah diterbitkan secara resmi.',
    });
  }

  var selected = matching.latest;
  var cleanNo = String(nomorSuratParam || '').trim();
  if (cleanNo) {
    var targetSeq = normalizeSeqFromStored_(cleanNo, settings);
    for (var i = matching.rows.length - 1; i >= 0; i--) {
      var rowSeq = normalizeSeqFromStored_(matching.rows[i].data.nomor_surat, settings);
      if (rowSeq === targetSeq || String(matching.rows[i].data.nomor_surat).trim() === cleanNo) {
        selected = matching.rows[i];
        break;
      }
    }
  }

  var sub = selected.data;
  var seqNumber = normalizeSeqFromStored_(sub.nomor_surat, settings);
  var nomorSuratFull = formatFullLetterNumber_(settings, seqNumber);

  return jsonResponse_({
    ok: true,
    data: {
      valid: true,
      nomor_surat_full: nomorSuratFull,
      tanggal_surat: sub.tanggal_surat,
      nama_lengkap: sub.nama_lengkap,
      nomor_akun: sub.nomor_akun,
      bidang_studi: sub.bidang_studi,
      kelas_ppg: sub.kelas_ppg,
      panggilan: sub.panggilan,
      nama_kepala_sekolah: sub.nama_kepala_sekolah,
      jenis_sekolah: sub.jenis_sekolah || 'Sekolah / Madrasah',
      nama_sekolah: sub.nama_sekolah,
      kelas_mengajar: sub.kelas_mengajar,
      mata_pelajaran: sub.mata_pelajaran,
      hari_tanggal_pelaksanaan: sub.hari_tanggal_pelaksanaan,
      pukul_mulai: sub.pukul_mulai,
      pukul_selesai: sub.pukul_selesai,
      signer_name: settings.signer_name || 'Nur Luthfi Rizqa Herianingtyas, M.Pd',
      signer_nip: settings.signer_nip || '199404012020122019',
      updated_at: sub.updated_at,
    },
  });
}

/**
 * Menghasilkan pratinjau PDF asli langsung dari Template Google Docs (tidak memotong kuota
 * dan tidak meninggalkan file sementara di Google Drive).
 */
function handlePreview_(payload) {
  var settings = getSettingsMap_();
  var isEnabled = String(settings.system_enabled || 'TRUE').toUpperCase() === 'TRUE';
  if (!isEnabled) {
    return jsonResponse_({
      ok: false,
      message: settings.closed_message || 'Layanan sedang ditutup sementara.',
    });
  }

  var cleanAccount = String(payload.nomor_akun || '').trim();
  var cleanNik = String(payload.nik || '').trim();
  var student = findMasterStudent_(cleanAccount);
  if (!student || String(student.nik || '').trim() !== cleanNik) {
    return jsonResponse_({
      ok: false,
      message: 'Sesi autentikasi tidak valid. Silakan login ulang menggunakan Nomor Akun dan NIK.',
    });
  }

  var maxLimit = Number(settings.max_generate_limit || 3);
  var matching = findSubmissionsByAccount_(cleanAccount);
  var currentUsed = matching.count;
  if (currentUsed >= maxLimit) {
    return jsonResponse_({
      ok: false,
      message: 'Batas maksimal pembuatan surat (' + maxLimit + ' kali) telah tercapai.',
    });
  }

  var templateId = settings.template_doc_id;
  var folderId = settings.output_folder_id;
  if (!templateId || !folderId) {
    throw new Error('template_doc_id atau output_folder_id belum tersedia di sheet Settings.');
  }

  var finalNama = String(payload.nama_lengkap || '').trim() || student.nama_lengkap;
  var seqNumber = peekNextSeqNumber_(settings);

  var nomorSuratFull = formatFullLetterNumber_(settings, seqNumber);
  var tanggalSurat = formatTanggalIndo_(new Date());

  var outputFolder = DriveApp.getFolderById(folderId);
  var tempName = 'PREVIEW_TEMP_' + student.nomor_akun + '_' + new Date().getTime();
  var copyFile = DriveApp.getFileById(templateId).makeCopy(tempName, outputFolder);

  fillTemplateDocument_(copyFile.getId(), {
    settings: settings,
    student: student,
    namaLengkap: finalNama,
    payload: payload,
    seqNumber: seqNumber,
    nomorSuratFull: nomorSuratFull,
    tanggalSurat: tanggalSurat,
  });

  // Render langsung ke PDF agar tata letak kop surat, margin, dan tanda tangan 100% presisi
  var pdfBlob = copyFile.getAs(MimeType.PDF);
  var pdfBase64 = Utilities.base64Encode(pdfBlob.getBytes());
  copyFile.setTrashed(true);

  return jsonResponse_({
    ok: true,
    data: {
      preview_mode: 'pdf_base64',
      pdf_base64: pdfBase64,
      nomor_surat_full: nomorSuratFull,
      tanggal_surat: tanggalSurat,
      temp_file_id: '',
    },
  });
}

function handleSubmit_(payload) {
  var settings = getSettingsMap_();
  var isEnabled = String(settings.system_enabled || 'TRUE').toUpperCase() === 'TRUE';
  if (!isEnabled) {
    return jsonResponse_({
      ok: false,
      message: settings.closed_message || 'Layanan sedang ditutup sementara.',
    });
  }

  var cleanAccount = String(payload.nomor_akun || '').trim();
  var cleanNik = String(payload.nik || '').trim();
  var student = findMasterStudent_(cleanAccount);
  if (!student || String(student.nik || '').trim() !== cleanNik) {
    return jsonResponse_({
      ok: false,
      message: 'Sesi autentikasi tidak valid. Silakan login ulang menggunakan Nomor Akun dan NIK.',
    });
  }

  var finalNama = String(payload.nama_lengkap || '').trim() || student.nama_lengkap;
  var maxLimit = Number(settings.max_generate_limit || 3);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var subSheet = ensureSubmissionsSheet_(ss);
  var matching = findSubmissionsByAccount_(cleanAccount);

  var currentUsed = matching.count;
  if (currentUsed >= maxLimit) {
    return jsonResponse_({
      ok: false,
      message: 'Batas maksimal pembuatan surat (' + maxLimit + ' kali) telah tercapai.',
    });
  }

  // Setiap pembuatan/perbaikan selalu mendapat nomor surat baru & baris baru
  var seqNumber = allocateNextSeqNumber_(settings);

  var nomorSuratFull = formatFullLetterNumber_(settings, seqNumber);
  var tanggalSurat = formatTanggalIndo_(new Date());

  if (payload.temp_preview_file_id) {
    try {
      DriveApp.getFileById(String(payload.temp_preview_file_id)).setTrashed(true);
    } catch (ignoreTempErr) {}
  }

  var pdfResult = generatePdfLetter_({
    settings: settings,
    student: student,
    namaLengkap: finalNama,
    payload: payload,
    seqNumber: seqNumber,
    nomorSuratFull: nomorSuratFull,
    tanggalSurat: tanggalSurat,
  });

  var nextUsed = currentUsed + 1;

  var emailStatus = sendLetterEmail_({
    settings: settings,
    student: student,
    namaLengkap: finalNama,
    payload: payload,
    nomorSuratFull: nomorSuratFull,
    tanggalSurat: tanggalSurat,
    pdfBlob: pdfResult.pdfBlob,
    pdfUrl: pdfResult.pdfUrl,
    usedCount: nextUsed,
    maxLimit: maxLimit,
  });

  var nowIso = new Date().toISOString();
  var createdAt = nowIso;

  var rowObject = {
    nomor_akun: student.nomor_akun,
    nama_lengkap: finalNama,
    bidang_studi: student.bidang_studi,
    kelas_ppg: student.kelas_ppg,
    email: String(payload.email || '').trim(),
    nomor_surat: seqNumber,
    tanggal_surat: tanggalSurat,
    panggilan: String(payload.panggilan || '').trim(),
    nama_kepala_sekolah: String(payload.nama_kepala_sekolah || '').trim(),
    nama_sekolah: String(payload.nama_sekolah || '').trim(),
    kelas_mengajar: String(payload.kelas_mengajar || '').trim(),
    mata_pelajaran: String(payload.mata_pelajaran || '').trim(),
    tanggal_pelaksanaan_iso: String(payload.tanggal_pelaksanaan_iso || '').trim(),
    hari_tanggal_pelaksanaan: String(payload.hari_tanggal_pelaksanaan || '').trim(),
    pukul_mulai: String(payload.pukul_mulai || '').trim(),
    pukul_selesai: String(payload.pukul_selesai || '').trim(),
    jumlah_generate: nextUsed,
    drive_file_id: pdfResult.fileId,
    pdf_url: pdfResult.pdfUrl,
    status_email: emailStatus,
    created_at: createdAt,
    updated_at: nowIso,
    jenis_sekolah: String(payload.jenis_sekolah || '').trim(),
  };

  var rowValues = PERMOHONAN_HEADERS.map(function (key) {
    return rowObject[key];
  });

  // Selalu buat baris baru di Permohonan_Surat (maksimal 3 baris per Nomor Akun)
  subSheet.appendRow(rowValues);

  return jsonResponse_({
    ok: true,
    message: 'Surat berhasil digenerate dan dikirim ke email ' + rowObject.email,
    data: {
      nomor_surat_full: nomorSuratFull,
      nomor_surat: seqNumber,
      tanggal_surat: tanggalSurat,
      pdf_url: pdfResult.pdfUrl,
      email_status: emailStatus,
      quota: {
        used: nextUsed,
        max: maxLimit,
        remaining: Math.max(0, maxLimit - nextUsed),
        is_locked: nextUsed >= maxLimit,
      },
      submission: rowObject,
    },
  });
}

// ============================================================================
// GENERATE DOKUMEN, QR CODE & EMAIL
// ============================================================================

function fillTemplateDocument_(docId, opts) {
  var doc = DocumentApp.openById(docId);
  var body = doc.getBody();
  var student = opts.student;
  var payload = opts.payload;

  // Tangani sekaligus format template lama (B-404/F.1/... {{Nomor Surat}}) maupun format baru (B-404.{{Nomor Surat}}/...)
  body.replaceText(
    escapeRegex_('B-404/F.1/PPG/KP.01.1/12/2026 {{Nomor Surat}}'),
    opts.nomorSuratFull
  );
  body.replaceText(
    escapeRegex_('B-404/F.1/PPG/KP.01.1/12/2026{{Nomor Surat}}'),
    opts.nomorSuratFull
  );
  body.replaceText(
    escapeRegex_('B-404.{{Nomor Surat}}/F.1/PPG/KP.01.1/12/2026'),
    opts.nomorSuratFull
  );

  var replacements = {
    '{{Nomor Surat}}': opts.seqNumber,
    '{{Tanggal Surat}}': opts.tanggalSurat,
    '{{Panggilan}}': payload.panggilan || '',
    '{{Nama Kepala Sekolah}}': payload.nama_kepala_sekolah || '',
    '{{Jenis Sekolah}}': payload.jenis_sekolah || '',
    '{{Nama Sekolah}}': payload.nama_sekolah || '',
    '{{Nama Lengkap}}': opts.namaLengkap || student.nama_lengkap,
    '{{Nomor Akun}}': student.nomor_akun,
    '{{Bidang Studi}}': student.bidang_studi,
    '{{Kelas}}': payload.kelas_mengajar || '',
    '{{Mata Pelajaran}}': payload.mata_pelajaran || '',
    '{{Hari, Tanggal Pelaksanaan}}': payload.hari_tanggal_pelaksanaan || '',
    '{{Pukul Mulai}}': payload.pukul_mulai || '',
    '{{Pukul Selesai}}': payload.pukul_selesai || '',
  };

  Object.keys(replacements).forEach(function (placeholder) {
    body.replaceText(escapeRegex_(placeholder), replacements[placeholder]);
  });

  var baseUrl = String(
    (opts.settings && opts.settings.web_base_url) || 'https://surat-izin-ukin.pages.dev'
  ).replace(/\/+$/, '');
  var qrContent =
    baseUrl +
    '/?verify=' +
    encodeURIComponent(student.nomor_akun) +
    '&no=' +
    encodeURIComponent(opts.seqNumber);
  insertQrCodeImageInDocument_(doc, qrContent);

  doc.saveAndClose();
}

function generatePdfLetter_(opts) {
  var settings = opts.settings;
  var student = opts.student;
  var templateId = settings.template_doc_id;
  var folderId = settings.output_folder_id;

  if (!templateId || !folderId) {
    throw new Error('Jalankan setupAwalSistem terlebih dahulu agar template_doc_id dan output_folder_id terisi.');
  }

  var outputFolder = DriveApp.getFolderById(folderId);
  var tempName = 'TEMP_' + student.nomor_akun + '_' + new Date().getTime();
  var copyFile = DriveApp.getFileById(templateId).makeCopy(tempName, outputFolder);

  fillTemplateDocument_(copyFile.getId(), opts);

  // Nama file PDF konsisten sama antar perbaikan (menggunakan nama & nomor akun master)
  var safeName = student.nama_lengkap.replace(/[^a-zA-Z0-9]+/g, '_');
  var pdfName = 'Surat_Izin_UKIN_' + student.nomor_akun + '_' + safeName + '.pdf';
  var pdfBlob = copyFile.getAs(MimeType.PDF).setName(pdfName);
  var pdfFile = outputFolder.createFile(pdfBlob);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  copyFile.setTrashed(true);

  return {
    fileId: pdfFile.getId(),
    pdfUrl: pdfFile.getUrl(),
    pdfBlob: pdfBlob,
  };
}

function fetchQrBlob_(qrText) {
  var urls = [
    'https://quickchart.io/qr?size=300&ecLevel=M&margin=3&format=png&text=' +
      encodeURIComponent(qrText),
    'https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=M&margin=8&data=' +
      encodeURIComponent(qrText),
  ];

  for (var i = 0; i < urls.length; i++) {
    try {
      var res = UrlFetchApp.fetch(urls[i], { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) {
        var headers = res.getHeaders();
        var contentType = String(headers['Content-Type'] || headers['content-type'] || '').toLowerCase();
        var blob = res.getBlob().setName('qr-verifikasi.png');
        if ((contentType === '' || contentType.indexOf('image/') !== -1) && blob.getBytes().length > 100) {
          return blob;
        }
      }
    } catch (ignoreErr) {}
  }
  return null;
}

function insertQrCodeImageInDocument_(doc, qrText) {
  var qrBlob = fetchQrBlob_(qrText);
  var containers = [doc.getBody(), doc.getFooter(), doc.getHeader()].filter(Boolean);
  var pattern = '\\{\\{\\s*QR\\s*Code\\s*\\}\\}';
  var replacedAny = false;

  for (var i = 0; i < containers.length; i++) {
    var container = containers[i];
    var found = container.findText(pattern);
    while (found) {
      replacedAny = true;
      var textEl = found.getElement().asText();
      var parent = textEl.getParent();
      var startIdx = found.getStartOffset();
      var endIdx = found.getEndOffsetInclusive();
      textEl.deleteText(startIdx, endIdx);

      if (qrBlob) {
        try {
          var childIndex = parent.getChildIndex(textEl);
          var inserted =
            parent.getType() === DocumentApp.ElementType.LIST_ITEM
              ? parent.asListItem().insertInlineImage(childIndex, qrBlob)
              : parent.asParagraph().insertInlineImage(childIndex, qrBlob);
          inserted.setWidth(88);
          inserted.setHeight(88);
        } catch (imgErr) {
          textEl.setText('Verifikasi: ' + qrText);
        }
      } else {
        textEl.setText('Verifikasi: ' + qrText);
      }

      found = container.findText(pattern);
    }
  }

  // Fallback jika {{QR Code}} terpecah oleh formatting berbeda dalam paragraf/tabel
  if (!replacedAny) {
    for (var c = 0; c < containers.length; c++) {
      var paragraphs = containers[c].getParagraphs();
      for (var p = 0; p < paragraphs.length; p++) {
        var para = paragraphs[p];
        if (/\{\{\s*QR\s*Code\s*\}\}/i.test(para.getText())) {
          para.clear();
          if (qrBlob) {
            var img = para.insertInlineImage(0, qrBlob);
            img.setWidth(88);
            img.setHeight(88);
          } else {
            para.setText('Verifikasi: ' + qrText);
          }
          replacedAny = true;
        }
      }
      var tables = containers[c].getTables ? containers[c].getTables() : [];
      for (var t = 0; t < tables.length; t++) {
        var table = tables[t];
        for (var r = 0; r < table.getNumRows(); r++) {
          var row = table.getRow(r);
          for (var col = 0; col < row.getNumCells(); col++) {
            var cellParas = row.getCell(col).getParagraphs();
            for (var cp = 0; cp < cellParas.length; cp++) {
              var cellPara = cellParas[cp];
              if (/\{\{\s*QR\s*Code\s*\}\}/i.test(cellPara.getText())) {
                cellPara.clear();
                if (qrBlob) {
                  var cImg = cellPara.insertInlineImage(0, qrBlob);
                  cImg.setWidth(88);
                  cImg.setHeight(88);
                } else {
                  cellPara.setText('Verifikasi: ' + qrText);
                }
                replacedAny = true;
              }
            }
          }
        }
      }
    }
  }

  return replacedAny;
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendLetterEmail_(opts) {
  var settings = opts.settings;
  var student = opts.student;
  var namaLengkap = opts.namaLengkap || student.nama_lengkap;
  var payload = opts.payload;
  var usedCount = opts.usedCount || 1;
  var maxLimit = opts.maxLimit || 3;
  var remaining = Math.max(0, maxLimit - usedCount);

  var subjectTemplate =
    settings.email_subject_template ||
    '[FITK UIN Jakarta] Surat Permohonan Izin Mengajar UKIN PPG - {{Nama Lengkap}}';
  var subject = subjectTemplate
    .replace('{{Nama Lengkap}}', namaLengkap)
    .replace('{{Nomor Akun}}', student.nomor_akun);

  var batchLabel = settings.batch_label || 'Batch 1 Tahun 2026';
  var programTitle = settings.program_title || 'PPG Dalam Jabatan';
  var sekolahTujuan = (payload.panggilan ? payload.panggilan + ' ' : '') + (payload.nama_kepala_sekolah || '');
  var waktuPelaksanaan =
    (payload.hari_tanggal_pelaksanaan || '') +
    ' (' + (payload.pukul_mulai || '') + ' - ' + (payload.pukul_selesai || '') + ' WIB)';

  var htmlBody =
    '<!DOCTYPE html>' +
    '<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
    '<body style="margin:0; padding:0; background-color:#eaf2fc; font-family:\'Segoe UI\', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eaf2fc; padding:28px 12px;">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; background-color:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #d5e3f6; box-shadow:0 10px 28px rgba(12, 74, 138, 0.12);">' +

    // Header Biru Sesuai Tema Web
    '<tr><td style="background-color:#0C4A8A; background-image:linear-gradient(135deg, #1666C5 0%, #0C4A8A 60%, #083878 100%); padding:28px 28px 24px 28px; color:#ffffff;">' +
    '<div style="display:inline-block; background-color:rgba(255,255,255,0.16); border:1px solid rgba(255,255,255,0.28); border-radius:8px; padding:4px 10px; font-size:11px; font-weight:700; letter-spacing:0.6px; text-transform:uppercase; color:#ffffff; margin-bottom:10px;">' +
    escapeHtml_(batchLabel) +
    '</div>' +
    '<h1 style="margin:0; font-size:20px; line-height:1.3; font-weight:700; color:#ffffff;">Surat Permohonan Izin Mengajar UKIN PPG</h1>' +
    '<p style="margin:6px 0 0 0; font-size:13px; color:#dbeafe;">Fakultas Ilmu Tarbiyah dan Keguruan &bull; UIN Syarif Hidayatullah Jakarta</p>' +
    '</td></tr>' +

    // Body Utama
    '<tr><td style="padding:26px 28px 24px 28px;">' +
    '<p style="margin:0 0 12px 0; font-size:14px; font-style:italic; color:#334155;">Assalamu\'alaikum warahmatullahi wabarakatuh,</p>' +
    '<p style="margin:0 0 18px 0; font-size:14px; line-height:1.65; color:#334155;">' +
    'Surat resmi permohonan izin mengajar dan perekaman video pembelajaran <strong>Uji Kinerja (UKIN) ' + escapeHtml_(programTitle) + '</strong> Anda telah berhasil digenerate. File PDF resmi terlampir langsung pada email ini.' +
    '</p>' +

    // Kartu Ringkasan Data Surat
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f8fe; border:1px solid #d7e6f9; border-radius:12px; margin-bottom:20px;">' +
    '<tr><td style="padding:16px 18px;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px; line-height:1.55;">' +
    '<tr><td width="38%" style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Nomor Surat</td><td style="padding:5px 0; color:#0C4A8A; font-weight:700;">' + escapeHtml_(opts.nomorSuratFull) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Tanggal Terbit</td><td style="padding:5px 0; color:#0f172a; font-weight:600;">' + escapeHtml_(opts.tanggalSurat) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Nama Mahasiswa</td><td style="padding:5px 0; color:#0f172a; font-weight:600;">' + escapeHtml_(namaLengkap) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Nomor Akun / NIM</td><td style="padding:5px 0; color:#0f172a;">' + escapeHtml_(student.nomor_akun) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Bidang Studi</td><td style="padding:5px 0; color:#0f172a;">' + escapeHtml_(student.bidang_studi) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Tujuan Kepala Sekolah</td><td style="padding:5px 0; color:#0f172a;">' + escapeHtml_(sekolahTujuan) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">' + escapeHtml_(payload.jenis_sekolah || 'Sekolah / Madrasah') + '</td><td style="padding:5px 0; color:#0f172a; font-weight:600;">' + escapeHtml_(payload.nama_sekolah || '') + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Kelas / Mapel</td><td style="padding:5px 0; color:#0f172a;">' + escapeHtml_((payload.kelas_mengajar || '') + ' / ' + (payload.mata_pelajaran || '')) + '</td></tr>' +
    '<tr><td style="padding:5px 8px 5px 0; color:#64748b; vertical-align:top;">Waktu Pelaksanaan</td><td style="padding:5px 0; color:#0f172a;">' + escapeHtml_(waktuPelaksanaan) + '</td></tr>' +
    '</table>' +
    '</td></tr></table>' +

    // Tombol CTA
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">' +
    '<tr><td align="center">' +
    '<a href="' + escapeHtml_(opts.pdfUrl) + '" target="_blank" style="display:inline-block; background-color:#0C4A8A; color:#ffffff; text-decoration:none; font-size:14px; font-weight:600; padding:12px 24px; border-radius:10px;">Buka &amp; Unduh PDF Surat di Drive</a>' +
    '</td></tr></table>' +

    // Info Kuota
    '<div style="background-color:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:12px 14px; font-size:12px; line-height:1.55; color:#92400e;">' +
    '<strong>Status Kuota Surat:</strong> Penggunaan ke-<strong>' + usedCount + '</strong> dari maksimal <strong>' + maxLimit + '</strong> kesempatan. ' +
    (remaining > 0
      ? 'Anda masih memiliki <strong>' + remaining + ' kesempatan edit</strong> melalui halaman web dengan memasukkan Nomor Akun Anda.'
      : 'Kuota pembuatan/edit surat (3/3) telah tercapai.') +
    '</div>' +

    '<p style="margin:18px 0 0 0; font-size:13px; font-style:italic; color:#475569;">Wassalamu\'alaikum warahmatullahi wabarakatuh.</p>' +
    '</td></tr>' +

    // Footer Bersih Sesuai Tema
    '<tr><td style="background-color:#f8fafc; border-top:1px solid #e2e8f0; padding:16px 28px; text-align:center; font-size:12px; color:#64748b;">' +
    '&copy; 2026 Program PPG FITK UIN Syarif Hidayatullah Jakarta.' +
    '</td></tr>' +

    '</table>' +
    '</td></tr></table>' +
    '</body></html>';

  var emailOptions = {
    to: String(payload.email || '').trim(),
    subject: subject,
    htmlBody: htmlBody,
    attachments: [opts.pdfBlob],
  };

  if (settings.email_cc) {
    emailOptions.cc = settings.email_cc;
  }

  MailApp.sendEmail(emailOptions);
  return 'SENT (' + new Date().toISOString() + ')';
}

// ============================================================================
// HELPER SETUP SHEET, FOLDER DRIVE & TEMPLATE GOOGLE DOCS
// ============================================================================

function ensureMasterSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_MASTER);
  if (!sheet) {
    var sheet1 = ss.getSheetByName('Sheet1');
    if (sheet1 && sheet1.getLastRow() === 0) {
      sheet1.setName(SHEET_MASTER);
      sheet = sheet1;
    } else {
      sheet = ss.insertSheet(SHEET_MASTER);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(MASTER_HEADERS);
  } else {
    sheet.getRange(1, 1, 1, MASTER_HEADERS.length).setValues([MASTER_HEADERS]);
  }

  styleHeaderRow_(sheet, MASTER_HEADERS.length);
  sheet.getRange('B:C').setNumberFormat('@');
  return sheet;
}

function ensureSubmissionsSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_SUBMISSIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_SUBMISSIONS);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(PERMOHONAN_HEADERS);
  } else {
    sheet.getRange(1, 1, 1, PERMOHONAN_HEADERS.length).setValues([PERMOHONAN_HEADERS]);
  }

  styleHeaderRow_(sheet, PERMOHONAN_HEADERS.length);
  sheet.getRange('A:A').setNumberFormat('@');
  sheet.getRange('F:F').setNumberFormat('@');
  sheet.getRange('M:M').setNumberFormat('@');
  sheet.getRange('O:P').setNumberFormat('@');
  return sheet;
}

function ensureSettingsSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_SETTINGS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_SETTINGS);
  }

  var headers = ['key', 'value', 'description'];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  } else {
    sheet.getRange(1, 1, 1, 3).setValues([headers]);
  }

  styleHeaderRow_(sheet, 3);
  sheet.getRange('B:B').setNumberFormat('@');
  return sheet;
}

function styleHeaderRow_(sheet, colCount) {
  sheet.setFrozenRows(1);
  var headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange
    .setFontWeight('bold')
    .setBackground('#0b4a7d')
    .setFontColor('#ffffff')
    .setVerticalAlignment('middle');
}

function upsertMissingSettings_(sheet, defaultRows, forceIdsMap) {
  var rows = sheet.getDataRange().getValues();
  var existingIndexByKey = {};
  for (var i = 1; i < rows.length; i++) {
    var k = String(rows[i][0] || '').trim();
    if (k) existingIndexByKey[k] = i + 1;
  }

  defaultRows.forEach(function (entry) {
    var key = entry[0];
    if (!existingIndexByKey[key]) {
      sheet.appendRow(entry);
    } else if (forceIdsMap && forceIdsMap[key]) {
      var rowIdx = existingIndexByKey[key];
      var currentVal = String(sheet.getRange(rowIdx, 2).getValue() || '').trim();
      if (!currentVal) {
        sheet.getRange(rowIdx, 2).setValue(forceIdsMap[key]);
      }
    }
  });
}

function migrateLegacyLetterNumberSettings_(settingsSheet) {
  var rows = settingsSheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    var val = String(rows[i][1] || '').trim();
    if (key === 'letter_number_prefix' && val === 'B-404/F.1/PPG/KP.01.1/12/2026') {
      settingsSheet.getRange(i + 1, 2).setValue('B-404.');
    }
    if (key === 'letter_number_suffix' && val === '') {
      settingsSheet.getRange(i + 1, 2).setValue('/F.1/PPG/KP.01.1/12/2026');
    }
    if (key === 'letter_number_pad' && val === '4') {
      settingsSheet.getRange(i + 1, 2).setValue('3');
    }
  }
}

function getSpreadsheetParentFolder_(ss) {
  try {
    var ssFile = DriveApp.getFileById(ss.getId());
    var parents = ssFile.getParents();
    if (parents.hasNext()) {
      return parents.next();
    }
  } catch (ignoreErr) {}
  return DriveApp.getRootFolder();
}

function resolveOrCreateFolder_(existingId, folderName, parentFolder) {
  if (existingId) {
    try {
      var existing = DriveApp.getFolderById(existingId);
      if (!existing.isTrashed()) {
        return existing;
      }
    } catch (ignoreErr) {}
  }

  var iter = parentFolder.getFoldersByName(folderName);
  if (iter.hasNext()) {
    return iter.next();
  }
  return parentFolder.createFolder(folderName);
}

function resolveOrCreateTemplateDoc_(existingId, docTitle, parentFolder) {
  if (existingId) {
    try {
      var existingFile = DriveApp.getFileById(existingId);
      if (!existingFile.isTrashed()) {
        return existingFile.getId();
      }
    } catch (ignoreErr) {}
  }

  var iter = parentFolder.getFilesByName(docTitle);
  if (iter.hasNext()) {
    return iter.next().getId();
  }

  var doc = DocumentApp.create(docTitle);
  var body = doc.getBody();
  body.setMarginTop(42);
  body.setMarginBottom(42);
  body.setMarginLeft(54);
  body.setMarginRight(54);

  var fontFamily = 'Times New Roman';

  var p1 = body.appendParagraph('KEMENTERIAN AGAMA');
  p1.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  p1.editAsText().setFontFamily(fontFamily).setFontSize(12).setBold(true);

  var p2 = body.appendParagraph('UNIVERSITAS ISLAM NEGERI (UIN) SYARIF HIDAYATULLAH JAKARTA');
  p2.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  p2.editAsText().setFontFamily(fontFamily).setFontSize(13).setBold(true);

  var p3 = body.appendParagraph('FAKULTAS ILMU TARBIYAH DAN KEGURUAN');
  p3.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  p3.editAsText().setFontFamily(fontFamily).setFontSize(12).setBold(true);

  var p4 = body.appendParagraph(
    'Jl. Ir. H. Juanda No. 95 Ciputat 15412, Indonesia | Telp. (62-21) 740 1925 Ekt. 1701 | Website: https://fitk.uinjkt.ac.id'
  );
  p4.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  p4.editAsText().setFontFamily(fontFamily).setFontSize(9).setBold(false);

  body.appendHorizontalRule();

  var pNo = body.appendParagraph(
    'Nomor\t: B-404.{{Nomor Surat}}/F.1/PPG/KP.01.1/12/2026\tTangerang Selatan, {{Tanggal Surat}}'
  );
  pNo.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pLamp = body.appendParagraph('Lamp.\t: -');
  pLamp.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pHal = body.appendParagraph(
    'Hal\t: Permohonan Izin Mengajar dan Perekaman Video Pembelajaran untuk Uji Kinerja (UKIN) PPG'
  );
  pHal.editAsText().setFontFamily(fontFamily).setFontSize(11).setBold(true);

  body.appendParagraph('');

  var pYth = body.appendParagraph(
    'Yth. Kepala {{Panggilan}} {{Nama Kepala Sekolah}}\n{{Nama Sekolah}}\ndi\n    Tempat'
  );
  pYth.editAsText().setFontFamily(fontFamily).setFontSize(11);

  body.appendParagraph('');

  var pSalam = body.appendParagraph("Assalamu'alaikum warahmatullahi wabarakatuh");
  pSalam.editAsText().setFontFamily(fontFamily).setFontSize(11).setItalic(true);

  var pIsi1 = body.appendParagraph(
    'Dengan hormat, dalam rangka pelaksanaan Program Pendidikan Profesi Guru (PPG) Tahun 2026 pada Fakultas Ilmu Tarbiyah dan Keguruan UIN Syarif Hidayatullah Jakarta, mahasiswa PPG diwajibkan mengikuti Uji Kinerja (UKIN) sebagai salah satu syarat kelulusan. Uji Kinerja dilaksanakan melalui praktik mengajar di kelas yang direkam dalam bentuk video pembelajaran untuk dinilai oleh penguji.'
  );
  pIsi1.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
  pIsi1.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pIsi2 = body.appendParagraph(
    'Sehubungan dengan hal tersebut, kami mohon kesediaan Bapak/Ibu untuk memberikan izin kepada mahasiswa kami berikut ini:'
  );
  pIsi2.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pMhs = body.appendParagraph(
    '    Nama\t\t\t: {{Nama Lengkap}}\n' +
    '    Nomor Pendaftaran/NIM\t: {{Nomor Akun}}\n' +
    '    Bidang Studi\t\t: {{Bidang Studi}}\n' +
    '    Jenis Program\t\t: PPG Dalam Jabatan'
  );
  pMhs.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pIsi3 = body.appendParagraph(
    'untuk melaksanakan praktik mengajar dan melakukan perekaman video pembelajaran di {{Jenis Sekolah}} yang Bapak/Ibu pimpin, dengan rincian sebagai berikut:'
  );
  pIsi3.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pJadwal = body.appendParagraph(
    '    Kelas/Mata Pelajaran\t: {{Kelas}} / {{Mata Pelajaran}}\n' +
    '    Waktu Pelaksanaan\t: {{Hari, Tanggal Pelaksanaan}} pukul {{Pukul Mulai}} sampai {{Pukul Selesai}} WIB'
  );
  pJadwal.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pPenutup1 = body.appendParagraph(
    'Video pembelajaran hanya digunakan untuk keperluan penilaian Uji Kinerja PPG dan tidak dipublikasikan untuk kepentingan lain. Selama perekaman, mahasiswa akan mematuhi tata tertib sekolah/madrasah serta menjaga kenyamanan dan privasi peserta didik.'
  );
  pPenutup1.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
  pPenutup1.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pPenutup2 = body.appendParagraph(
    'Demikian permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.'
  );
  pPenutup2.editAsText().setFontFamily(fontFamily).setFontSize(11);

  var pWassalam = body.appendParagraph("Wassalamu'alaikum warahmatullahi wabarakatuh.");
  pWassalam.editAsText().setFontFamily(fontFamily).setFontSize(11).setItalic(true);

  body.appendParagraph('');

  var footerTable = body.appendTable([
    [
      '{{QR Code}}',
      'an. Dekan\nKaprodi PPG\n\n\n\nNur Luthfi Rizqa Herianingtyas, M.Pd\nNIP. 199404012020122019',
    ],
  ]);
  footerTable.setBorderWidth(0);
  footerTable.getRow(0).getCell(0).setWidth(220);
  footerTable.getRow(0).getCell(0).editAsText().setFontFamily(fontFamily).setFontSize(10);
  footerTable.getRow(0).getCell(1).editAsText().setFontFamily(fontFamily).setFontSize(11);

  doc.saveAndClose();

  var docFile = DriveApp.getFileById(doc.getId());
  docFile.moveTo(parentFolder);
  return docFile.getId();
}

// ============================================================================
// HELPER QUERY DATA & FORMATTING NOMOR SURAT
// ============================================================================

function getSettingsMap_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SETTINGS);
  var map = {};
  if (!sheet) return map;

  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    if (key) {
      map[key] = String(rows[i][1] === undefined ? '' : rows[i][1]).trim();
    }
  }
  return map;
}

function buildPublicConfig_(settings) {
  var rawPanggilan = settings.panggilan_options || 'Bapak,Ibu';
  var panggilanList = rawPanggilan
    .split(',')
    .map(function (s) { return s.trim(); })
    .filter(Boolean);

  var rawJenisSekolah = settings.jenis_sekolah_options || 'Sekolah,Madrasah';
  var jenisSekolahList = rawJenisSekolah
    .split(',')
    .map(function (s) { return s.trim(); })
    .filter(Boolean);

  return {
    system_enabled: String(settings.system_enabled || 'TRUE').toUpperCase() === 'TRUE',
    closed_message: settings.closed_message || '',
    max_generate_limit: Number(settings.max_generate_limit || 3),
    panggilan_options: panggilanList,
    jenis_sekolah_options: jenisSekolahList,
    program_title: settings.program_title || 'PPG Dalam Jabatan',
    batch_label: settings.batch_label || 'Batch 1 Tahun 2026',
    contact_helpdesk: settings.contact_helpdesk || 'fitk@apps.uinjkt.ac.id',
    signer_name: settings.signer_name || 'Nur Luthfi Rizqa Herianingtyas, M.Pd',
    signer_nip: settings.signer_nip || '199404012020122019',
  };
}

function getEffectivePad_(settings) {
  // Jika masih memakai prefix lama dan pad 4, otomatis gunakan 3 digit (001)
  if (
    settings.letter_number_prefix === 'B-404/F.1/PPG/KP.01.1/12/2026' &&
    String(settings.letter_number_pad || '') === '4'
  ) {
    return 3;
  }
  return Number(settings.letter_number_pad || 3);
}

function padNumber_(num, pad) {
  var padded = String(Number(num || 1));
  while (padded.length < pad) {
    padded = '0' + padded;
  }
  return padded;
}

function normalizeSeqFromStored_(storedSeq, settings) {
  var pad = getEffectivePad_(settings);
  var num = parseInt(String(storedSeq || '1'), 10);
  if (isNaN(num) || num < 1) num = 1;
  return padNumber_(num, pad);
}

function formatFullLetterNumber_(settings, seqNumber) {
  var prefix = settings.letter_number_prefix || 'B-404.';
  var suffix = settings.letter_number_suffix || '';

  // Dukungan otomatis bila Settings masih memakai format lama sebelum migrasi
  if (prefix === 'B-404/F.1/PPG/KP.01.1/12/2026') {
    prefix = 'B-404.';
    suffix = '/F.1/PPG/KP.01.1/12/2026';
  } else if (prefix === 'B-404.' && !suffix) {
    suffix = '/F.1/PPG/KP.01.1/12/2026';
  }

  return prefix + seqNumber + suffix;
}

function peekNextSeqNumber_(settings) {
  var current = Number(settings.letter_number_counter || 1);
  var pad = getEffectivePad_(settings);
  return padNumber_(current, pad);
}

function allocateNextSeqNumber_(settings) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SETTINGS);
  var current = Number(settings.letter_number_counter || 1);
  var pad = getEffectivePad_(settings);

  if (sheet) {
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === 'letter_number_counter') {
        sheet.getRange(i + 1, 2).setValue(current + 1);
        break;
      }
    }
  }

  return padNumber_(current, pad);
}

function findMasterStudent_(nomorAkun) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_MASTER);
  if (!sheet) return null;

  var rows = sheet.getDataRange().getDisplayValues();
  for (var i = 1; i < rows.length; i++) {
    var rowAccount = String(rows[i][1] || '').trim();
    if (rowAccount === nomorAkun) {
      return {
        nomor_akun: rowAccount,
        nik: String(rows[i][2] || '').trim(),
        nama_lengkap: String(rows[i][3] || '').trim(),
        bidang_studi: String(rows[i][4] || '').trim(),
        kelas_ppg: String(rows[i][5] || '').trim(),
      };
    }
  }
  return null;
}

function findSubmissionsByAccount_(nomorAkun) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SUBMISSIONS);
  if (!sheet) {
    return { count: 0, rows: [], latest: null };
  }

  var rows = sheet.getDataRange().getDisplayValues();
  var matches = [];
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim() === nomorAkun) {
      var dataObj = {};
      PERMOHONAN_HEADERS.forEach(function (header, idx) {
        dataObj[header] = rows[i][idx] || '';
      });
      dataObj.jumlah_generate = Number(dataObj.jumlah_generate || 0);
      matches.push({
        rowIndex: i + 1,
        data: dataObj,
      });
    }
  }

  return {
    count: matches.length,
    rows: matches,
    latest: matches.length > 0 ? matches[matches.length - 1] : null,
  };
}

function formatTanggalIndo_(dateObj) {
  var bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return (
    dateObj.getDate() +
    ' ' +
    bulan[dateObj.getMonth()] +
    ' ' +
    dateObj.getFullYear()
  );
}

function escapeRegex_(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
