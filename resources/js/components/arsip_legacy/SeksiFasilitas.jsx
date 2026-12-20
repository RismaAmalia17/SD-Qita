import React from 'react';

// Bagian Sarana & Fasilitas Sekolah — Modern Premium Green SD Qita
export default function SeksiFasilitas() {
  const fasilitas = [
    {
      id: 1,
      ikon: '📖',
      judul: 'Saung Baca & Pojok Literasi Asri',
      deskripsi: 'Perpustakaan terbuka berkonsep ramah alam dengan koleksi buku anak bermutu dan area duduk santai.',
    },
    {
      id: 2,
      ikon: '🔬',
      judul: 'Laboratorium Sains & Robotika Cilik',
      deskripsi: 'Ruang praktikum eksperimen sederhana, kit lego edukasi, dan pengenalan logika coding usia dini.',
    },
    {
      id: 3,
      ikon: '⚽',
      judul: 'Lapangan Terbuka Hijau & Olahraga',
      deskripsi: 'Arena berumput segar untuk aktivitas motorik, senam pagi ceria, futsal mini, dan permainan tradisional.',
    },
    {
      id: 4,
      ikon: '🕌',
      judul: 'Mushola Sekolah & Ruang Adab',
      deskripsi: 'Pusat pembiasaan ibadah harian, salat berjamaah, hafalan Al-Qur\'an Juz 30, dan pembinaan karakter.',
    },
  ];

  return (
    <section className="bagian-seksi latar-putih" id="fasilitas">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Sarana &amp; Prasarana</div>
          <h2 className="judul-seksi">Lingkungan Kampus Hijau &amp; Ramah Anak</h2>
          <p className="keterangan-seksi">
            Dirancang dengan tata ruang terbuka, asri, dan aman untuk mendukung keceriaan serta konsentrasi belajar siswa.
          </p>
        </div>

        {/* Banner Foto Fasilitas Utama */}
        <div className="susunan-fasilitas-banner">
          <img
            src="/aset/fasilitas_sekolah.jpg"
            alt="Fasilitas area saung baca terbuka dan lingkungan hijau ramah anak SD Qita"
            className="gambar-fasilitas-lebar"
          />
        </div>

        {/* Kisi Kartu Fitur Fasilitas */}
        <div className="kisi-fitur-fasilitas">
          {fasilitas.map((item) => (
            <div key={item.id} className="kartu-fitur-fasilitas">
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{item.ikon}</div>
              <h3 className="judul-fitur-fasilitas">{item.judul}</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)' }}>
                {item.deskripsi}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
