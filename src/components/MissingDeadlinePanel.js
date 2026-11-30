"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { MASTER_PEMBIMBING } from "@/data/masterPkl";

function isAfterDec5Wita() {
  try {
    const nowWita = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Makassar" })
    );
    const month = nowWita.getMonth() + 1; // 1-12 (12 = Desember)
    const day = nowWita.getDate();
    // Aktif otomatis mulai 5 Desember ke atas (atau Januari-Maret periode PKL berjalan)
    return (month === 12 && day >= 5) || month === 1 || month === 2 || month === 3;
  } catch {
    return false;
  }
}

export default function MissingDeadlinePanel({ reports = [], loading = false }) {
  const autoReached = isAfterDec5Wita();
  const [forceShow, setForceShow] = useState(false);

  const submittedGuruSet = new Set(
    reports.map((r) => String(r.namaGuru || "").trim().toLowerCase())
  );

  const missingPembimbing = MASTER_PEMBIMBING.filter(
    (g) => !submittedGuruSet.has(g.nama.trim().toLowerCase())
  );

  const showList = autoReached || forceShow;

  if (loading) return null;

  return (
    <div
      style={{
        background: autoReached && missingPembimbing.length > 0 ? "#FEF2F2" : "#FFF9E2",
        border: `1px solid ${
          autoReached && missingPembimbing.length > 0 ? "#FECACA" : "#F5D96B"
        }`,
        borderRadius: "18px",
        padding: "16px 20px",
        marginBottom: "22px",
        color: "#222B50",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13.5px" }}>
          {autoReached && missingPembimbing.length > 0 ? (
            <AlertTriangle size={20} color="#DC2626" style={{ flexShrink: 0 }} />
          ) : (
            <Clock size={20} color="#9A7400" style={{ flexShrink: 0 }} />
          )}
          <div>
            <strong>Batas Akhir Pengumpulan: 5 Desember 2026.</strong>{" "}
            {autoReached ? (
              missingPembimbing.length > 0 ? (
                <span style={{ color: "#B91C1C", fontWeight: 700 }}>
                  Sudah melewati batas 5 Desember — terdapat {missingPembimbing.length} petugas/pembimbing yang belum mengunggah laporan:
                </span>
              ) : (
                <span style={{ color: "#047857", fontWeight: 700 }}>
                  Seluruh guru pembimbing sudah mengumpulkan laporan!
                </span>
              )
            ) : (
              <span>
                Daftar petugas yang belum mengunggah laporan akan otomatis tampil mulai{" "}
                <strong>5 Desember</strong> (saat ini masih tersisa{" "}
                <strong>{missingPembimbing.length}</strong> dari {MASTER_PEMBIMBING.length} pembimbing).
              </span>
            )}
          </div>
        </div>

        {!autoReached && (
          <button
            type="button"
            onClick={() => setForceShow((v) => !v)}
            className="btn-outline"
            style={{ fontSize: "12px", padding: "7px 14px" }}
          >
            {forceShow ? "Sembunyikan Daftar" : `Lihat Daftar Belum Upload (${missingPembimbing.length})`}
          </button>
        )}
      </div>

      {showList && (
        <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: "1px dashed rgba(34,43,80,0.16)" }}>
          {missingPembimbing.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#047857", fontSize: "13px", fontWeight: 700 }}>
              <CheckCircle2 size={16} /> Semua 21 guru pembimbing telah mengirimkan laporan.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "10px",
              }}
            >
              {missingPembimbing.map((g, idx) => (
                <div
                  key={g.nama}
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #FECACA",
                    borderRadius: "12px",
                    padding: "10px 14px",
                    fontSize: "12.5px",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#1F2937" }}>
                    {idx + 1}. {g.nama}{" "}
                    <span className="badge-turquoise" style={{ fontSize: "10.5px", padding: "2px 8px" }}>
                      {g.jurusan}
                    </span>
                  </div>
                  <div style={{ color: "#5A6587", fontSize: "11.5px", marginTop: "4px" }}>
                    Lokasi binaan: {g.tempat.join(", ")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
