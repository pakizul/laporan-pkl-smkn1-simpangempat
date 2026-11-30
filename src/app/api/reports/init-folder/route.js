import { NextResponse } from "next/server";
import { signPayload } from "@/lib/auth";
import { createReportFolder, generateNextReportId } from "@/lib/google";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const rl = checkRateLimit(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan pengiriman. Silakan coba lagi beberapa saat." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const namaGuru = String(body.namaGuru || "").trim();
    const tempatPkl = String(body.tempatPkl || "").trim();

    if (!namaGuru || !tempatPkl) {
      return NextResponse.json(
        { error: "Nama Guru Pembimbing dan Tempat PKL / Industri wajib diisi." },
        { status: 400 }
      );
    }

    const reportId = await generateNextReportId();
    const folder = await createReportFolder(reportId);

    const uploadSessionToken = signPayload({
      reportId,
      folderId: folder.folderId,
      folderUrl: folder.folderUrl,
      namaGuru,
      tempatPkl,
      exp: Date.now() + 20 * 60 * 1000,
    });

    return NextResponse.json({
      reportId,
      folderId: folder.folderId,
      folderUrl: folder.folderUrl,
      uploadSessionToken,
    });
  } catch (err) {
    console.error("init-folder error:", err);
    return NextResponse.json(
      { error: err.message || "Gagal menginisialisasi folder laporan di Google Drive." },
      { status: 500 }
    );
  }
}
