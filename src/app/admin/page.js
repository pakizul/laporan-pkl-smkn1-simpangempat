"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Camera,
  Users,
  Building2,
  Eye,
  FolderOpen,
  ArrowUpRight,
  Trash2,
  Printer,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ReportDetailModal from "@/components/ReportDetailModal";
import MissingDeadlinePanel from "@/components/MissingDeadlinePanel";

export default function AdminDashboardPage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/reports/list");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      setReports(data.reports || []);
      setLoading(false);
    }
    load();
  }, [router]);

  async function handleDelete(report) {
    const ok = window.confirm(
      `Hapus data laporan ${report.idLaporan} (${report.namaGuru} — ${report.tempatPkl})?`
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

  const filtered = reports.filter(
    (r) =>
      r.namaGuru.toLowerCase().includes(search.toLowerCase()) ||
      r.tempatPkl.toLowerCase().includes(search.toLowerCase()) ||
      r.idLaporan.toLowerCase().includes(search.toLowerCase())
  );

  const totalLaporan = reports.length;
  const totalFoto = reports.length * 3;
  const uniqueGuru = new Set(reports.map((r) => r.namaGuru.trim())).size;
  const uniqueTempat = new Set(reports.map((r) => r.tempatPkl.trim())).size;

  const guruCounts = Object.entries(
    reports.reduce((acc, r) => {
      acc[r.namaGuru] = (acc[r.namaGuru] || 0) + 1;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const maxBar = Math.max(1, ...guruCounts.map((g) => g[1]));

  return (
    <AppShell isAdmin={true} searchValue={search} onSearchChange={setSearch}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: 800 }}>Dashboard Laporan PKL</h1>
          <p style={{ fontSize: "13.5px", color: "#5A6587", marginTop: "4px" }}>
            Ringkasan real-time laporan kegiatan guru pembimbing SMKN 1 Simpang Empat.
          </p>
        </div>
        <Link href="/data-laporan" className="btn-primary">
          <span>Lihat Semua Data</span>
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <MissingDeadlinePanel reports={reports} loading={loading} />

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div style={{ fontSize: "12.5px", color: "#5A6587", fontWeight: 600 }}>Total Laporan</div>
            <div style={{ fontSize: "26px", fontWeight: 800, marginTop: "4px" }}>{totalLaporan}</div>
          </div>
          <div className="stat-icon"><FileText size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <div style={{ fontSize: "12.5px", color: "#5A6587", fontWeight: 600 }}>Dokumentasi Foto</div>
            <div style={{ fontSize: "26px", fontWeight: 800, marginTop: "4px" }}>{totalFoto}</div>
          </div>
          <div className="stat-icon" style={{ background: "#FFF9E2", color: "#B48600" }}><Camera size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <div style={{ fontSize: "12.5px", color: "#5A6587", fontWeight: 600 }}>Guru Pembimbing</div>
            <div style={{ fontSize: "26px", fontWeight: 800, marginTop: "4px" }}>{uniqueGuru}</div>
          </div>
          <div className="stat-icon"><Users size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <div style={{ fontSize: "12.5px", color: "#5A6587", fontWeight: 600 }}>Tempat PKL / Industri</div>
            <div style={{ fontSize: "26px", fontWeight: 800, marginTop: "4px" }}>{uniqueTempat}</div>
          </div>
          <div className="stat-icon" style={{ background: "#FFF9E2", color: "#B48600" }}><Building2 size={22} /></div>
        </div>
      </div>

      {guruCounts.length > 0 && (
        <div className="form-section" style={{ background: "#FFFFFF", marginBottom: "28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 800 }}>Distribusi Laporan per Pembimbing</h2>
            <span className="badge-yellow">Top {guruCounts.length} Pembimbing Aktif</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${guruCounts.length}, 1fr)`, gap: "14px", alignItems: "end", height: "150px", paddingTop: "16px" }}>
            {guruCounts.map(([nama, count], idx) => (
              <div key={nama} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                <span style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>{count}</span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: "46px",
                    height: `${Math.max(20, (count / maxBar) * 100)}%`,
                    background: idx === 0 ? "#F5D96B" : "#D6F2F2",
                    borderRadius: "12px",
                  }}
                />
                <span style={{ fontSize: "11px", color: "#5A6587", marginTop: "8px", textAlign: "center", maxWidth: "85px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={nama}>
                  {nama.split(",")[0]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 800 }}>Laporan Terbaru</h2>
          <Link href="/data-laporan" style={{ fontSize: "13px", fontWeight: 700, color: "#209F9D", textDecoration: "none" }}>
            Tampilkan semua &rsaquo;
          </Link>
        </div>

        <div className="table-wrap">
          <table className="clean-table">
            <thead>
              <tr>
                <th>ID Laporan</th>
                <th>Waktu Kirim</th>
                <th>Guru Pembimbing</th>
                <th>Tempat PKL</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "24px" }}>Memuat data laporan...</td></tr>
              ) : filtered.slice(0, 6).length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "24px", color: "#5A6587" }}>Belum ada data laporan ditemukan.</td></tr>
              ) : (
                filtered.slice(0, 6).map((r) => (
                  <tr key={r.idLaporan}>
                    <td><span className="badge-turquoise">{r.idLaporan}</span></td>
                    <td style={{ color: "#5A6587" }}>{r.waktuKirim}</td>
                    <td style={{ fontWeight: 700 }}>{r.namaGuru}</td>
                    <td>{r.tempatPkl}</td>
                    <td>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        <button type="button" onClick={() => setSelectedReport(r)} className="btn-outline" style={{ padding: "7px 11px", fontSize: "12px" }}>
                          <Eye size={14} /> Detail
                        </button>
                        <Link
                          href={`/cetak-lampiran/${encodeURIComponent(r.idLaporan)}`}
                          target="_blank"
                          className="btn-primary"
                          style={{ padding: "7px 11px", fontSize: "12px" }}
                        >
                          <Printer size={14} /> Cetak
                        </Link>
                        {r.folderUrl && (
                          <a href={r.folderUrl} target="_blank" rel="noreferrer" className="btn-yellow" style={{ padding: "7px 11px", fontSize: "12px" }}>
                            <FolderOpen size={14} /> Drive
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
                            padding: "7px 11px",
                            fontSize: "12px",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <Trash2 size={14} />
                          <span>{deletingId === r.idLaporan ? "..." : "Hapus"}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </AppShell>
  );
}
