export default function SchoolLogosFooter() {
  const logos = [
    { src: "/logos/logo-hut-17.png", alt: "HUT ke-17 SMKN 1 Simpang Empat" },
    { src: "/logos/logo-osis.png", alt: "OSIS SMKN 1 Simpang Empat" },
    { src: "/logos/logo-identitas-tkj.png", alt: "Identitas TKJ" },
    { src: "/logos/logo-kompetensi-tkj.png", alt: "Kompetensi Keahlian TKJ" },
    { src: "/logos/logo-kompetensi-dkv.png", alt: "Kompetensi Keahlian DKV" },
    { src: "/logos/logo-smk-bisa-hebat.png", alt: "SMK Bisa Hebat" },
  ];

  return (
    <footer className="school-footer">
      <div>
        <div style={{ fontSize: "13px", fontWeight: 700 }}>
          SMKN 1 Simpang Empat — Kabupaten Banjar, Kalimantan Selatan
        </div>
        <div style={{ fontSize: "11.5px", color: "#5A6587", marginTop: "2px" }}>
          Sistem Dokumentasi & Monitoring Kegiatan Guru Pembimbing PKL 2026/2027
        </div>
      </div>
      <div className="logos-strip">
        {logos.map((logo) => (
          <img key={logo.src} src={logo.src} alt={logo.alt} title={logo.alt} />
        ))}
      </div>
    </footer>
  );
}
