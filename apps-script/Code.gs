/**
 * Google Apps Script Backend — Generator Surat Izin Mengajar & Perekaman UKIN PPG
 * FITK UIN Syarif Hidayatullah Jakarta
 *
 * Struktur Sheet wajib di Google Spreadsheet:
 * 1. Master_Mahasiswa : No. | Nomor Akun | Nama Lengkap | Bidang Studi | Kelas
 * 2. Permohonan_Surat : (lihat PERMOHONAN_HEADERS di bawah) -> 1 baris per Nomor Akun (Overwrite/Timpa)
 * 3. Settings         : key | value | description (seluruh konfigurasi tanpa laman admin)
 */

var SHEET_MASTER = 'Master_Mahasiswa';
var SHEET_SUBMISSIONS = 'Permohonan_Surat';
var SHEET_SETTINGS = 'Settings';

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
];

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
      return handleLookup_(nomorAkun);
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

function handleLookup_(nomorAkun) {
  var cleanAccount = String(nomorAkun || '').trim();
  if (!cleanAccount) {
    return jsonResponse_({ ok: false, message: 'Nomor Akun wajib diisi.' });
  }

  var settings = getSettingsMap_();
  var maxLimit = Number(settings.max_generate_limit || 3);

  var student = findMasterStudent_(cleanAccount);
  if (!student) {
    return jsonResponse_({
      ok: false,
      message: 'Nomor Akun tidak terdaftar pada data PPG FITK UIN Jakarta Batch 1 2026.',
    });
  }

  var existing = findSubmissionRow_(cleanAccount);
  var used = existing ? Number(existing.data.jumlah_generate || 0) : 0;

  return jsonResponse_({
    ok: true,
    data: {
      student: student,
      quota: {
        used: used,
        max: maxLimit,
        remaining: Math.max(0, maxLimit - used),
        is_locked: used >= maxLimit,
      },
      submission: existing ? existing.data : null,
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
  var student = findMasterStudent_(cleanAccount);
  if (!student) {
    return jsonResponse_({ ok: false, message: 'Nomor Akun tidak valid.' });
  }

  var maxLimit = Number(settings.max_generate_limit || 3);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var subSheet = ensureSubmissionsSheet_(ss);
  var existing = findSubmissionRow_(cleanAccount);

  var currentUsed = existing ? Number(existing.data.jumlah_generate || 0) : 0;
  if (currentUsed >= maxLimit) {
    return jsonResponse_({
      ok: false,
      message: 'Batas maksimal pembuatan/edit surat (' + maxLimit + ' kali) telah tercapai.',
    });
  }

  // Nomor surat: pakai nomor lama saat edit jika reuse_letter_number_on_edit = TRUE
  var reuseNumber =
    String(settings.reuse_letter_number_on_edit || 'TRUE').toUpperCase() === 'TRUE';
  var nomorSurat =
    existing && reuseNumber && existing.data.nomor_surat
      ? String(existing.data.nomor_surat)
      : allocateNextLetterNumber_(settings);

  var prefix = settings.letter_number_prefix || 'B-404/F.1/PPG/KP.01.1/12/2026';
  var nomorSuratFull = prefix + ' ' + nomorSurat;
  var tanggalSurat = formatTanggalIndo_(new Date());

  // Generate Google Docs -> PDF -> Simpan di Drive -> Hapus temp Doc
  var pdfResult = generatePdfLetter_({
    settings: settings,
    student: student,
    payload: payload,
    nomorSurat: nomorSurat,
    nomorSuratFull: nomorSuratFull,
    tanggalSurat: tanggalSurat,
    oldDriveFileId: existing ? existing.data.drive_file_id : '',
  });

  // Kirim email ke alamat tujuan dengan lampiran PDF
  var emailStatus = sendLetterEmail_({
    settings: settings,
    student: student,
    payload: payload,
    nomorSuratFull: nomorSuratFull,
    tanggalSurat: tanggalSurat,
    pdfBlob: pdfResult.pdfBlob,
    pdfUrl: pdfResult.pdfUrl,
  });

  var nextUsed = currentUsed + 1;
  var nowIso = new Date().toISOString();
  var createdAt = existing ? existing.data.created_at || nowIso : nowIso;

  var rowObject = {
    nomor_akun: student.nomor_akun,
    nama_lengkap: student.nama_lengkap,
    bidang_studi: student.bidang_studi,
    kelas_ppg: student.kelas_ppg,
    email: String(payload.email || '').trim(),
    nomor_surat: nomorSurat,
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
  };

  var rowValues = PERMOHONAN_HEADERS.map(function (key) {
    return rowObject[key];
  });

  // Mekanisme TIMPA (Overwrite) jika baris sudah ada, atau tambah 1 baris jika baru
  if (existing) {
    subSheet
      .getRange(existing.rowIndex, 1, 1, rowValues.length)
      .setValues([rowValues]);
  } else {
    subSheet.appendRow(rowValues);
  }

  return jsonResponse_({
    ok: true,
    message: 'Surat berhasil digenerate dan dikirim ke email ' + rowObject.email,
    data: {
      nomor_surat_full: nomorSuratFull,
      nomor_surat: nomorSurat,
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

function generatePdfLetter_(opts) {
  var settings = opts.settings;
  var student = opts.student;
  var payload = opts.payload;
  var templateId = settings.template_doc_id;
  var folderId = settings.output_folder_id;

  if (!templateId || !folderId) {
    throw new Error('template_doc_id atau output_folder_id belum diisi pada sheet Settings.');
  }

  var outputFolder = DriveApp.getFolderById(folderId);
  var tempName =
    'TEMP_' + student.nomor_akun + '_' + new Date().getTime();
  var copyFile = DriveApp.getFileById(templateId).makeCopy(tempName, outputFolder);
  var doc = DocumentApp.openById(copyFile.getId());
  var body = doc.getBody();

  var replacements = {
    '{{Nomor Surat}}': opts.nomorSurat,
    '{{Tanggal Surat}}': opts.tanggalSurat,
    '{{Panggilan}}': payload.panggilan || '',
    '{{Nama Kepala Sekolah}}': payload.nama_kepala_sekolah || '',
    '{{Nama Sekolah}}': payload.nama_sekolah || '',
    '{{Nama Lengkap}}': student.nama_lengkap,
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

  // Sisipkan QR Code verifikasi pada placeholder {{QR Code}}
  var qrContent =
    'SURAT IZIN UKIN PPG FITK UIN JAKARTA | No: ' +
    opts.nomorSuratFull +
    ' | NIM: ' +
    student.nomor_akun +
    ' | Nama: ' +
    student.nama_lengkap +
    ' | Sekolah: ' +
    (payload.nama_sekolah || '');
  insertQrCodeImage_(body, '{{QR Code}}', qrContent);

  doc.saveAndClose();

  var pdfName =
    'Surat_Izin_UKIN_' +
    student.nomor_akun +
    '_' +
    student.nama_lengkap.replace(/[^a-zA-Z0-9]+/g, '_') +
    '.pdf';
  var pdfBlob = copyFile.getAs(MimeType.PDF).setName(pdfName);
  var pdfFile = outputFolder.createFile(pdfBlob);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  // Hapus file Google Docs sementara
  copyFile.setTrashed(true);

  // Hapus file PDF lama jika overwrite_drive_file = TRUE
  var overwriteDrive =
    String(settings.overwrite_drive_file || 'TRUE').toUpperCase() === 'TRUE';
  if (overwriteDrive && opts.oldDriveFileId) {
    try {
      DriveApp.getFileById(opts.oldDriveFileId).setTrashed(true);
    } catch (ignoreErr) {}
  }

  return {
    fileId: pdfFile.getId(),
    pdfUrl: pdfFile.getUrl(),
    pdfBlob: pdfBlob,
  };
}

function insertQrCodeImage_(body, tag, qrText) {
  var found = body.findText(escapeRegex_(tag));
  if (!found) return;

  var textEl = found.getElement().asText();
  var parent = textEl.getParent();
  textEl.setText('');

  try {
    var qrUrl =
      'https://quickchart.io/qr?size=140&margin=1&text=' +
      encodeURIComponent(qrText);
    var response = UrlFetchApp.fetch(qrUrl, { muteHttpExceptions: true });
    if (response.getResponseCode() === 200) {
      var imgBlob = response.getBlob().setName('qr.png');
      var inserted = parent.asParagraph().insertInlineImage(0, imgBlob);
      inserted.setWidth(78);
      inserted.setHeight(78);
      return;
    }
  } catch (err) {}

  textEl.setText('[Terverifikasi: ' + qrText + ']');
}

function sendLetterEmail_(opts) {
  var settings = opts.settings;
  var student = opts.student;
  var payload = opts.payload;

  var subjectTemplate =
    settings.email_subject_template ||
    '[FITK UIN Jakarta] Surat Permohonan Izin Mengajar UKIN PPG - {{Nama Lengkap}}';
  var subject = subjectTemplate
    .replace('{{Nama Lengkap}}', student.nama_lengkap)
    .replace('{{Nomor Akun}}', student.nomor_akun);

  var htmlBody =
    '<div style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6;">' +
    '<h3 style="color: #0b4a7d; margin-bottom: 8px;">Surat Permohonan Izin Mengajar &amp; Perekaman UKIN PPG</h3>' +
    '<p>Assalamu\'alaikum warahmatullahi wabarakatuh,</p>' +
    '<p>Berikut terlampir surat resmi permohonan izin mengajar dan perekaman video pembelajaran Uji Kinerja (UKIN) PPG Dalam Jabatan Tahun 2026 FITK UIN Syarif Hidayatullah Jakarta:</p>' +
    '<table style="border-collapse: collapse; margin: 12px 0; font-size: 14px;">' +
    '<tr><td style="padding: 4px 12px 4px 0; color: #64748b;">Nomor Surat</td><td><strong>' + opts.nomorSuratFull + '</strong></td></tr>' +
    '<tr><td style="padding: 4px 12px 4px 0; color: #64748b;">Nama Mahasiswa</td><td>' + student.nama_lengkap + '</td></tr>' +
    '<tr><td style="padding: 4px 12px 4px 0; color: #64748b;">Nomor Akun / NIM</td><td>' + student.nomor_akun + '</td></tr>' +
    '<tr><td style="padding: 4px 12px 4px 0; color: #64748b;">Sekolah Tujuan</td><td>' + (payload.nama_sekolah || '') + '</td></tr>' +
    '<tr><td style="padding: 4px 12px 4px 0; color: #64748b;">Waktu Pelaksanaan</td><td>' + (payload.hari_tanggal_pelaksanaan || '') + ' (' + (payload.pukul_mulai || '') + ' - ' + (payload.pukul_selesai || '') + ' WIB)</td></tr>' +
    '</table>' +
    '<p>Anda juga dapat mengunduh arsip PDF melalui tautan berikut: <a href="' + opts.pdfUrl + '">Buka File PDF di Google Drive</a>.</p>' +
    '<p style="font-size: 12px; color: #64748b; margin-top: 20px;">Wassalamu\'alaikum warahmatullahi wabarakatuh.<br/>Program PPG FITK UIN Syarif Hidayatullah Jakarta</p>' +
    '</div>';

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

  return {
    system_enabled: String(settings.system_enabled || 'TRUE').toUpperCase() === 'TRUE',
    closed_message: settings.closed_message || '',
    max_generate_limit: Number(settings.max_generate_limit || 3),
    letter_number_prefix:
      settings.letter_number_prefix || 'B-404/F.1/PPG/KP.01.1/12/2026',
    panggilan_options: panggilanList,
    program_title: settings.program_title || 'PPG Dalam Jabatan',
    batch_label: settings.batch_label || 'Batch 1 Tahun 2026',
    contact_helpdesk: settings.contact_helpdesk || 'fitk@apps.uinjkt.ac.id',
    signer_name: settings.signer_name || 'Nur Luthfi Rizqa Herianingtyas, M.Pd',
    signer_nip: settings.signer_nip || '199404012020122019',
  };
}

function allocateNextLetterNumber_(settings) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SETTINGS);
  var current = Number(settings.letter_number_counter || 1);
  var pad = Number(settings.letter_number_pad || 4);
  var suffix = settings.letter_number_suffix || '';

  // Naikkan counter di sheet Settings
  if (sheet) {
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === 'letter_number_counter') {
        sheet.getRange(i + 1, 2).setValue(current + 1);
        break;
      }
    }
  }

  var padded = String(current);
  while (padded.length < pad) {
    padded = '0' + padded;
  }
  return padded + suffix;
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
        nama_lengkap: String(rows[i][2] || '').trim(),
        bidang_studi: String(rows[i][3] || '').trim(),
        kelas_ppg: String(rows[i][4] || '').trim(),
      };
    }
  }
  return null;
}

function findSubmissionRow_(nomorAkun) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SUBMISSIONS);
  if (!sheet) return null;

  var rows = sheet.getDataRange().getDisplayValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim() === nomorAkun) {
      var dataObj = {};
      PERMOHONAN_HEADERS.forEach(function (header, idx) {
        dataObj[header] = rows[i][idx] || '';
      });
      dataObj.jumlah_generate = Number(dataObj.jumlah_generate || 0);
      return {
        rowIndex: i + 1,
        data: dataObj,
      };
    }
  }
  return null;
}

function ensureSubmissionsSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_SUBMISSIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_SUBMISSIONS);
    sheet.appendRow(PERMOHONAN_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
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
