import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteReportEntry } from "@/lib/google";

function extractDriveId(url) {
  const match = String(url || "").match(/[-\w]{25,}/);
  return match ? match[0] : "";
}

export async function POST(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Akses ditolak. Silakan login admin." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const idLaporan = String(body.idLaporan || "").trim();
    const folderId = String(body.folderId || extractDriveId(body.folderUrl) || "").trim();

    if (!idLaporan) {
      return NextResponse.json({ error: "ID Laporan wajib disertakan." }, { status: 400 });
    }

    await deleteReportEntry({ idLaporan, folderId });
    return NextResponse.json({ success: true, idLaporan });
  } catch (err) {
    console.error("delete report error:", err);
    return NextResponse.json(
      { error: err.message || "Gagal menghapus data laporan." },
      { status: 500 }
    );
  }
}
