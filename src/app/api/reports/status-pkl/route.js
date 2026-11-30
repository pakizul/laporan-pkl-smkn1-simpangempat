import { NextResponse } from "next/server";
import { fetchAllReportsFromSheet } from "@/lib/google";

export async function GET() {
  try {
    const rows = await fetchAllReportsFromSheet();
    const entries = rows
      .map((r) => ({
        idLaporan: String(r[0] || "").trim(),
        waktuKirim: String(r[1] || "").trim(),
        namaGuru: String(r[2] || "").trim(),
        tempatPkl: String(r[3] || "").trim(),
        hasSeptember: Boolean(String(r[4] || "").trim()),
        hasOktober: Boolean(String(r[5] || "").trim()),
        hasNovember: Boolean(String(r[6] || "").trim()),
      }))
      .filter((item) => item.namaGuru || item.tempatPkl);

    return NextResponse.json({ entries });
  } catch (err) {
    console.error("status-pkl error:", err);
    return NextResponse.json(
      { error: "Gagal memuat status upload per tempat PKL." },
      { status: 500 }
    );
  }
}
