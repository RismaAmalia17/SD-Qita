import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Award,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

// Halaman Khusus: Daftar Guru & Tenaga Pendidik SD Qita
export default function HalamanDaftarGuru({ profilSekolah }) {
  const totalGuru = profilSekolah?.total_guru || 28;

  const timGuru = [
    {
      nama: 'Ust. Muhammad Syaifuddin, S.TP.',
      jabatan: 'Kepala Sekolah',
      bidang: 'Kepemimpinan Lembaga & Pendidikan Holistik',
      pendidikan: 'Sarjana Teknologi Pertanian',
      foto: '/aset/kepala_sekolah.jpg',
    },
    {
      nama: 'Ustadz Muhammad Rayhan, S.Pd.I., Al-Hafizh',
      jabatan: 'Koordinator Tahfidz & Keislaman',
      bidang: 'Tahfidz Juz 30 & Pembiasaan Akhlak',
      pendidikan: 'S1 Pendidikan Agama Islam (Sanad 30 Juz)',
      inisial: 'MR',
    },
    {
      nama: 'Sarah Amanda, S.Pd., B.Ed.',
      jabatan: 'Koordinator Kelas Bilingual',
      bidang: 'English Immersion & Literasi Global',
      pendidikan: 'S1 Pendidikan Bahasa Inggris (Cambridge TKT)',
      inisial: 'SA',
    },
    {
      nama: 'Bambang Trianto, S.Pd., Gr.',
      jabatan: 'Guru Sains & Pembina Robotik Cilik',
      bidang: 'STEAM & Pembelajaran Eksploratif',
      pendidikan: 'S1 Pendidikan Sains (Guru Profesional Gr.)',
      inisial: 'BT',
    },
    {
      nama: 'Nurul Hidayati, S.Psi., M.Pd.',
      jabatan: 'Konselor Sekolah & Guru BK',
      bidang: 'Psikologi Perkembangan Anak & Parenting',
      pendidikan: 'S2 Psikologi Pendidikan Anak',
      inisial: 'NH',
    },
    {
      nama: 'Rizki Maulana, S.Pd.',
      jabatan: 'Guru PJOK & Pembina Olahraga',
      bidang: 'Kebugaran Jasmani & Ketangkasan Motorik',
      pendidikan: 'S1 Pendidikan Kepelatihan Olahraga',
      inisial: 'RM',
    },
    {
      nama: 'Dewi Anggraini, S.Pd.',
      jabatan: 'Wali Kelas Fase A (Kelas 1-2)',
      bidang: 'Pondasi Literasi & Transisi PAUD-SD',
      pendidikan: 'S1 PGSD Berkelanjutan',
      inisial: 'DA',
    },
    {
      nama: 'Fajar Nugroho, S.Kom., M.T.',
      jabatan: 'Instruktur Literasi Digital & Komputasi',
      bidang: 'Coding Ramah Anak & Internet Sehat',
      pendidikan: 'S2 Teknologi Informasi Edukatif',
      inisial: 'FN',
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
            <span className="aktif">Daftar Guru</span>
          </div>
          <h1 className="judul-halaman-sub">Dewan Guru &amp; Tenaga Pendidik</h1>
          <p className="subjudul-halaman-sub">
            Mengenal para pendidik profesional dan berhati tulus yang mendampingi setiap langkah belajar putra-putri SD Qita.
          </p>
        </div>
      </section>

      {/* Konten Dewan Guru */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Ringkasan Standar Kompetensi Guru */}
          <div className="kotak-standar-guru-premium">
            <div className="ikon-kotak-besar-monokrom">
              <GraduationCap size={28} strokeWidth={2} />
            </div>
            <div>
              <h2 className="judul-sub-kotak-teks">Standar Kompetensi &amp; Kualifikasi Pendidik</h2>
              <p className="paragraf-sejarah-teks">
                SD Qita didukung oleh {totalGuru} guru dan staf kependidikan yang 100% berkualifikasi sarjana (S1/S2) linier, telah lulus uji sertifikasi pendidik profesional, menguasai komunikasi bilingual fungsional, serta terlatih dalam metodologi Sekolah Ramah Anak.
              </p>
            </div>
          </div>

          {/* Kisi Profil Guru */}
          <div className="kisi-kartu-guru-lengkap">
            {timGuru.map((guru, idx) => (
              <div key={idx} className="kartu-guru-lengkap-item">
                <div className="wadah-foto-guru-item">
                  {guru.foto ? (
                    <img
                      src={guru.foto}
                      alt={guru.nama}
                      className="foto-guru-item-img"
                    />
                  ) : (
                    <div className="avatar-guru-inisial-item">
                      {guru.inisial}
                    </div>
                  )}
                </div>

                <div className="konten-guru-item-detail">
                  <span className="label-jabatan-guru">{guru.jabatan}</span>
                  <h3 className="nama-guru-item-h3">{guru.nama}</h3>
                  <div className="bidang-guru-baris">
                    <BookOpen size={14} className="ikon-monokrom-hijau" />
                    <span>{guru.bidang}</span>
                  </div>
                  <div className="pendidikan-guru-baris">
                    <GraduationCap size={14} className="ikon-monokrom-hijau" />
                    <span>{guru.pendidikan}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

