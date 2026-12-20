import React from 'react';

// Bagian Sorotan Utama (Hero Section) — Modern Premium Green SD Qita
export default function SeksiHero({ profilSekolah }) {
  const jumlahSiswa = profilSekolah?.total_siswa || 380;
  const jumlahGuru = profilSekolah?.total_guru || 28;
  const akreditasi = profilSekolah?.akreditasi || 'A (Unggul)';

  return (
    <section className="bagian-hero" id="beranda">
      <div className="wadah-halaman">
        <div className="susunan-hero">
          {/* Bagian Kiri: Teks Informasi & Aksi */}
          <div className="konten-hero-teks">
            <div className="label-informasi-ppdb">
              <span className="titik-denyut-hijau"></span>
              Penerimaan Peserta Didik Baru (PPDB) 2026 Dibuka
            </div>

            <h1 className="judul-hero">
              Pendidikan Karakter Unggul &amp; <span className="judul-hero-aksen">Berwawasan Masa Depan</span>
            </h1>

            <p className="deskripsi-hero">
              Selamat datang di <strong>SD Qita</strong>. Kami menyediakan lingkungan belajar ramah anak yang mengintegrasikan penguatan adab islami, literasi bilingual aktif, eksplorasi sains, serta pendampingan potensi unik setiap peserta didik.
            </p>

            <div className="grup-tombol-hero">
              <a href="#daftar-ppdb" className="tombol-forest-green" id="tombol-hero-daftar">
                Daftar Sekarang
              </a>
              <a href="#profil" className="tombol-outline-hijau" id="tombol-hero-jelajahi">
                Jelajahi Sekolah →
              </a>
            </div>

            {/* Baris Statistik Pendidikan */}
            <div className="baris-statistik-hero">
              <div className="kartu-angka-statistik">
                <span className="angka-statistik">{jumlahSiswa}+</span>
                <span className="label-statistik">Siswa Aktif</span>
              </div>
              <div className="kartu-angka-statistik">
                <span className="angka-statistik">{jumlahGuru}+</span>
                <span className="label-statistik">Guru Tersertifikasi</span>
              </div>
              <div className="kartu-angka-statistik">
                <span className="angka-statistik">1:14</span>
                <span className="label-statistik">Rasio Guru & Siswa</span>
              </div>
              <div className="kartu-angka-statistik">
                <span className="angka-statistik">{akreditasi}</span>
                <span className="label-statistik">Akreditasi BAN-S/M</span>
              </div>
            </div>
          </div>

          {/* Bagian Kanan: Foto Utama & Dekorasi Aksen Hijau */}
          <div className="wadah-gambar-hero">
            <div className="bingkai-gambar-hero">
              <img
                src="/aset/hero_sd_qita.jpg"
                alt="Suasana belajar aktif dan ceria peserta didik SD Qita"
                className="gambar-hero-asli"
              />
            </div>

            {/* Kartu Mengambang Aksen Hijau */}
            <div className="kartu-mengambang-hero">
              <div className="ikon-mengambang-hijau">🌿</div>
              <div>
                <div className="judul-mengambang">Sekolah Ramah Anak 2026</div>
                <div className="sub-mengambang">Inklusif, asri, dan bebas perundungan</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
