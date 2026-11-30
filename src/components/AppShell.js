"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus2,
  FolderKanban,
  Users,
  Settings,
  LogOut,
  ShieldCheck,
  Search,
} from "lucide-react";
import SchoolLogosFooter from "./SchoolLogosFooter";

export default function AppShell({
  children,
  isAdmin = false,
  searchValue = "",
  onSearchChange = null,
  searchPlaceholder = "Cari nama guru atau tempat PKL...",
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <div>
          <div className="brand-box">
            <img
              src="/logos/logo-smkn1-simpangempat.png"
              alt="Logo SMKN 1 Simpang Empat"
              className="brand-logo"
            />
            <div>
              <div className="brand-title">Laporan PKL</div>
              <div className="brand-sub">SMKN 1 Simpang Empat</div>
            </div>
          </div>

          <nav className="nav-list">
            {isAdmin && (
              <Link
                href="/admin"
                className={`nav-item ${pathname === "/admin" ? "active" : ""}`}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </Link>
            )}

            <Link
              href="/"
              className={`nav-item ${pathname === "/" ? "active" : ""}`}
            >
              <FilePlus2 size={18} />
              <span>Form Laporan</span>
            </Link>

            {isAdmin && (
              <>
                <Link
                  href="/data-laporan"
                  className={`nav-item ${pathname === "/data-laporan" ? "active" : ""}`}
                >
                  <FolderKanban size={18} />
                  <span>Data Laporan</span>
                </Link>
                <Link
                  href="/pembimbing"
                  className={`nav-item ${pathname === "/pembimbing" ? "active" : ""}`}
                >
                  <Users size={18} />
                  <span>Guru Pembimbing</span>
                </Link>
                <Link
                  href="/pengaturan"
                  className={`nav-item ${pathname === "/pengaturan" ? "active" : ""}`}
                >
                  <Settings size={18} />
                  <span>Pengaturan</span>
                </Link>
                <button type="button" onClick={handleLogout} className="nav-item">
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </>
            )}

            {!isAdmin && (
              <Link
                href="/admin/login"
                className={`nav-item ${pathname === "/admin/login" ? "active" : ""}`}
              >
                <ShieldCheck size={18} />
                <span>Login Admin</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="sidebar-card">
          <div className="sidebar-card-title">Arsip Apps Script</div>
          <div className="sidebar-card-desc">
            Setiap laporan otomatis membuat folder ID tersendiri di Google Drive & tercatat di Google Sheets.
          </div>
          {isAdmin ? (
            <Link href="/data-laporan" className="btn-yellow">
              Lihat Semua Laporan
            </Link>
          ) : (
            <Link href="/admin/login" className="btn-yellow">
              Panel Admin
            </Link>
          )}
        </div>
      </aside>

      <main className="main-panel">
        <div>
          <header className="topbar">
            {onSearchChange ? (
              <div className="search-box">
                <Search size={17} color="#5A6587" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                />
              </div>
            ) : (
              <div style={{ fontSize: "13px", color: "#5A6587", fontWeight: 600 }}>
                Tahun Pelajaran 2026/2027 • TKR • TKJ • DKV
              </div>
            )}

            <div className="user-pill">
              <div className="user-avatar">{isAdmin ? "AD" : "PT"}</div>
              <span>{isAdmin ? "Administrator PKL" : "Petugas Pembimbing"}</span>
            </div>
          </header>

          {children}
        </div>

        <SchoolLogosFooter />
      </main>
    </div>
  );
}
