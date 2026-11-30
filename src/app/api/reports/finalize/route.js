import { NextResponse } from "next/server";
import { verifySignedPayload } from "@/lib/auth";
import {
  verifyPhotoInFolder,
  appendReportRow,
  deleteDriveFileQuietly,
} from "@/lib/google";

export async function POST(request) {
  let folderIdToCleanup = null;
  try {
    const body = await request.json();
    const { uploadSessionToken, proofs, rollback } = body;

    const session = verifySignedPayload(uploadSessionToken);
    if (!session || !session.folderId || !session.reportId) {
      return NextResponse.json({ error: "Sesi laporan tidak valid." }, { status: 401 });
    }
    folderIdToCleanup = session.folderId;

    if (rollback) {
      await deleteDriveFileQuietly(session.folderId);
      return NextResponse.json({ rolledBack: true });
    }

    if (!Array.isArray(proofs) || proofs.length !== 3) {
      await deleteDriveFileQuietly(session.folderId);
      return NextResponse.json(
        { error: "Ketiga bukti foto SPPD (1, 2, dan 3) wajib lengkap." },
        { status: 400 }
      );
    }

    const verifiedLinks = {};

    for (const slot of [1, 2, 3]) {
      const proof = verifySignedPayload(proofs[slot - 1]);
      if (
        !proof ||
        proof.slot !== slot ||
        proof.folderId !== session.folderId ||
        proof.reportId !== session.reportId
      ) {
        await deleteDriveFileQuietly(session.folderId);
        return NextResponse.json(
          { error: `Validasi bukti foto SPPD ${slot} gagal. Laporan dibatalkan.` },
          { status: 400 }
        );
      }

      const existsInFolder = await verifyPhotoInFolder({
        fileId: proof.fileId,
        folderId: session.folderId,
      });

      if (!existsInFolder) {
        await deleteDriveFileQuietly(session.folderId);
        return NextResponse.json(
          { error: `File SPPD ${slot} tidak terverifikasi di folder laporan.` },
          { status: 400 }
        );
      }

      verifiedLinks[slot] = proof.webViewLink;
    }

    const waktuKirim =
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date()) + " WITA";

    await appendReportRow([
      session.reportId,
      waktuKirim,
      session.namaGuru,
      session.tempatPkl,
      verifiedLinks[1],
      verifiedLinks[2],
      verifiedLinks[3],
      session.folderUrl,
    ]);

    return NextResponse.json({
      success: true,
      reportId: session.reportId,
      waktuKirim,
      folderUrl: session.folderUrl,
    });
  } catch (err) {
    console.error("finalize error:", err);
    if (folderIdToCleanup) {
      await deleteDriveFileQuietly(folderIdToCleanup);
    }
    return NextResponse.json(
      { error: err.message || "Gagal menyimpan data laporan ke Google Sheets." },
      { status: 500 }
    );
  }
}
