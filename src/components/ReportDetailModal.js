"use client";

import Link from "next/link";
import { ExternalLink, X, FolderOpen, Calendar, User, Building2, Printer } from "lucide-react";

export default function ReportDetailModal({ report, onClose }) {
  if (!report) return null;

  const photos = [
    { label: "Dokumentasi Kegiatan - SPPD Bulan September", id: report.sppd1Id, url: report.sppd1Url },
    { label: "Dokumentasi Kegiatan - SPPD Bulan Oktober", id: report.sppd2Id, url: report.sppd2Url },
    { label: "Dokumentasi Kegiatan - SPPD Bulan November", id: report.sppd3Id, url: report.sppd3Url },
  ];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(18, 34, 68, 0.56)",
        display: "grid",
        placeItems: "center",
        padding: "16px",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#FBFBFD",
          borderRadius: "26px",
          maxWidth: "860px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "28px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "10px", flexWrap: "wrap" }}>
          <div>
            <span className="badge-turquoise">{report.idLaporan}</span>
            <h2 style={{ fontSize: "20px", marginTop: "8px", color: "#17213E" }}>Detail Laporan Kegiatan PKL</h2>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Link
              href={`/cetak-lampiran/${encodeURIComponent(report.idLaporan)}`}
              target="_blank"
              className="btn-yellow"
            >
              <Printer size={16} /> Cetak Lampiran Foto
            </Link>
            <button type="button" onClick={onClose} className="btn-outline">
              <X size={16} /> Tutup
            </button>
          </div>
        </div>

        <div className="form-grid-2" style={{ marginBottom: "22px" }}>
          <div className="form-section" style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#4A5A82" }}>
              <User size={15} /> Nama Guru Pembimbing
            </div>
            <div style={{ fontWeight: 700, fontSize: "15px", marginTop: "4px", color: "#17213E" }}>{report.namaGuru}</div>
          </div>

          <div className="form-section" style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#4A5A82" }}>
              <Building2 size={15} /> Tempat PKL / Industri
            </div>
            <div style={{ fontWeight: 700, fontSize: "15px", marginTop: "4px", color: "#17213E" }}>{report.tempatPkl}</div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#4A5A82" }}>
            <Calendar size={15} /> Dikirim pada: <strong>{report.waktuKirim}</strong>
          </div>
          {report.folderUrl && (
            <a href={report.folderUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <FolderOpen size={16} /> Buka Folder Google Drive
            </a>
          )}
        </div>

        <div className="upload-grid-3">
          {photos.map((p) => (
            <div key={p.label} className="upload-card">
              <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "10px", color: "#17213E" }}>{p.label}</div>
              <div className="preview-box">
                {p.id ? (
                  <img src={`/api/reports/photo/${p.id}`} alt={p.label} />
                ) : (
                  <span style={{ fontSize: "12px", color: "#4A5A82" }}>Tidak ada preview</span>
                )}
              </div>
              {p.url && (
                <a href={p.url} target="_blank" rel="noreferrer" className="btn-outline" style={{ width: "100%", justifyContent: "center" }}>
                  <ExternalLink size={14} /> Buka File Asli
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
