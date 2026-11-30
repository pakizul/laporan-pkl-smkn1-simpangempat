export const MASTER_PEMBIMBING = [
  { nama: "Abdurrahman, S. Pd.", jurusan: "TKJ", tempat: ["Flower Computer", "Icon Plus"] },
  { nama: "Ahmad Mujahid, S. Kom", jurusan: "DKV", tempat: ["RRI", "Solusi Print Cabang Batas Kota", "TVRI"] },
  { nama: "Ahmad Zaini, S.Kom", jurusan: "TKR / TKJ", tempat: ["PT. Sentosa Swadaya Mineral", "Plus Multimedia"] },
  { nama: "Asha Cita Putri Erdanu, S. Pd.", jurusan: "TKR / TKJ", tempat: ["Bengkel Bay 71", "Twincom"] },
  { nama: "Diyah Sulistiyorini, S.Kom", jurusan: "TKJ", tempat: ["AGM Computer", "Bandung Computer", "Lanah Komputer"] },
  { nama: "Endah Parmadiyanti, S. Pd.", jurusan: "TKJ", tempat: ["Dinas Komunikas Dan Informatika Kabupaten Banjar", "Dinas Komunikas Dan Informatika Kota Banjarbaru"] },
  { nama: "Ferdi Riswana, S.Kom", jurusan: "TKJ", tempat: ["HB Computer", "Metro Komputer"] },
  { nama: "M. Nasrudin Khalid, S.Kom.", jurusan: "DKV", tempat: ["Percetakan Kompas BJB", "Restu Guru Banjarbaru"] },
  { nama: "Mami Satrianto, ST.", jurusan: "TKR", tempat: ["Bengkel Arindo Motor Auto Servis Matic", "CV. Bintang Motor Sejahtera"] },
  { nama: "Mira Wati, S.Kom", jurusan: "DKV", tempat: ["Cosmix Printing BJB", "PT. Mitra Megah Profitamas"] },
  { nama: "Muhsinin, S. Pd.I", jurusan: "TKJ", tempat: ["Master CCTV Komputer Banjarbaru", "Master CCTV Komputer Murjani"] },
  { nama: "Nafida Putri, S.Pd", jurusan: "TKR", tempat: ["Bengkel Mobil Dayat", "Bengkel Mobil Dinasty Motor", "PT. Wira Megah Profitamas"] },
  { nama: "Norhakiki, S. Pd., M.I.Kom.", jurusan: "DKV", tempat: ["BZB Printing", "Bandara Printing", "Duta Borneo BJB"] },
  { nama: "Rahmatullah, S .T.", jurusan: "TKR", tempat: ["Garasi 4 Sekawan", "PT. BOSTON", "PT. HBM"] },
  { nama: "Rahmi Saufina, S.Pd", jurusan: "TKJ", tempat: ["Binuang Komputer", "Master CCTV Komputer Martapura", "Purnama.Com"] },
  { nama: "Raihanah, S.H.", jurusan: "TKR", tempat: ["Ade Creative", "CV. Batu Agung Mulia"] },
  { nama: "Riski Adi Saputra, S.Pd., Gr.", jurusan: "TKR", tempat: ["PT. Aliannisa", "Trian Motor"] },
  { nama: "Sandi Irwanda, S.T", jurusan: "TKR", tempat: ["Bengkel Mobil Roda Mas", "CV VIA", "CV. Arindo Mitra Niaga"] },
  { nama: "Syahidah, S.Pd.I", jurusan: "DKV", tempat: ["Green Design Group", "Kembar Printing", "Kharisma Printing", "Martapura Printing"] },
  { nama: "Syarifah Zulaiha, S. Pd.", jurusan: "TKR / TKJ", tempat: ["Dimensi Computer", "Dimensi Komputer", "PT. Jasa Baratama Anugerah"] },
  { nama: "Triati Mujiastuti, ST", jurusan: "TKR", tempat: ["AA Motor", "PT. Tanjung Raya Bersama"] }
];

export const ALL_TEMPAT_PKL = Array.from(
  new Set(MASTER_PEMBIMBING.flatMap((item) => item.tempat))
).sort((a, b) => a.localeCompare(b));
