import React from 'react';

// Bagian 4: Visi & Misi SD Qita — Modern Premium Green SD Qita
export default function SeksiVisiMisi({ profilSekolah }) {
  const visi =
    profilSekolah?.visi ||
    'Mewujudkan generasi pembelajar yang berakhlak mulia, cerdas, kreatif, dan berwawasan global.';

  const misiDaftar = [
    'Menyelenggarakan pendidikan holistik berbasis karakter, adab islami, dan nilai-nilai luhur kebangsaan.',
    'Mengembangkan potensi bakat unik, kecakapan berpikir kritis, dan literasi digital setiap peserta didik.',
    'Menciptakan lingkungan belajar ramah anak yang aman, asri, nyaman, dan inklusif tanpa perundungan.',
    'Membangun kolaborasi sinergis dan komunikasi bermakna antara pihak sekolah, keluarga, serta masyarakat sekitar.',
    'Mempersiapkan siswa memiliki wawasan global dengan penguasaan dwibahasa (bilingual) aktif.',
  ];

  const tujuanSekolah = [
    {
      angka: '01',
      judul: 'Fondasi Karakter & Spiritual',
      deskripsi: 'Siswa terbiasa salat tepat waktu, santun dalam berucap, dan memiliki hafalan Al-Qur\'an Juz 30 mutqin.',
    },
    {
      angka: '02',
      judul: 'Kecakapan Abad 21',
      deskripsi: 'Menguasai literasi baca tulis, numerasi terapan, logika berpikir komputasi, dan komunikasi dwibahasa.',
    },
    {
      angka: '03',
      judul: 'Kesehatan Jiwa & Raga',
      deskripsi: 'Menumbuhkan keceriaan fisik, minat berolahraga, kepekaan seni, dan ketahanan emosional yang seimbang.',
    },
  ];

  return (
    <section className="bagian-seksi latar-mint" id="visi-misi">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Arah &amp; Komitmen</div>
          <h2 className="judul-seksi">Visi &amp; Misi Pendidikan SD Qita</h2>
          <p className="keterangan-seksi">
            Panduan arah langkah dan nilai luhur yang menjadi denyut nadi seluruh proses pembelajaran di lingkungan sekolah.
          </p>
        </div>

        {/* Kotak Visi Besar */}
        <div className="wadah-kartu-visi">
          <div className="lencana-visi-ikon">🎯 Visi Utama</div>
          <blockquote className="teks-visi-besar">
            "{visi}"
          </blockquote>
        </div>

        {/* Grid Misi & Tujuan */}
        <div className="susunan-misi-grid">
          {/* Kolom Kiri: Misi Utama */}
          <div className="kartu-misi-konten">
            <h3 className="judul-misi-seksi">
              <span>🌱</span> Misi Strategis Sekolah
            </h3>
            <ul className="daftar-butir-misi">
              {misiDaftar.map((butir, idx) => (
                <li key={idx} className="item-misi">
                  <div className="nomor-misi">{idx + 1}</div>
                  <p className="teks-misi">{butir}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom Kanan: Tujuan Pendidikan */}
          <div className="kartu-tujuan-konten">
            <h3 className="judul-misi-seksi">
              <span>🎯</span> Target Capaian Lulusan
            </h3>
            <div className="daftar-target-lulusan">
              {tujuanSekolah.map((item, idx) => (
                <div key={idx} className="item-target-box">
                  <div className="angka-target">{item.angka}</div>
                  <div>
                    <h4 className="judul-target-teks">{item.judul}</h4>
                    <p className="deskripsi-target-teks">{item.deskripsi}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

