"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Database, HardDrive } from "lucide-react";
import AppShell from "@/components/AppShell";

export default function PengaturanPage() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.authenticated) router.push("/admin/login");
      });
  }, [router]);

  return (
    <AppShell isAdmin={true}>
      <div style={{ marginBottom: "22px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 800 }}>Pengaturan & Integrasi Sistem</h1>
        <p style={{ fontSize: "13.5px", color: "#5A6587", marginTop: "4px" }}>
          Arsitektur penyimpanan menggunakan Google Apps Script Web App terhubung ke Google Drive & Google Sheets.
        </p>
      </div>

      <div className="upload-grid-3">
        <div className="form-section" style={{ background: "#FFFFFF" }}>
          <HardDrive size={24} color="#209F9D" style={{ marginBottom: "10px" }} />
          <h3 style={{ fontSize: "16px", marginBottom: "6px" }}>Google Drive (Apps Script)</h3>
          <p style={{ fontSize: "13px", color: "#5A6587", lineHeight: 1.55 }}>
            Setiap laporan otomatis membuat subfolder <strong>ID-LAPORAN-XXX</strong> di dalam folder <code>LAPORAN KEGIATAN PKL</code>.
          </p>
        </div>

        <div className="form-section" style={{ background: "#FFFFFF" }}>
          <Database size={24} color="#209F9D" style={{ marginBottom: "10px" }} />
          <h3 style={{ fontSize: "16px", marginBottom: "6px" }}>Google Sheets (Tab Laporan)</h3>
          <p style={{ fontSize: "13px", color: "#5A6587", lineHeight: 1.55 }}>
            Satu baris baru (Kolom A–H) ditulis ke tab <strong>Laporan</strong> setelah ketiga foto SPPD 1–3 terverifikasi.
          </p>
        </div>

        <div className="form-section" style={{ background: "#FFFFFF" }}>
          <ShieldCheck size={24} color="#209F9D" style={{ marginBottom: "10px" }} />
          <h3 style={{ fontSize: "16px", marginBottom: "6px" }}>Keamanan & Sesi</h3>
          <p style={{ fontSize: "13px", color: "#5A6587", lineHeight: 1.55 }}>
            Komunikasi ke Apps Script dilindungi <code>SHARED_SECRET</code>, dan sesi admin memakai cookie <code>HttpOnly</code> bertanda tangan HMAC.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
