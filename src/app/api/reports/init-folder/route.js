import { NextResponse } from "next/server";
import { verifySignedPayload, signPayload } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { generateNextReportId, createReportFolder } from "@/lib/google";

export async function POST(request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const rl = checkRateLimit(`init:${ip}`, 12, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan. Silakan coba beberapa menit lagi." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const namaGuru = String(body.namaGuru || "").trim();
    const tempatPkl = String(body.tempatPkl || "").trim();
    const captchaToken = body.captchaToken;
    const captchaAnswer = Number(body.captchaAnswer);

    if (!namaGuru || namaGuru.length < 3 || !tempatPkl || tempatPkl.length < 2) {
      return NextResponse.json(
        { error: "Nama guru pembimbing dan tempat PKL wajib diisi dengan lengkap." },
        { status: 400 }
      );
    }

    const captchaData = verifySignedPayload(captchaToken);
    if (!captchaData || captchaData.answer !== captchaAnswer) {
      return NextResponse.json(
        { error: "Jawaban verifikasi CAPTCHA salah atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    const reportId = await generateNextReportId();
    const { folderId, folderUrl } = await createReportFolder(reportId);

    const uploadSessionToken = signPayload({
      reportId,
      folderId,
      folderUrl,
      namaGuru,
      tempatPkl,
      exp: Date.now() + 20 * 60 * 1000,
    });

    return NextResponse.json({
      reportId,
      folderId,
      folderUrl,
      uploadSessionToken,
    });
  } catch (err) {
    console.error("init-folder error:", err);
    return NextResponse.json(
      { error: err.message || "Gagal menyiapkan folder laporan di Google Drive." },
      { status: 500 }
    );
  }
}
