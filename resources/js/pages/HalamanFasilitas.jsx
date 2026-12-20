import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  BookOpen,
  Cpu,
  Compass,
  CheckCircle2,
  ShieldCheck,
  Layers,
  HeartHandshake,
} from 'lucide-react';

// Halaman Khusus: Sarana & Fasilitas Sekolah SD Qita
export default function HalamanFasilitas() {
  const fasilitasUtama = [
    {
      id: 1,
      nama: 'Saung Baca & Pojok Literasi Terbuka',
      kategori: 'Literasi & Budaya Membaca',
      deskripsi: 'Perpustakaan luar ruang berkonsep saung asri dikelilingi taman hijau. Menyediakan ribuan koleksi buku cerita bergambar, ensiklopedia anak, dan area duduk santai yang nyaman.',
      spesifikasi: 'Koleksi 2.500+ buku anak, pencahayaan alami, dan koneksi internet sehat ramah anak.',
    },
    {
      id: 2,
      nama: 'Laboratorium Sains & Robotika Cilik',
      kategori: 'Riset & Teknologi Terapan',
      deskripsi: 'Ruang praktikum eksploratif yang aman bagi siswa usia dasar. Dilengkapi kit eksperimen ilmiah sederhana, lego edukatif, dan mikroskop monokuler anak.',
      spesifikasi: 'Peralatan sains bersertifikat ramah anak, proyektor interaktif, dan modul praktik terpadu.',
    },
    {
      id: 3,
      nama: 'Lapangan Terbuka Hijau & Arena Olahraga',
      kategori: 'Kebugaran Jasmani & Sosialisasi',
      deskripsi: 'Area berumput segar dan lapangan multifungsi untuk senam pagi ceria, upacara bendera, futsal mini, bulutangkis, panahan, dan permainan tradisional Nusantara.',
      spesifikasi: 'Permukaan aman tanpa sudut tajam, lintasan lari mini, dan pembatas ramah anak.',
    },
    {
      id: 4,
      nama: 'Mushola Sekolah & Ruang Pembinaan Adab',
      kategori: 'Ibadah & Karakter Qur\'ani',
      deskripsi: 'Pusat pembiasaan ibadah harian, salat dhuha dan zuhur berjamaah, halaqah tasmi\' Juz 30, serta kajian adab siswa bersama guru pembimbing.',
      spesifikasi: 'Kapasitas 250 jamaah, tempat wudhu terpisah putra-putri, dan suasana sejuk khusyuk.',
    },
    {
      id: 5,
      nama: 'Ruang Kelas Bilingual Ber-AC & Multimedia',
      kategori: 'Ruang Pembelajaran Utama',
      deskripsi: 'Ruang kelas bertata letak fleksibel dengan kapasitas maksimal 24 siswa per kelas untuk menjamin pendampingan guru yang intensif dan kenyamanan interaksi dwibahasa.',
      spesifikasi: 'Pendingin ruangan (AC), smart display/proyektor, loker pribadi siswa, dan pencahayaan sehat.',
    },
    {
      id: 6,
      nama: 'Ruang Konseling & Sahabat Psikologi Anak',
      kategori: 'Kesehatan Mental & Pengasuhan',
      deskripsi: 'Ruang konsultasi privat yang hangat untuk dialog antara konselor sekolah, orang tua, dan murid dalam mendeteksi serta mengawal kebutuhan emosional anak.',
      spesifikasi: 'Dilengkapi media bermain terapi, sofa konsultasi ramah anak, dan konselor tersertifikasi.',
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
            <span className="aktif">Fasilitas</span>
          </div>
          <h1 className="judul-halaman-sub">Sarana &amp; Fasilitas Sekolah</h1>
          <p className="subjudul-halaman-sub">
            Lingkungan kampus hijau ramah anak yang dirancang aman, asri, dan menunjang kebahagiaan belajar peserta didik setiap hari.
          </p>
        </div>
      </section>

      {/* Konten Fasilitas Lengkap */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Banner Foto Fasilitas Utama */}
          <div className="wadah-banner-fasilitas-besar">
            <img
              src="/aset/fasilitas_sekolah.jpg"
              alt="Fasilitas Saung Baca dan Kampus Hijau SD Qita"
              className="gambar-fasilitas-utama-lebar"
            />
            <div className="keterangan-lencana-fasilitas">
              <ShieldCheck size={16} strokeWidth={2.2} />
              <span>Standar Keamanan Fasilitas &amp; Sekolah Ramah Anak</span>
            </div>
          </div>

          {/* Pengantar Komitmen Sarana */}
          <div className="kepala-seksi-tengah" style={{ marginTop: '48px' }}>
            <div className="subjudul-seksi-kecil">Daftar Sarana Unggulan</div>
            <h2 className="judul-seksi-besar">Fasilitas Penunjang Akademik &amp; Karakter</h2>
            <p className="keterangan-seksi-tengah">
              Setiap sudut kampus SD Qita ditata untuk memfasilitasi kebutuhan eksplorasi pengetahuan dan kebugaran fisik siswa.
            </p>
          </div>

          {/* Kisi Rincian Fasilitas */}
          <div className="kisi-fasilitas-halaman-lengkap">
            {fasilitasUtama.map((item) => (
              <div key={item.id} className="kartu-fasilitas-lengkap-item">
                <div className="kepala-fasilitas-item-baris">
                  <span className="lencana-kategori-fasilitas">{item.kategori}</span>
                </div>
                <h3 className="judul-fasilitas-item-h3">{item.nama}</h3>
                <p className="deskripsi-fasilitas-item-p">{item.deskripsi}</p>
                <div className="spesifikasi-fasilitas-box">
                  <strong>Fitur Utama:</strong>
                  <p>{item.spesifikasi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

