# Website Laporan Kegiatan PKL — SMKN 1 Simpang Empat (Google Apps Script)

Versi ini menggunakan **Google Sheets + Google Apps Script Web App + Google Drive** tanpa perlu masuk ke **Google Cloud Console**.

## Langkah Pasang Google Apps Script (Tanpa Google Cloud)
1. Buka Google Spreadsheet Anda (**Database Laporan PKL**) dan pastikan ada tab bernama **`Laporan`**.
2. Klik menu **Ekstensi (Extensions) → Apps Script**.
3. Hapus kode bawaan di `Code.gs`, lalu salin seluruh isi file `google-apps-script/Code.gs` dari project ini.
4. Ganti nilai `SHARED_SECRET` di baris paling atas `Code.gs` dengan string rahasia Anda (samakan dengan `APPS_SCRIPT_SHARED_SECRET` di `.env.local` / Vercel).
5. Klik **Simpan**, lalu klik **Deploy → New deployment**, pilih tipe **Web app**:
   - **Execute as:** `Me` (akun Google Anda)
   - **Who has access:** `Anyone` (agar endpoint Next.js dapat memanggil URL Web App; akses tetap dijaga oleh `SHARED_SECRET`)
6. Klik **Deploy**, izinkan akses (*Authorize access*) ke Google Drive dan Google Sheets Anda, lalu salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## Konfigurasi Environment Variables (`.env.local` & Vercel)
- `APPS_SCRIPT_WEB_APP_URL`: URL Web App dari Google Apps Script di atas.
- `APPS_SCRIPT_SHARED_SECRET`: string rahasia yang sama persis dengan `SHARED_SECRET` di `Code.gs`.
- `ADMIN_PASSWORD`: password login admin.
- `SESSION_SECRET`: string acak minimal 32 karakter.
- `MAX_PHOTO_MB`: `4`
