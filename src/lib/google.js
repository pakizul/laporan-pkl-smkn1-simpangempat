function getAppsScriptConfig() {
  const url = process.env.APPS_SCRIPT_WEB_APP_URL;
  const secret = process.env.APPS_SCRIPT_SHARED_SECRET || "";
  if (!url) {
    throw new Error("APPS_SCRIPT_WEB_APP_URL belum dikonfigurasi di Environment Variables.");
  }
  return { url, secret };
}

async function callAppsScript(action, payload = {}) {
  const { url, secret } = getAppsScriptConfig();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      secret,
      ...payload,
    }),
    cache: "no-store",
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Respons Google Apps Script tidak valid: ${text.slice(0, 200)}`);
  }

  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Gagal menjalankan aksi ${action} di Google Apps Script.`);
  }

  return data;
}

export async function generateNextReportId() {
  const data = await callAppsScript("peekNextReportId");
  return data.reportId;
}

export async function createReportFolder(reportId) {
  const data = await callAppsScript("createReportFolder", { reportId });
  return {
    folderId: data.folderId,
    folderUrl: data.folderUrl,
  };
}

export async function uploadPhotoToFolder({ folderId, fileName, mimeType, buffer }) {
  const base64Data = Buffer.from(buffer).toString("base64");
  const data = await callAppsScript("uploadPhoto", {
    folderId,
    fileName,
    mimeType,
    base64Data,
  });

  return {
    fileId: data.fileId,
    fileName: data.fileName || fileName,
    webViewLink: data.webViewLink,
  };
}

export async function deleteDriveFileQuietly(fileOrFolderId) {
  if (!fileOrFolderId) return;
  try {
    await callAppsScript("deleteItem", { fileId: fileOrFolderId });
  } catch {
    // Abaikan error pembersihan rollback
  }
}

export async function verifyPhotoInFolder({ fileId, folderId }) {
  const data = await callAppsScript("verifyPhoto", { fileId, folderId });
  return Boolean(data.valid);
}

export async function appendReportRow(rowValues) {
  await callAppsScript("appendReport", { rowValues });
}

export async function fetchAllReportsFromSheet() {
  const data = await callAppsScript("listReports");
  return data.rows || [];
}

export async function deleteReportEntry({ idLaporan, folderId }) {
  const data = await callAppsScript("deleteReportRow", { idLaporan, folderId });
  return Boolean(data.deleted);
}

export async function fetchPhotoBinary(fileId) {
  const data = await callAppsScript("getPhotoBase64", { fileId });
  return {
    mimeType: data.mimeType || "image/jpeg",
    buffer: Buffer.from(data.base64Data || "", "base64"),
  };
}
