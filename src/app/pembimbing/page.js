"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { MASTER_PEMBIMBING } from "@/data/masterPkl";

export default function PembimbingDirectoryPage() {
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.authenticated) router.push("/admin/login");
      });
  }, [router]);

  const filtered = MASTER_PEMBIMBING.filter(
    (item) =>
      item.nama.toLowerCase().includes(search.toLowerCase()) ||
      item.tempat.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AppShell isAdmin={true} searchValue={search} onSearchChange={setSearch} searchPlaceholder="Cari guru atau industri binaan...">
      <div style={{ marginBottom: "22px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 800 }}>Daftar Guru Pembimbing PKL 2026/2027</h1>
        <p style={{ fontSize: "13.5px", color: "#5A6587", marginTop: "4px" }}>
          Data master 21 guru pembimbing dan 52 tempat PKL/industri lintas kompetensi TKR, TKJ, dan DKV.
        </p>
      </div>

      <div className="table-wrap">
        <table className="clean-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Guru Pembimbing</th>
              <th>Kompetensi</th>
              <th>Tempat PKL / Industri Binaan</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((g, idx) => (
              <tr key={g.nama}>
                <td>{idx + 1}</td>
                <td style={{ fontWeight: 700 }}>{g.nama}</td>
                <td><span className="badge-turquoise">{g.jurusan}</span></td>
                <td>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {g.tempat.map((t) => (
                      <span key={t} className="badge-yellow">{t}</span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
