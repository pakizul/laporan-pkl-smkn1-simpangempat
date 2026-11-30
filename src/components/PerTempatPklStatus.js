"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, Clock, RefreshCw, Search, Building2 } from "lucide-react";
import { MASTER_PEMBIMBING } from "@/data/masterPkl";

function normalize(str) {
  return String(str || "").trim().toLowerCase();
}

export default function PerTempatPklStatus({ refreshTrigger = 0 }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL"); // ALL | SUDAH | BELUM

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reports/status-pkl", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.entries)) {
        setEntries(data.entries);
      }
    } catch {
      // Abaikan error sementara jika jaringan sedang sibuk
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus, refreshTrigger]);

  // Bangun daftar pasangan (Petugas / Guru Pembimbing x Tempat PKL) dari data master
  const masterPairs = [];
  MASTER_PEMBIMBING.forEach((guru) => {
    (guru.tempat || []).forEach((tempat) => {
      masterPairs.push({
        namaGuru: guru.nama,
        jurusan: guru.jurusan,
        tempatPkl: tempat,
      });
    });
  });

  // Cocokkan dengan entri yang sudah masuk di Google Sheets
  const enrichedRows = masterPairs.map((pair, idx) => {
    const matched = entries.find(
      (e) =>
        normalize(e.namaGuru) === normalize(pair.namaGuru) &&
        normalize(e.tempatPkl) === normalize(pair.tempatPkl)
    );
    return {
      id: `${idx}-${pair.namaGuru}-${pair.tempatPkl}`,
      namaGuru: pair.namaGuru,
      jurusan: pair.jurusan,
      tempatPkl: pair.tempatPkl,
      sudahUpload: Boolean(matched),
      idLaporan: matched?.idLaporan || "",
      waktuKirim: matched?.waktuKirim || "",
    };
  });

  // Sertakan juga laporan input manual/baru yang belum ada di daftar master
  entries.forEach((e, idx) => {
    const alreadyInMaster = enrichedRows.some(
      (r) =>
        normalize(r.namaGuru) === normalize(e.namaGuru) &&
        normalize(r.tempatPkl) === normalize(e.tempatPkl)
    );
    if (!alreadyInMaster) {
      enrichedRows.push({
        id: `custom-${idx}-${e.idLaporan}`,
        namaGuru: e.namaGuru,
        jurusan: "Tambahan",
        tempatPkl: e.tempatPkl,
        sudahUpload: true,
        idLaporan: e.idLaporan,
        waktuKirim: e.waktuKirim,
      });
    }
  });

  const sudahCount = enrichedRows.filter((r) => r.sudahUpload).length;
  const belumCount = enrichedRows.length - sudahCount;

  const filteredRows = enrichedRows.filter((r) => {
    const q = normalize(query);
    const matchText =
      !q ||
      normalize(r.tempatPkl).includes(q) ||
      normalize(r.namaGuru).includes(q) ||
      normalize(r.jurusan).includes(q);
    const matchStatus =
      filterStatus === "ALL" ||
      (filterStatus === "SUDAH" && r.sudahUpload) ||
      (filterStatus === "BELUM" && !r.sudahUpload);
    return matchText && matchStatus;
  });

  return (
    <section className="form-section" style={{ marginTop: "24px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "14px",
        }}
      >
        <div>
          <span className="section-tag">MONITORING STATUS TERKIRIM</span>
          <h2 style={{ fontSize: "18px", margin: "2px 0 4px", color: "#17213E" }}>
            Status Upload Petugas per Tempat PKL
          </h2>
          <p style={{ fontSize: "13px", color: "#4A5A82", margin: 0 }}>
            Cek apakah laporan dan dokumentasi SPPD per tempat PKL sudah sukses terkirim atau belum.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStatus}
          className="btn-outline"
          style={{ padding: "8px 14px", fontSize: "12.5px" }}
        >
          <RefreshCw size={14} />
          <span>Perbarui Status</span>
        </button>
      </div>

      {/* Ringkasan & Filter */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setFilterStatus("ALL")}
            className={filterStatus === "ALL" ? "btn-primary" : "btn-outline"}
            style={{ padding: "7px 14px", fontSize: "12px" }}
          >
            Semua ({enrichedRows.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("SUDAH")}
            className={filterStatus === "SUDAH" ? "btn-primary" : "btn-outline"}
            style={{ padding: "7px 14px", fontSize: "12px" }}
          >
            Sudah Terkirim ({sudahCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("BELUM")}
            className={filterStatus === "BELUM" ? "btn-yellow" : "btn-outline"}
            style={{ padding: "7px 14px", fontSize: "12px" }}
          >
            Belum Upload ({belumCount})
          </button>
        </div>

        <div style={{ position: "relative", minWidth: "240px", flex: "1 1 260px", maxWidth: "360px" }}>
          <Search
            size={15}
            color="#4A5A82"
            style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)" }}
          />
          <input
            type="text"
            className="input-rounded"
            style={{ paddingLeft: "36px", paddingTop: "8px", paddingBottom: "8px", fontSize: "13px" }}
            placeholder="Cari tempat PKL atau nama petugas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrap">
        <table className="clean-table">
          <thead>
            <tr>
              <th>Tempat PKL / Industri</th>
              <th>Petugas / Guru Pembimbing</th>
              <th>Status Upload</th>
              <th>Keterangan Waktu / ID</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", padding: "20px", color: "#4A5A82" }}>
                  Memuat status upload per tempat PKL...
                </td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", padding: "20px", color: "#4A5A82" }}>
                  Tidak ada data tempat PKL atau petugas yang sesuai pencarian.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.id}>
                  <td style={{ fontWeight: 700, color: "#17213E" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Building2 size={14} color="#2578F4" />
                      {row.tempatPkl}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: "#1D2847" }}>{row.namaGuru}</div>
                    <span className="badge-turquoise" style={{ fontSize: "10.5px", padding: "2px 8px", marginTop: "3px" }}>
                      {row.jurusan}
                    </span>
                  </td>
                  <td>
                    {row.sudahUpload ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          background: "#E7F9F0",
                          color: "#0B5D36",
                          border: "1px solid #9AE6C0",
                          borderRadius: "9999px",
                          padding: "4px 11px",
                          fontSize: "12px",
                          fontWeight: 800,
                        }}
                      >
                        <CheckCircle2 size={14} /> Sudah Terkirim
                      </span>
                    ) : (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          background: "#FFF6CC",
                          color: "#8A6500",
                          border: "1px solid #F2CE49",
                          borderRadius: "9999px",
                          padding: "4px 11px",
                          fontSize: "12px",
                          fontWeight: 800,
                        }}
                      >
                        <Clock size={14} /> Belum Upload
                      </span>
                    )}
                  </td>
                  <td style={{ fontSize: "12.5px", color: "#4A5A82" }}>
                    {row.sudahUpload ? (
                      <div>
                        <strong>{row.idLaporan}</strong>
                        {row.waktuKirim ? ` • ${row.waktuKirim}` : ""}
                      </div>
                    ) : (
                      <span>Menunggu pengiriman dokumen (Batas 5 Desember)</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
