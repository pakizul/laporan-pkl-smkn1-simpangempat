"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, LayoutDashboard, FolderKanban, Users, LogOut, LogIn } from "lucide-react";
import SchoolLogosFooter from "./SchoolLogosFooter";

export default function AppShell({ children, isAdmin = false }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <div className="canvas-outer">
      <div className="canvas-top-meta">
        <span>#laporan-pkl • #smkn1-simpangempat</span>
        <span>TP 2026/2027 • TKR • TKJ • DKV</span>
      </div>

      <div className="canvas-window">
        <header className="top-pill-nav no-print">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src="/logos/logo-smkn1-simpangempat.png"
              alt="Logo SMKN 1 Simpang Empat"
              style={{ width: "36px", height: "36px", objectFit: "contain" }}
            />
            <div>
              <div style={{ fontSize: "13.5px", fontWeight: 800, color: "#17213E", lineHeight: 1.1 }}>
                SMKN 1 Simpang Empat
              </div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#2578F4" }}>
                E-Laporan PKL & SPPD
              </div>
            </div>
          </div>

          <nav className="nav-links-row">
            <Link
              href="/"
              className={`nav-pill-link ${pathname === "/" ? "active" : ""}`}
            >
              <ClipboardList size={15} />
              <span>Form Laporan</span>
            </Link>

            {isAdmin && (
              <>
                <Link
                  href="/admin"
                  className={`nav-pill-link ${pathname === "/admin" ? "active" : ""}`}
                >
                  <LayoutDashboard size={15} />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href="/data-laporan"
                  className={`nav-pill-link ${pathname === "/data-laporan" ? "active" : ""}`}
                >
                  <FolderKanban size={15} />
                  <span>Data Laporan</span>
                </Link>
                <Link
                  href="/pembimbing"
                  className={`nav-pill-link ${pathname === "/pembimbing" ? "active" : ""}`}
                >
                  <Users size={15} />
                  <span>Pembimbing</span>
                </Link>
              </>
            )}

            {isAdmin ? (
              <button type="button" onClick={handleLogout} className="btn-outline" style={{ padding: "7px 14px", fontSize: "12.5px" }}>
                <LogOut size={14} />
                <span>Keluar</span>
              </button>
            ) : (
              <Link href="/admin/login" className="btn-yellow" style={{ padding: "7px 14px", fontSize: "12.5px" }}>
                <LogIn size={14} />
                <span>Login Admin</span>
              </Link>
            )}
          </nav>
        </header>

        <main>{children}</main>

        <SchoolLogosFooter />
      </div>
    </div>
  );
}
