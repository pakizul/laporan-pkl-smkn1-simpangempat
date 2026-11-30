import "./globals.css";

export const metadata = {
  title: "Laporan Kegiatan PKL — SMKN 1 Simpang Empat",
  description: "Sistem Pelaporan dan Dokumentasi SPPD Guru Pembimbing PKL SMKN 1 Simpang Empat",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
