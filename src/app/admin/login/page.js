"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, AlertCircle } from "lucide-react";
import AppShell from "@/components/AppShell";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login gagal.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell isAdmin={false}>
      <div style={{ maxWidth: "440px", margin: "32px auto" }}>
        <div className="form-section" style={{ background: "#FFFFFF", boxShadow: "0 12px 32px rgba(34,43,80,0.06)" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "#E8F7F7", color: "#209F9D", display: "grid", placeItems: "center", marginBottom: "16px" }}>
            <Lock size={22} />
          </div>
          <h1 style={{ fontSize: "22px", fontWeight: 800 }}>Login Administrator</h1>
          <p style={{ fontSize: "13.5px", color: "#5A6587", marginTop: "4px", marginBottom: "20px" }}>
            Masuk untuk memantau rekap laporan kegiatan PKL dan arsip dokumentasi SPPD.
          </p>

          {error && (
            <div style={{ background: "#FEF2F2", color: "#B91C1C", padding: "12px 14px", borderRadius: "12px", fontSize: "13px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="input-group" style={{ marginBottom: "18px" }}>
              <label htmlFor="adminPass">Password Admin</label>
              <input
                id="adminPass"
                type="password"
                className="input-rounded"
                placeholder="Masukkan password admin..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
              <span>{loading ? "Memverifikasi..." : "Masuk ke Dashboard"}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
