"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Printer, ArrowLeft } from "lucide-react";

export default function CetakLampiranPage() {
  const params = useParams();
  const router = useRouter();
  const idLaporan = decodeURIComponent(params?.idLaporan || "");

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/reports/list");
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const data = await res.json();
        const found = (data.reports || []).find(
          (r) => String(r.idLaporan).trim().toLowerCase() === idLaporan.trim().toLowerCase()
        );
        if (!found) {
          setError(`Data laporan ${idLaporan} tidak ditemukan.`);
        } else {
          setReport(found);
        }
      } catch (err) {
        setError(err.message || "Gagal memuat lampiran laporan.");
      } finally {
        setLoading(false);
      }
    }
    if (idLaporan) load();
  }, [idLaporan, router]);

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "#222B50" }}>
        Menyiapkan lembar cetak lampiran dokumentasi...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div style={{ maxWidth: "600px", margin: "40px auto", background: "#FFFFFF", padding: "24px", borderRadius: "20px" }}>
        <p style={{ color: "#B91C1C", fontWeight: 700, marginBottom: "16px" }}>{error || "Laporan tidak ditemukan."}</p>
        <button type="button" onClick={() => router.back()} className="btn-outline">
          <ArrowLeft size={16} /> Kembali
        </button>
      </div>
    );
  }

  const photos = [
    { num: 1, label: "Dokumentasi Kegiatan SPPD 1", id: report.sppd1Id },
    { num: 2, label: "Dokumentasi Kegiatan SPPD 2", id: report.sppd2Id },
    { num: 3, label: "Dokumentasi Kegiatan SPPD 3", id: report.sppd3Id },
  ];

  return (
    <div style={{ maxWidth: "820px", margin: "0 auto" }}>
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "16px",
          background: "#FFFFFF",
          padding: "14px 20px",
          borderRadius: "18px",
          boxShadow: "0 8px 24px rgba(34, 43, 80, 0.06)",
        }}
      >
        <button type="button" onClick={() => router.back()} className="btn-outline">
          <ArrowLeft size={16} /> Kembali
        </button>
        <div style={{ fontSize: "13px", color: "#5A6587", fontWeight: 600 }}>
          Pratinjau Cetak Lampiran Foto (Ukuran A4)
        </div>
        <button type="button" onClick={() => window.print()} className="btn-primary">
          <Printer size={16} /> Cetak / Simpan PDF
        </button>
      </div>

      <div
        className="print-sheet"
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          padding: "32px 36px",
          boxShadow: "0 12px 32px rgba(34, 43, 80, 0.08)",
          color: "#111827",
        }}
      >
        {/* Kop Surat Sekolah */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            borderBottom: "3px double #1F2937",
            paddingBottom: "14px",
            marginBottom: "20px",
          }}
        >
          <img
            src="/logos/logo-smkn1-simpangempat.png"
            alt="Logo SMKN 1 Simpang Empat"
            style={{ width: "64px", height: "64px", objectFit: "contain" }}
          />
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.04em" }}>
              PEMERINTAH PROVINSI KALIMANTAN SELATAN
            </div>
            <div style={{ fontSize: "13px", fontWeight: 700 }}>
              DINAS PENDIDIKAN DAN KEBUDAYAAN
            </div>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "#111827", marginTop: "2px" }}>
              SMK NEGERI 1 SIMPANG EMPAT
            </div>
            <div style={{ fontSize: "11.5px", color: "#4B5563", marginTop: "2px" }}>
              Kabupaten Banjar, Kalimantan Selatan • Lampiran Dokumentasi Kegiatan PKL
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginBottom: "18px" }}>
          <h1 style={{ fontSize: "16px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.03em" }}>
            Lampiran Foto Dokumentasi Kegiatan PKL
          </h1>
          <div style={{ fontSize: "12.5px", color: "#4B5563", marginTop: "3px" }}>
            Nomor Laporan: <strong>{report.idLaporan}</strong>
          </div>
        </div>

        {/* Identitas Laporan */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "13px",
            marginBottom: "20px",
          }}
        >
          <tbody>
            <tr>
              <td style={{ padding: "6px 8px", width: "210px", fontWeight: 700 }}>Nama Guru Pembimbing</td>
              <td style={{ padding: "6px 8px", width: "14px" }}>:</td>
              <td style={{ padding: "6px 8px", fontWeight: 600 }}>{report.namaGuru}</td>
            </tr>
            <tr>
              <td style={{ padding: "6px 8px", fontWeight: 700 }}>Tempat PKL / Industri</td>
              <td style={{ padding: "6px 8px" }}>:</td>
              <td style={{ padding: "6px 8px" }}>{report.tempatPkl}</td>
            </tr>
            <tr>
              <td style={{ padding: "6px 8px", fontWeight: 700 }}>Waktu Pengiriman Laporan</td>
              <td style={{ padding: "6px 8px" }}>:</td>
              <td style={{ padding: "6px 8px" }}>{report.waktuKirim}</td>
            </tr>
          </tbody>
        </table>

        {/* Grid 3 Foto Dokumentasi */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          {photos.map((p, idx) => (
            <div
              key={p.num}
              className="print-photo-card"
              style={{
                border: "1px solid #D1D5DB",
                borderRadius: "12px",
                padding: "12px",
                gridColumn: idx === 2 ? "1 / span 2" : "auto",
                maxWidth: idx === 2 ? "440px" : "100%",
                width: "100%",
                margin: idx === 2 ? "0 auto" : "0",
              }}
            >
              <div
                style={{
                  fontSize: "12.5px",
                  fontWeight: 700,
                  marginBottom: "8px",
                  textAlign: "center",
                  color: "#1F2937",
                }}
              >
                {p.label}
              </div>
              <div
                style={{
                  width: "100%",
                  aspectRatio: "4 / 3",
                  background: "#F9FAFB",
                  borderRadius: "8px",
                  overflow: "hidden",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {p.id ? (
                  <img
                    src={`/api/reports/photo/${p.id}`}
                    alt={p.label}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>Foto tidak tersedia</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Kolom Pengesahan */}
        <div
          style={{
            marginTop: "28px",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div style={{ width: "260px", textAlign: "center", fontSize: "12.5px" }}>
            <div>Simpang Empat, ........................ 2026</div>
            <div style={{ marginTop: "4px" }}>Guru Pembimbing PKL,</div>
            <div style={{ height: "64px" }} />
            <div style={{ fontWeight: 700, textDecoration: "underline" }}>{report.namaGuru}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
