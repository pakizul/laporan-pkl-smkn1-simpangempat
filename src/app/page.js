"use client";

import { useState } from "react";
import { UploadCloud, CheckCircle2, AlertCircle, Send, ImagePlus, Clock, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import PerTempatPklStatus from "@/components/PerTempatPklStatus";
import { MASTER_PEMBIMBING, ALL_TEMPAT_PKL } from "@/data/masterPkl";

const MAX_MB = 10;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const SPPD_MONTHS = {
  1: "September",
  2: "Oktober",
  3: "November",
};

async function preparePhotoForUpload(file) {
  // Kompres SEMUA foto yang dipilih (berapapun ukurannya) agar ukuran file lebih kecil
  // dan lebih ringan saat dikirim ke Google Drive / Apps Script
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // Iterasi kualitas agar hasil kompres selalu lebih kecil dari ukuran aslinya
        const qualities = [0.76, 0.65, 0.55];
        const tryQuality = (idx) => {
          const q = qualities[idx];
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                URL.revokeObjectURL(objectUrl);
                resolve(file);
                return;
              }
              if (blob.size < file.size || idx === qualities.length - 1) {
                URL.revokeObjectURL(objectUrl);
                if (blob.size >= file.size) {
                  resolve(file);
                  return;
                }
                const cleanBase = file.name.replace(/\.[^.]+$/, "");
                const compressedFile = new File([blob], `${cleanBase}-kompres.jpg`, {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
                return;
              }
              tryQuality(idx + 1);
            },
            "image/jpeg",
            q
          );
        };

        tryQuality(0);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export default function PublicReportFormPage() {
  const [selectedGuruOption, setSelectedGuruOption] = useState("");
  const [namaGuruManual, setNamaGuruManual] = useState("");

  const [selectedTempatOption, setSelectedTempatOption] = useState("");
  const [tempatPklManual, setTempatPklManual] = useState("");

  const [files, setFiles] = useState({ 1: null, 2: null, 3: null });
  const [previews, setPreviews] = useState({ 1: "", 2: "", 3: "" });

  const [isConfirmed, setIsConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [progressStep, setProgressStep] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successData, setSuccessData] = useState(null);
  const [statusRefreshKey, setStatusRefreshKey] = useState(0);

  const namaGuruFinal =
    selectedGuruOption === "__MANUAL__" ? namaGuruManual : selectedGuruOption;
  const tempatPklFinal =
    selectedTempatOption === "__MANUAL__" ? tempatPklManual : selectedTempatOption;

  const matchedGuru = MASTER_PEMBIMBING.find(
    (g) => g.nama.toLowerCase() === namaGuruFinal.trim().toLowerCase()
  );
  const suggestedTempat = matchedGuru ? matchedGuru.tempat : ALL_TEMPAT_PKL;

  function handleGuruSelectChange(val) {
    setSelectedGuruOption(val);
    if (val && val !== "__MANUAL__") {
      const guruObj = MASTER_PEMBIMBING.find((g) => g.nama === val);
      if (guruObj && guruObj.tempat.length === 1) {
        setSelectedTempatOption(guruObj.tempat[0]);
        setTempatPklManual("");
      } else {
        setSelectedTempatOption("");
        setTempatPklManual("");
      }
    }
  }

  function handleFileChange(slot, e) {
    setErrorMsg("");
    setSuccessData(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const bulanLabel = SPPD_MONTHS[slot];

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg(`Foto SPPD Bulan ${bulanLabel} harus berformat JPG/JPEG, PNG, atau WEBP.`);
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrorMsg(`Ukuran foto SPPD Bulan ${bulanLabel} melebihi batas maksimal ${MAX_MB} MB.`);
      return;
    }

    if (previews[slot]) URL.revokeObjectURL(previews[slot]);
    setFiles((prev) => ({ ...prev, [slot]: file }));
    setPreviews((prev) => ({ ...prev, [slot]: URL.createObjectURL(file) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessData(null);

    if (!namaGuruFinal.trim() || !tempatPklFinal.trim()) {
      setErrorMsg("Harap pilih atau isi Nama Guru Pembimbing dan Tempat PKL / Industri.");
      return;
    }
    if (!files[1] || !files[2] || !files[3]) {
      setErrorMsg(
        "Ketiga foto dokumentasi (SPPD Bulan September, Oktober, dan November) wajib diunggah."
      );
      return;
    }
    if (!isConfirmed) {
      setErrorMsg("Harap centang konfirmasi bahwa data dan foto yang Anda masukkan sudah benar.");
      return;
    }

    setSubmitting(true);
    let sessionToken = "";

    try {
      setProgressStep("1/5 Membuat folder laporan di Google Drive...");
      const initRes = await fetch("/api/reports/init-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaGuru: namaGuruFinal.trim(),
          tempatPkl: tempatPklFinal.trim(),
        }),
      });
      const initJson = await initRes.json();
      if (!initRes.ok) throw new Error(initJson.error || "Gagal membuat folder laporan.");
      sessionToken = initJson.uploadSessionToken;

      const proofs = [];
      for (const slot of [1, 2, 3]) {
        const bulanLabel = SPPD_MONTHS[slot];
        setProgressStep(`${slot + 1}/5 Menyiapkan & mengunggah SPPD Bulan ${bulanLabel}...`);
        const readyFile = await preparePhotoForUpload(files[slot]);
        const fd = new FormData();
        fd.append("uploadSessionToken", sessionToken);
        fd.append("slot", String(slot));
        fd.append("file", readyFile);

        const upRes = await fetch("/api/reports/upload-photo", {
          method: "POST",
          body: fd,
        });
        const upJson = await upRes.json();
        if (!upRes.ok) {
          throw new Error(upJson.error || `Gagal mengunggah foto SPPD Bulan ${bulanLabel}.`);
        }
        proofs.push(upJson.proofToken);
      }

      setProgressStep("5/5 Menyimpan data laporan ke Google Sheets...");
      const finRes = await fetch("/api/reports/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadSessionToken: sessionToken,
          proofs,
        }),
      });
      const finJson = await finRes.json();
      if (!finRes.ok) throw new Error(finJson.error || "Gagal menyimpan ke Google Sheets.");

      setSuccessData(finJson);
      setStatusRefreshKey((k) => k + 1);
      setSelectedGuruOption("");
      setNamaGuruManual("");
      setSelectedTempatOption("");
      setTempatPklManual("");
      setFiles({ 1: null, 2: null, 3: null });
      setPreviews({ 1: "", 2: "", 3: "" });
      setIsConfirmed(false);
    } catch (err) {
      if (sessionToken) {
        await fetch("/api/reports/finalize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uploadSessionToken: sessionToken, rollback: true }),
        }).catch(() => {});
      }
      setErrorMsg(err.message || "Terjadi kesalahan saat mengirim laporan.");
    } finally {
      setSubmitting(false);
      setProgressStep("");
    }
  }

  return (
    <AppShell isAdmin={false}>
      <section className="hero-showcase">
        <div>
          <span className="hero-quote-chip">
            <Sparkles size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: "5px" }} />
            PORTAL DOKUMENTASI PKL SMKN 1 SIMPANG EMPAT
          </span>
          <h1 className="hero-headline">
            Laporan Kegiatan PKL Guru Pembimbing
          </h1>
          <blockquote className="hero-quote-text">
            &ldquo;Langkah kecil pembimbingan di dunia industri hari ini adalah jembatan besar menuju masa depan gemilang siswa kita.&rdquo;
          </blockquote>
          <p style={{ color: "#44547D", fontSize: "13.5px", margin: 0 }}>
            Lengkapi identitas pembimbing & lokasi PKL, lalu unggah foto dokumentasi <strong>SPPD Bulan September, Oktober, dan November</strong> (maksimal {MAX_MB} MB per foto). Semua foto akan otomatis dikompres lebih kecil saat dikirim agar lebih cepat dan ringan.
          </p>
        </div>

        <div className="hero-visual-panel">
          <div className="hero-floating-card">
            <div style={{ fontSize: "11px", color: "#2578F4", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Periode SPPD Wajib
            </div>
            <div style={{ fontSize: "14px", marginTop: "3px" }}>
              September • Oktober • November
            </div>
          </div>

          <div className="hero-floating-card" style={{ marginTop: "12px", background: "#FBFBFD" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1A2442" }}>
              <Clock size={16} color="#1D5FD1" />
              <span>Batas Akhir Pengumpulan: <strong>5 Desember</strong></span>
            </div>
          </div>
        </div>
      </section>

      <div
        style={{
          background: "#FFF6CC",
          border: "1.5px solid #F2CE49",
          borderRadius: "20px",
          padding: "13px 18px",
          marginBottom: "22px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "#1D2847",
          fontSize: "13.5px",
        }}
      >
        <Clock size={19} color="#9E7600" style={{ flexShrink: 0 }} />
        <div>
          <strong>Ketentuan Batas Waktu:</strong> Pengumpulan laporan kegiatan PKL paling lambat tanggal{" "}
          <strong>5 Desember</strong>. Petugas yang belum mengumpulkan laporan melewati tanggal 5 Desember akan tercatat otomatis pada sistem monitoring admin.
        </div>
      </div>

      {errorMsg && (
        <div
          style={{
            background: "#FFF0F0",
            border: "1px solid #FBC4C4",
            borderRadius: "18px",
            padding: "14px 18px",
            marginBottom: "20px",
            color: "#B42318",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13.5px",
            fontWeight: 600,
          }}
        >
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <section className="form-section">
          <span className="section-tag">BAGIAN 01</span>
          <h2 style={{ fontSize: "17px", marginBottom: "16px", color: "#17213E" }}>
            Identitas Pembimbing & Lokasi Industri
          </h2>

          <div className="form-grid-2">
            <div className="input-group">
              <label htmlFor="namaGuruSelect">Nama Guru Pembimbing *</label>
              <select
                id="namaGuruSelect"
                className="input-rounded"
                value={selectedGuruOption}
                onChange={(e) => handleGuruSelectChange(e.target.value)}
                required
              >
                <option value="">-- Pilih Nama Guru Pembimbing --</option>
                {MASTER_PEMBIMBING.map((g) => (
                  <option key={g.nama} value={g.nama}>
                    {g.nama} ({g.jurusan})
                  </option>
                ))}
                <option value="__MANUAL__">Lainnya (Ketik Nama Manual)...</option>
              </select>

              {selectedGuruOption === "__MANUAL__" && (
                <input
                  type="text"
                  className="input-rounded"
                  style={{ marginTop: "10px" }}
                  placeholder="Ketik nama lengkap guru pembimbing..."
                  value={namaGuruManual}
                  onChange={(e) => setNamaGuruManual(e.target.value)}
                  required
                />
              )}
            </div>

            <div className="input-group">
              <label htmlFor="tempatPklSelect">Tempat PKL / Industri *</label>
              <select
                id="tempatPklSelect"
                className="input-rounded"
                value={selectedTempatOption}
                onChange={(e) => setSelectedTempatOption(e.target.value)}
                required
              >
                <option value="">-- Pilih Tempat PKL / Industri --</option>
                {suggestedTempat.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value="__MANUAL__">Lainnya (Ketik Nama Tempat Manual)...</option>
              </select>

              {selectedTempatOption === "__MANUAL__" && (
                <input
                  type="text"
                  className="input-rounded"
                  style={{ marginTop: "10px" }}
                  placeholder="Ketik nama perusahaan / instansi / bengkel..."
                  value={tempatPklManual}
                  onChange={(e) => setTempatPklManual(e.target.value)}
                  required
                />
              )}
            </div>
          </div>
        </section>

        <section className="blue-cluster-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "10px", marginBottom: "18px" }}>
            <div>
              <span className="clip-badge">BAGIAN 02 • WAJIB 3 BULAN</span>
              <h2 style={{ fontSize: "19px", margin: 0, color: "#FBFBFD" }}>
                Dokumentasi Kegiatan SPPD per Bulan
              </h2>
              <p style={{ fontSize: "13px", color: "#DCEBFF", margin: "4px 0 0" }}>
                Format: JPG, JPEG, PNG, atau WEBP • Maksimal {MAX_MB} MB per foto (September, Oktober, November).
              </p>
            </div>
          </div>

          <div className="upload-grid-3">
            {[1, 2, 3].map((slot) => {
              const bulanLabel = SPPD_MONTHS[slot];
              return (
                <div key={slot} className="upload-card">
                  <span className="clip-badge">BULAN {bulanLabel.toUpperCase()}</span>
                  <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "10px", color: "#17213E" }}>
                    Dokumentasi Kegiatan - SPPD Bulan {bulanLabel} *
                  </div>
                  <div className="preview-box">
                    {previews[slot] ? (
                      <img src={previews[slot]} alt={`Preview Dokumentasi Kegiatan - SPPD Bulan ${bulanLabel}`} />
                    ) : (
                      <div style={{ color: "#4A5A82", fontSize: "12.5px", padding: "12px" }}>
                        <ImagePlus size={28} style={{ margin: "0 auto 6px", color: "#2578F4" }} />
                        Belum ada foto Dokumentasi Kegiatan - SPPD Bulan {bulanLabel}
                      </div>
                    )}
                  </div>

                  <label className="btn-outline" style={{ width: "100%", justifyContent: "center" }}>
                    <UploadCloud size={15} />
                    <span>{files[slot] ? "Ganti Foto" : `Pilih Foto SPPD ${bulanLabel}`}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleFileChange(slot, e)}
                      style={{ display: "none" }}
                    />
                  </label>

                  {files[slot] && (
                    <div style={{ fontSize: "11.5px", color: "#4A5A82", marginTop: "8px" }}>
                      {files[slot].name} ({(files[slot].size / 1024 / 1024).toFixed(2)} MB)
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Konfirmasi Data + Tombol Kirim + Feedback Terkirim berdekatan */}
        <div
          style={{
            background: "#EBF1FA",
            padding: "18px 22px",
            borderRadius: "22px",
            border: "1px solid #D5E1F4",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <label
              htmlFor="confirmDataCheckbox"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "13.5px",
                fontWeight: 700,
                color: "#17213E",
                cursor: "pointer",
                flex: "1 1 320px",
              }}
            >
              <input
                id="confirmDataCheckbox"
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                style={{ width: "18px", height: "18px", accentColor: "#2578F4", cursor: "pointer" }}
              />
              <span>Apakah data yang Anda masukkan sudah benar? (Konfirmasi kebenaran identitas & foto SPPD)</span>
            </label>

            <button type="submit" disabled={submitting} className="btn-primary">
              <Send size={16} />
              <span>{submitting ? progressStep || "Mengirim..." : "Kirim Laporan PKL"}</span>
            </button>
          </div>

          {successData && (
            <div
              style={{
                marginTop: "14px",
                background: "#E7F9F0",
                border: "1px solid #9AE6C0",
                borderRadius: "16px",
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <CheckCircle2 size={24} color="#0F9D58" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: "14.5px", color: "#0B5D36" }}>
                    Data Laporan Berhasil Terkirim!
                  </div>
                  <div style={{ fontSize: "12.5px", color: "#0E7444", marginTop: "2px" }}>
                    No. Laporan: <strong>{successData.reportId}</strong> • Dikirim: {successData.waktuKirim}
                  </div>
                </div>
              </div>
              <span className="badge-turquoise">Sukses Terkirim</span>
            </div>
          )}
        </div>
      </form>

      <PerTempatPklStatus refreshTrigger={statusRefreshKey} />
    </AppShell>
  );
}
