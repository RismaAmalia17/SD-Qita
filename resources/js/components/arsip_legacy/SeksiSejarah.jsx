import React from 'react';

// Bagian 5: Sejarah Sekolah SD Qita — Modern Premium Green SD Qita
export default function SeksiSejarah({ profilSekolah }) {
  const narasiSejarah =
    profilSekolah?.sejarah_singkat ||
    'SD Qita didirikan dengan semangat untuk menyediakan pendidikan dasar yang tidak hanya berfokus pada kecakapan akademik, melainkan juga keseimbangan emosional, spiritual, dan sosial anak.';

  const linimasaSejarah = [
    {
      tahun: '2015',
      fase: 'Peletakan Batu Pertama & Pendirian',
      penjelasan: 'SD Qita resmi didirikan atas inisiasi para pegiat pendidikan yang mendambakan sekolah dasar ramah anak dengan muatan adab islami yang kokoh.',
    },
    {
      tahun: '2018',
      fase: 'Pengembangan Kurikulum Bilingual & STEAM',
      penjelasan: 'Penerapan kelas bilingual aktif serta laboratorium sains anak untuk memperkaya pengalaman belajar eksploratif peserta didik.',
    },
    {
      tahun: '2021',
      fase: 'Raihan Akreditasi A (Unggul)',
      penjelasan: 'Mendapatkan pengakuan tertinggi BAN-S/M dengan predikat Akreditasi A berkat mutu pengajaran dan tata kelola sarana yang paripurna.',
    },
    {
      tahun: '2026',
      fase: 'Era Transformasi Ramah Anak & Digital Terpadu',
      penjelasan: 'Memasuki dekade kedua dengan penataan kampus hijau asri terpadu, sistem layanan PPDB daring mandiri, dan jejaring prestasi berkelanjutan.',
    },
  ];

  return (
    <section className="bagian-seksi latar-putih" id="sejarah">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Tonggak Perjalanan</div>
          <h2 className="judul-seksi">Sejarah &amp; Dedikasi SD Qita</h2>
          <p className="keterangan-seksi">
            Perjalanan bertumbuh bersama para orang tua dan pendidik berhati tulus demi mencetak tunas bangsa terbaik.
          </p>
        </div>

        {/* Ringkasan Narasi Awal Mula */}
        <div className="kartu-narasi-sejarah">
          <div className="ikon-sejarah-buku">🏛️</div>
          <div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--warna-forest-green)', marginBottom: '8px' }}>
              Awal Mula Pendirian &amp; Semangat Luhur
            </h3>
            <p style={{ fontSize: '0.96rem', lineHeight: '1.75', color: 'var(--warna-teks-lembut)' }}>
              {narasiSejarah} Berawal dari keyakinan bahwa masa kanak-kanak adalah masa emas pembentukan adab, SD Qita terus bertransformasi menghadirkan lingkungan belajar yang menenteramkan, bebas kekerasan, dan kaya akan stimulus pengetahuan.
            </p>
          </div>
        </div>

        {/* Linimasa Perjalanan */}
        <div className="susunan-linimasa-sejarah">
          {linimasaSejarah.map((item, index) => (
            <div key={index} className="butir-linimasa-item">
              <div className="titik-penanda-tahun">
                <span className="angka-tahun-badge">{item.tahun}</span>
              </div>
              <div className="kartu-isi-linimasa">
                <h4 className="judul-fase-sejarah">{item.fase}</h4>
                <p className="deskripsi-fase-sejarah">{item.penjelasan}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

