// Dummy portfolio content. Every entry is a placeholder — replace text/links later.
// Keep this file free of scene/three code: it is the single source of portfolio data.

export type PortfolioEntry = {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  dummy: true;
  /** Inscription entries open the glyph translator instead of a plain panel. */
  inscription?: {
    glyphs: string; // space separated indices into GLYPHS
    translation: string;
  };
};

export const portfolioEntries: PortfolioEntry[] = [
  // ---------- Medieval ----------
  {
    id: "medieval-armor",
    title: "[Judul Kemampuan — dummy]",
    category: "Medieval · Kemampuan",
    summary: "[Ringkasan kemampuan dan keahlian — isi dummy, ganti nanti]",
    body: "Ini adalah konten dummy untuk armor dan helm di dunia Medieval. Nantinya bagian ini berisi daftar kemampuan, keahlian, dan hal yang bisa dikerjakan.",
    dummy: true,
  },
  {
    id: "medieval-weapons",
    title: "[Judul Proyek — dummy]",
    category: "Medieval · Proyek & Perkakas",
    summary: "[Ringkasan proyek dan alat yang dipakai — isi dummy]",
    body: "Ini adalah konten dummy untuk senjata di dunia Medieval. Nantinya bagian ini berisi proyek atau perkakas yang pernah dibuat dan dipakai.",
    dummy: true,
  },
  // ---------- Cyber ----------
  {
    id: "cyber-project-1",
    title: "[Nama Proyek 1 — dummy]",
    category: "Cyber · Proyek",
    summary: "[Ringkasan proyek pertama — isi dummy]",
    body: "Panel iklan ini nantinya menampilkan informasi proyek pertama: deskripsi, teknologi, dan tautan.",
    dummy: true,
  },
  {
    id: "cyber-project-2",
    title: "[Nama Proyek 2 — dummy]",
    category: "Cyber · Proyek",
    summary: "[Ringkasan proyek kedua — isi dummy]",
    body: "Panel iklan ini nantinya menampilkan informasi proyek kedua: deskripsi, teknologi, dan tautan.",
    dummy: true,
  },
  {
    id: "cyber-project-3",
    title: "[Panel Dummy 1 — dummy]",
    category: "Cyber · Panel",
    summary: "[Ringkasan panel dummy pertama — isi dummy]",
    body: "Panel dummy tambahan di fasad Cyber. Nantinya menampilkan informasi proyek atau pencapaian lainnya.",
    dummy: true,
  },
  {
    id: "cyber-project-4",
    title: "[Panel Dummy 2 — dummy]",
    category: "Cyber · Panel",
    summary: "[Ringkasan panel dummy kedua — isi dummy]",
    body: "Panel dummy tambahan di fasad Cyber. Nantinya menampilkan informasi proyek atau pencapaian lainnya.",
    dummy: true,
  },
  {
    id: "cyber-drone",
    title: "[Hologram Drone — dummy]",
    category: "Cyber · Teknologi",
    summary: "[Ringkasan teknologi dan alat — isi dummy]",
    body: "Hologram drone ini nantinya menampilkan teknologi, bahasa pemrograman, dan alat yang biasa dipakai.",
    dummy: true,
  },
  // ---------- Ancient Ruins ----------
  {
    id: "ruins-statue-1",
    title: "[Prasasti Patung I — dummy]",
    category: "Ancient Ruins · Perjalanan",
    summary: "Papan di kaki patung berisi bahasa yang tidak dimengerti manusia.",
    body: "Gunakan penerjemah untuk mengungkap isi prasasti.",
    dummy: true,
    inscription: {
      glyphs: "0 3 7 2 11 5 1 9 4 12 6 10 8 3 0 11 5 7 2 13 9 1 6 4 12 8",
      translation:
        "[Kisah perjalanan — dummy] Awal mula dan kisah perjalanan pemilik portofolio ditulis di sini nantinya.",
    },
  },
  {
    id: "ruins-statue-2",
    title: "[Prasasti Patung II — dummy]",
    category: "Ancient Ruins · Pembelajaran",
    summary: "Papan di kaki patung berisi bahasa yang tidak dimengerti manusia.",
    body: "Gunakan penerjemah untuk mengungkap isi prasasti.",
    dummy: true,
    inscription: {
      glyphs: "3 9 1 12 5 0 7 11 2 6 13 4 10 8 3 1 14 6 9 0 5 12 2 7 11 4",
      translation:
        "[Pengalaman belajar — dummy] Pengalaman belajar dan pencapaian pemilik portofolio ditulis di sini nantinya.",
    },
  },
  {
    id: "ruins-statue-3",
    title: "[Prasasti Patung III — dummy]",
    category: "Ancient Ruins · Tantangan",
    summary: "Papan di kaki patung berisi bahasa yang tidak dimengerti manusia.",
    body: "Gunakan penerjemah untuk mengungkap isi prasasti.",
    dummy: true,
    inscription: {
      glyphs: "12 2 9 0 5 14 8 1 6 13 3 10 4 11 7 2 0 9 5 12 1 8 6 3 14 10",
      translation:
        "[Tantangan — dummy] Tantangan yang berhasil dilewati dan hal yang dipelajari darinya ditulis di sini nantinya.",
    },
  },
  // ---------- Dream ----------
  {
    id: "dream-book-1",
    title: "[Buku Ide — dummy]",
    category: "Dream · Ide",
    summary: "[Ringkasan ide dan pemikiran — isi dummy]",
    body: "Halaman dummy buku pertama. Nantinya berisi ide, gagasan, dan pemikiran.",
    dummy: true,
  },
  {
    id: "dream-book-2",
    title: "[Buku Dokumentasi Kreatif — dummy]",
    category: "Dream · Dokumentasi",
    summary: "[Ringkasan karya dan dokumentasi — isi dummy]",
    body: "Halaman dummy buku kedua. Nantinya berisi dokumentasi karya kreatif.",
    dummy: true,
  },
  {
    id: "dream-book-3",
    title: "[Buku Mimpi & Tujuan — dummy]",
    category: "Dream · Tujuan",
    summary: "[Ringkasan mimpi dan tujuan — isi dummy]",
    body: "Halaman dummy buku ketiga. Nantinya berisi mimpi dan tujuan ke depan.",
    dummy: true,
  },
  {
    id: "dream-book-4",
    title: "[Buku Rencana Proyek — dummy]",
    category: "Dream · Rencana",
    summary: "[Ringkasan konsep dan rencana proyek — isi dummy]",
    body: "Halaman dummy buku keempat. Nantinya berisi konsep dan rencana proyek.",
    dummy: true,
  },
  // ---------- Prehistoric ----------
  {
    id: "prehistoric-painting",
    title: "[Tentang Saya — lukisan — dummy]",
    category: "Prehistoric · About Me",
    summary: "[Ringkasan tentang diri — isi dummy]",
    body: "Konten dummy pada lukisan gua. Nantinya bagian ini berisi perkenalan diri dan cerita singkat tentang pemilik portofolio.",
    dummy: true,
  },
  {
    id: "prehistoric-skull",
    title: "[Tentang Saya — tengkorak — dummy]",
    category: "Prehistoric · About Me",
    summary: "[Ringkasan latar belakang — isi dummy]",
    body: "Konten dummy pada tengkorak. Nantinya bagian ini berisi latar belakang dan hal-hal dasar tentang pemilik portofolio.",
    dummy: true,
  },
  {
    id: "prehistoric-ribcage",
    title: "[Tentang Saya — tulang rusuk — dummy]",
    category: "Prehistoric · About Me",
    summary: "[Ringkasan nilai & prinsip — isi dummy]",
    body: "Konten dummy pada tulang rusuk hewan purba. Nantinya bagian ini berisi nilai, prinsip, dan hal yang memotivasi pemilik portofolio.",
    dummy: true,
  },
];

export const portfolioById: Record<string, PortfolioEntry> = Object.fromEntries(
  portfolioEntries.map((e) => [e.id, e]),
);
