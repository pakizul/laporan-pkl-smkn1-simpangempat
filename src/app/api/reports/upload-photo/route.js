import { NextResponse } from "next/server";
import { verifySignedPayload, signPayload } from "@/lib/auth";
import { uploadPhotoToFolder } from "@/lib/google";

const ALLOWED_MIMES = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request) {
  try {
    const formData = await request.formData();
    const uploadSessionToken = formData.get("uploadSessionToken");
    const slot = Number(formData.get("slot"));
    const file = formData.get("file");

    const session = verifySignedPayload(uploadSessionToken);
    if (!session || !session.folderId || !session.reportId) {
      return NextResponse.json(
        { error: "Sesi upload tidak valid atau kedaluwarsa." },
        { status: 401 }
      );
    }

    if (![1, 2, 3].includes(slot)) {
      return NextResponse.json({ error: "Slot SPPD tidak valid (harus 1, 2, atau 3)." }, { status: 400 });
    }

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: `File foto SPPD ${slot} belum dipilih.` }, { status: 400 });
    }

    const ext = ALLOWED_MIMES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format foto harus JPG/JPEG, PNG, atau WEBP." },
        { status: 400 }
      );
    }

    const maxMb = Number(process.env.MAX_PHOTO_MB || 10);
    const maxBytes = maxMb * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `Ukuran foto SPPD ${slot} melebihi batas maksimal ${maxMb} MB.` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `SPPD-${slot}.${ext}`;

    const uploaded = await uploadPhotoToFolder({
      folderId: session.folderId,
      fileName,
      mimeType: file.type,
      buffer,
    });

    const proofToken = signPayload({
      reportId: session.reportId,
      folderId: session.folderId,
      slot,
      fileId: uploaded.fileId,
      webViewLink: uploaded.webViewLink,
      exp: Date.now() + 20 * 60 * 1000,
    });

    return NextResponse.json({
      slot,
      fileId: uploaded.fileId,
      webViewLink: uploaded.webViewLink,
      proofToken,
    });
  } catch (err) {
    console.error("upload-photo error:", err);
    return NextResponse.json(
      { error: err.message || "Gagal mengunggah foto ke Google Drive." },
      { status: 500 }
    );
  }
}
