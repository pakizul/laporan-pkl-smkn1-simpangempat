import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { fetchPhotoBinary } from "@/lib/google";

export async function GET(_request, { params }) {
  if (!isAdminAuthenticated()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { fileId } = params;
  if (!fileId || !/^[a-zA-Z0-9_-]+$/.test(fileId)) {
    return new NextResponse("Invalid file ID", { status: 400 });
  }

  try {
    const { mimeType, buffer } = await fetchPhotoBinary(fileId);
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new NextResponse("Foto tidak ditemukan", { status: 404 });
  }
}
