const SHARED_SECRET = "GANTI_DENGAN_SECRET_YANG_SAMA_DENGAN_ENV";
const SHEET_NAME = "Laporan";
const ROOT_FOLDER_NAME = "LAPORAN KEGIATAN PKL";

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (!SHARED_SECRET || body.secret !== SHARED_SECRET) {
      return jsonResponse({ ok: false, error: "Unauthorized secret" });
    }

    const action = body.action;
    if (action === "peekNextReportId") {
      return jsonResponse({ ok: true, reportId: getNextReportId_() });
    }
    if (action === "createReportFolder") {
      const folder = getOrCreateSubfolder_(body.reportId);
      return jsonResponse({
        ok: true,
        folderId: folder.getId(),
        folderUrl: folder.getUrl(),
      });
    }
    if (action === "uploadPhoto") {
      const folder = DriveApp.getFolderById(body.folderId);
      const bytes = Utilities.base64Decode(body.base64Data);
      const blob = Utilities.newBlob(bytes, body.mimeType || "image/jpeg", body.fileName);
      const file = folder.createFile(blob);
      return jsonResponse({
        ok: true,
        fileId: file.getId(),
        fileName: file.getName(),
        webViewLink: file.getUrl(),
      });
    }
    if (action === "verifyPhoto") {
      const file = DriveApp.getFileById(body.fileId);
      if (file.isTrashed()) return jsonResponse({ ok: true, valid: false });
      const parents = file.getParents();
      while (parents.hasNext()) {
        const p = parents.next();
        if (p.getId() === body.folderId) {
          return jsonResponse({ ok: true, valid: true });
        }
      }
      return jsonResponse({ ok: true, valid: false });
    }
    if (action === "appendReport") {
      const sheet = getReportSheet_();
      sheet.appendRow(body.rowValues);
      return jsonResponse({ ok: true });
    }
    if (action === "listReports") {
      const sheet = getReportSheet_();
      const lastRow = sheet.getLastRow();
      if (lastRow < 2) return jsonResponse({ ok: true, rows: [] });
      const values = sheet.getRange(2, 1, lastRow - 1, 8).getDisplayValues();
      return jsonResponse({ ok: true, rows: values });
    }
    if (action === "deleteReportRow") {
      const sheet = getReportSheet_();
      const targetId = String(body.idLaporan || "").trim();
      const lastRow = sheet.getLastRow();
      let deleted = false;
      if (lastRow >= 2 && targetId) {
        const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
        for (let i = ids.length - 1; i >= 0; i--) {
          if (String(ids[i][0] || "").trim() === targetId) {
            sheet.deleteRow(i + 2);
            deleted = true;
          }
        }
      }
      if (body.folderId) {
        try {
          const folder = DriveApp.getFolderById(body.folderId);
          folder.setTrashed(true);
        } catch (folderErr) {
          // Abaikan jika folder tidak ditemukan atau sudah terhapus
        }
      }
      return jsonResponse({ ok: true, deleted });
    }
    if (action === "getPhotoBase64") {
      const file = DriveApp.getFileById(body.fileId);
      const blob = file.getBlob();
      return jsonResponse({
        ok: true,
        mimeType: blob.getContentType(),
        base64Data: Utilities.base64Encode(blob.getBytes()),
      });
    }
    if (action === "deleteItem") {
      const item = DriveApp.getFileById(body.fileId);
      item.setTrashed(true);
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function getReportSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "ID Laporan",
      "Waktu Kirim",
      "Nama Guru Pembimbing",
      "Tempat PKL / Industri",
      "Foto SPPD 1",
      "Foto SPPD 2",
      "Foto SPPD 3",
      "Folder Dokumentasi",
    ]);
  }
  return sheet;
}

function getRootFolder_() {
  const folders = DriveApp.getFoldersByName(ROOT_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(ROOT_FOLDER_NAME);
}

function getOrCreateSubfolder_(reportId) {
  const root = getRootFolder_();
  const existing = root.getFoldersByName(reportId);
  if (existing.hasNext()) {
    return existing.next();
  }
  return root.createFolder(reportId);
}

function getNextReportId_() {
  const sheet = getReportSheet_();
  const lastRow = sheet.getLastRow();
  let maxNum = 0;
  if (lastRow >= 2) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    for (let i = 0; i < ids.length; i++) {
      const m = String(ids[i][0] || "").match(/ID-LAPORAN-(\d+)/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
  }
  const nextStr = ("000" + (maxNum + 1)).slice(-3);
  return "ID-LAPORAN-" + nextStr;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
