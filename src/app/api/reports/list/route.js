import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { fetchAllReportsFromSheet } from "@/lib/google";

function extractDriveFileId(url) {
  const match = String(url || "").match(/[-\w]{25,}/);
  return match ? match[0] : "";
}

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Akses ditolak. Silakan login admin." }, { status: 401 });
  }

  try {
    const rawRows = await fetchAllReportsFromSheet();

    const rows = rawRows.map((r, idx) => ({
      rowNumber: idx + 2,
      idLaporan: r[0] || "",
      waktuKirim: r[1] || "",
      namaGuru: r[2] || "",
      tempatPkl: r[3] || "",
      sppd1Url: r[4] || "",
      sppd2Url: r[5] || "",
      sppd3Url: r[6] || "",
      sppd1Id: extractDriveFileId(r[4]),
      sppd2Id: extractDriveFileId(r[5]),
      sppd3Id: extractDriveFileId(r[6]),
      folderUrl: r[7] || "",
    }));

    return NextResponse.json({ reports: rows.reverse() });
  } catch (err) {
    console.error("list error:", err);
    return NextResponse.json(
      { error: err.message || "Gagal memuat data laporan dari Google Sheets." },
      { status: 500 }
    );
  }
}
