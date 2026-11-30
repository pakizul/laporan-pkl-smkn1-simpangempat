"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, FolderOpen, ExternalLink, Trash2, Printer } from "lucide-react";
import AppShell from "@/components/AppShell";
import ReportDetailModal from "@/components/ReportDetailModal";
import MissingDeadlinePanel from "@/components/MissingDeadlinePanel";

export default function DataLaporanPage() {
  const [reports, setReports] = useState([]);
  const [searchGuru, setSearchGuru] = useState("");
  const [searchTempat, setSearchTempat] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const router = useRouter();

  async function loadReports() {
    setLoading(true);
    const res = await fetch("/api/reports/list");
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    const data = await res.json();
    setReports(data.reports || []);
    setLoading(false);
  }

  useEffect(() => {
    loadReports();
  }, [router]);

  async function handleDelete(report) {
    const ok = window.confirm(
      `Hapus data laporan ${report.idLaporan} (${report.namaGuru} — ${report.tempatPkl})? Baris di Google Sheets dan folder di Google Drive akan dihapus.`
    );
    if (!ok) return;

    setDeletingId(report.idLaporan);
    try {
      const res = await fetch("/api/reports/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idLaporan: report.idLaporan,
          folderUrl: report.folderUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus data.");
      setReports((prev) => prev.filter((item) => item.idLaporan !== report.idLaporan));
      if (selectedReport?.idLaporan === report.idLaporan) {
        setSelectedReport(null);
      }
    } catch (err) {
      alert(err.message || "Terjadi kesalahan saat menghapus data.");
    } finally {
      setDeletingId("");
    }
  }

  const bulanLabels = ["September", "Oktober", "November"];
  const filtered = reports.filter(
    (r) =>
      r.namaGuru.toLowerCase().includes(searchGuru.toLowerCase()) &&
      r.tempatPkl.toLowerCase().includes(searchTempat.toLowerCase())
  );

  return (
    <AppShell isAdmin={true}>
      <div style={{ marginBottom: "18px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 800 }}>Seluruh Data Laporan PKL</h1>
        <p style={{ fontSize: "13.5px", color: "#5A6587", marginTop: "4px" }}>
          Filter laporan berdasarkan nama guru pembimbing atau tempat PKL/industri, cetak lampiran foto, atau hapus data yang tidak valid.
        </p>
      </div>

      <MissingDeadlinePanel reports={reports} loading={loading} />

      <div className="form-grid-2" style={{ marginBottom: "20px" }}>
        <input
          className="input-rounded"
          placeholder="Cari nama guru pembimbing..."
          value={searchGuru}
          onChange={(e) => setSearchGuru(e.target.value)}
        />
        <input
          className="input-rounded"
          placeholder="Cari nama tempat PKL / industri..."
          value={searchTempat}
          onChange={(e) => setSearchTempat(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table className="clean-table">
          <thead>
            <tr>
              <th>No. Laporan</th>
              <th>Waktu Kirim</th>
              <th>Nama Guru Pembimbing</th>
              <th>Tempat PKL / Industri</th>
              <th>Dokumentasi SPPD</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "24px" }}>Memuat seluruh laporan...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "24px", color: "#5A6587" }}>Tidak ada data yang cocok dengan filter.</td></tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.idLaporan}>
                  <td><span className="badge-turquoise">{r.idLaporan}</span></td>
                  <td style={{ color: "#5A6587", fontSize: "12.5px" }}>{r.waktuKirim}</td>
                  <td style={{ fontWeight: 700 }}>{r.namaGuru}</td>
                  <td>{r.tempatPkl}</td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {[r.sppd1Url, r.sppd2Url, r.sppd3Url].map((u, idx) =>
                        u ? (
                          <a key={idx} href={u} target="_blank" rel="noreferrer" className="btn-outline" style={{ padding: "5px 10px", fontSize: "12px" }}>
                            {bulanLabels[idx]} <ExternalLink size={12} />
                          </a>
                        ) : null
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <button type="button" onClick={() => setSelectedReport(r)} className="btn-outline" style={{ padding: "8px 12px", fontSize: "12px" }}>
                        <Eye size={14} /> Preview
                      </button>
                      <Link
                        href={`/cetak-lampiran/${encodeURIComponent(r.idLaporan)}`}
                        target="_blank"
                        className="btn-primary"
                        style={{ padding: "8px 12px", fontSize: "12px" }}
                      >
                        <Printer size={14} /> Cetak
                      </Link>
                      {r.folderUrl && (
                        <a href={r.folderUrl} target="_blank" rel="noreferrer" className="btn-yellow" style={{ padding: "8px 12px", fontSize: "12px" }}>
                          <FolderOpen size={14} /> Folder
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        disabled={deletingId === r.idLaporan}
                        style={{
                          background: "#FEF2F2",
                          color: "#DC2626",
                          border: "1px solid #FECACA",
                          borderRadius: "9999px",
                          padding: "8px 12px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Trash2 size={14} />
                        <span>{deletingId === r.idLaporan ? "Menghapus..." : "Hapus"}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </AppShell>
  );
}
