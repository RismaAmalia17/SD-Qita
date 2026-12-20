import React from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Calendar,
  Award,
  CheckCircle2,
  ShieldCheck,
  Building2,
} from 'lucide-react';

// Halaman Khusus: Sejarah Sekolah SD Qita
export default function HalamanSejarah({ profilSekolah }) {
  const narasiSejarah =
    profilSekolah?.sejarah_singkat ||
    'SD Qita didirikan dengan tekad menghadirkan sekolah dasar unggul yang menggabungkan pembinaan adab, kurikulum nasional mutakhir, dan penguasaan teknologi dasar.';

  const linimasaSejarah = [
    {
      tahun: '2015',
      judul: 'Peletakan Batu Pertama & Awal Pendirian',
      uraian: 'SD Qita resmi berdiri dengan komitmen menjadi sekolah dasar percontohan ramah anak di wilayah Banyumas, memadukan kurikulum nasional dan nilai-nilai akhlakul karimah.',
      status: 'Pondasi Lembaga',
    },
    {
      tahun: '2018',
      judul: 'Inisiasi Kelas Bilingual & Lab Sains Anak',
      uraian: 'Pengembangan kurikulum dwibahasa aktif secara menyeluruh serta peresmian laboratorium sains anak dan pojok baca terbuka untuk melatih nalar kritis sejak usia belia.',
      status: 'Ekspansi Kurikulum',
    },
    {
      tahun: '2021',
      judul: 'Penetapan Akreditasi A (Unggul) BAN-S/M',
      uraian: 'Meraih pengakuan tertinggi predikat Akreditasi A dari Badan Akreditasi Nasional Sekolah/Madrasah, mencerminkan mutu pengajaran dan tata kelola sarana yang paripurna.',
      status: 'Pengakuan Nasional',
    },
    {
      tahun: '2024',
      judul: 'Penghargaan Sekolah Sahabat Ramah Anak',
      uraian: 'Dipercaya sebagai salah satu sekolah dasar pelopor lingkungan ramah anak tanpa perundungan, dengan rasio pendampingan guru dan psikolog anak yang terpadu.',
      status: 'Ketahanan Karakter',
    },
    {
      tahun: '2026',
      judul: 'Era Digital Terintegrasi & Perluasan Kampus Hijau',
      uraian: 'Memasuki dekade kedua dengan penataan kampus hijau asri berkelanjutan, sistem penerimaan siswa baru mandiri berbasis web, dan jejaring kemitraan global.',
      status: 'Masa Kini & Masa Depan',
    },
  ];

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <Link to="/profil">Profil</Link>
            <span>/</span>
            <span className="aktif">Sejarah Sekolah</span>
          </div>
          <h1 className="judul-halaman-sub">Sejarah &amp; Perjalanan SD Qita</h1>
          <p className="subjudul-halaman-sub">
            Merekam jejak dedikasi para pendidik dan kepercayaan orang tua sejak pendirian tahun 2015 hingga tumbuh menjadi sekolah unggulan terpercaya.
          </p>
        </div>
      </section>

      {/* Konten Linimasa Sejarah */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Narasi Pengantar Sejarah */}
          <div className="kotak-narasi-pengantar-sejarah">
            <div className="ikon-kotak-besar-monokrom">
              <History size={28} strokeWidth={2} />
            </div>
            <div>
              <h2 className="judul-sub-kotak-teks">Semangat Awal Pendirian</h2>
              <p className="paragraf-sejarah-teks">
                {narasiSejarah} Berangkat dari kepedulian terhadap masa kanak-kanak yang rentan terhadap beban akademis tanpa diimbangi ketenteraman batin, para pendiri SD Qita bersepakat melahirkan ekosistem belajar yang memanusiakan anak: menyenangkan, beradab, dan menumbuhkan rasa percaya diri.
              </p>
            </div>
          </div>

          {/* Linimasa Bertahap */}
          <div className="seksi-linimasa-kronologis">
            <div className="kepala-seksi-tengah">
              <div className="subjudul-seksi-kecil">Tonggak Sejarah</div>
              <h2 className="judul-seksi-besar">Linimasa Capaian SD Qita</h2>
              <p className="keterangan-seksi-tengah">
                Transformasi berkesinambungan demi menghadirkan mutu pembelajaran terbaik bagi putra-putri tercinta.
              </p>
            </div>

            <div className="alur-linimasa-vertikal">
              {linimasaSejarah.map((item, idx) => (
                <div key={idx} className="baris-linimasa-vertikal">
                  <div className="kolom-tahun-linimasa">
                    <span className="lencana-tahun-bulat">{item.tahun}</span>
                    <span className="tag-status-linimasa">{item.status}</span>
                  </div>
                  <div className="kolom-konten-linimasa">
                    <h3 className="judul-capaian-linimasa">{item.judul}</h3>
                    <p className="uraian-capaian-linimasa">{item.uraian}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

