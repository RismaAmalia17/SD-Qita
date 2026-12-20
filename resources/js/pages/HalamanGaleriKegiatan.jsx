import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  Camera,
  Tag,
  X,
  Maximize2,
  Clock,
  Compass,
} from 'lucide-react';

// Data Galeri Dokumentasi Kegiatan SD Qaryah Thayyibah Purwokerto
const DAFTAR_GALERI = [
  {
    id: 1,
    kategori: 'seni',
    labelKategori: 'Pentas Seni & P5',
    judul: 'Gelar Karya P5 & Pagelaran Seni Akbar QITA SHOW',
    tanggal: '15 November 2025',
    gambar: '/aset/kegiatan_qita_show.jpg',
    deskripsi: 'Penampilan kreasi seni tari nusantara, busana adat kreasi murid, serta bazar wirausaha mandiri hasil karya projek P5 murid seluruh jenjang kelas.',
  },
  {
    id: 2,
    kategori: 'kepanduan',
    labelKategori: 'Kepanduan & Pramuka',
    judul: 'Upacara Bendera Khidmat & Kepanduan Pramuka Cilik',
    tanggal: '10 Oktober 2025',
    gambar: '/aset/kegiatan_upacara_pramuka.jpg',
    deskripsi: 'Pembiasaan upacara bendera hari Senin dan latihan kepanduan Hizbul Wathan / Pramuka di lapangan sekolah untuk mengasah disiplin, kepemimpinan, dan cinta tanah air.',
  },
  {
    id: 3,
    kategori: 'edukasi',
    labelKategori: 'Edukasi Lingkungan',
    judul: 'Simulasi Tanggap Bencana & Pembiasaan Sekolah Aman',
    tanggal: '22 September 2025',
    gambar: '/aset/hero_sd_qita.jpg',
    deskripsi: 'Pelatihan kesiapsiagaan darurat bencana dan edukasi tanggap lingkungan ramah anak bersama guru dan pendamping profesional.',
  },
  {
    id: 4,
    kategori: 'pembelajaran',
    labelKategori: 'Sentra & Sarana Belajar',
    judul: 'Eksplorasi Sarana Kelas & Pojok Baca Ramah Anak',
    tanggal: '05 September 2025',
    gambar: '/aset/fasilitas_sekolah.jpg',
    deskripsi: 'Aktivitas belajar tematik interaktif di lingkungan sentra pembelajaran yang nyaman, bersih, serta menstimulasi eksplorasi mandiri peserta didik.',
  },
  {
    id: 5,
    kategori: 'ibadah',
    labelKategori: 'Ibadah & Tilawati',
    judul: 'Pembiasaan Shalat Dhuha & Bimbingan Tilawati Pagi',
    tanggal: 'Rutin Setiap Hari',
    gambar: '/aset/kegiatan_qita_show.jpg',
    deskripsi: 'Mengawali hari dengan shalat dhuha berjamaah di mushola, tilawah Al-Qur\'an metode Tilawati, hafalan hadits pendek, dan doa keselamatan bersama asatidz.',
  },
  {
    id: 6,
    kategori: 'kepanduan',
    labelKategori: 'Outbound & Karakter',
    judul: 'Sekolah Malam Berkarakter (SBBS) & QiTa Fun Camp',
    tanggal: 'Agenda Semesteran',
    gambar: '/aset/kegiatan_upacara_pramuka.jpg',
    deskripsi: 'Perkemahan santri cilik menginap di sekolah yang mengajarkan kemandirian tidur tanpa orang tua, tahajud bersama, muhasabah adab, dan outbound gembira.',
  },
];

export default function HalamanGaleriKegiatan() {
  const [modalFoto, setModalFoto] = useState(null);

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Galeri</span>
            <span>/</span>
            <span className="aktif">Galeri Kegiatan</span>
          </div>
          <h1 className="judul-halaman-sub">Galeri Dokumentasi &amp; Kegiatan</h1>
          <p className="subjudul-halaman-sub">
            Menyajikan rekaman visual kehangatan belajar, pentas seni kreasi, kepanduan, dan pembiasaan adab islami di lingkungan SD Qaryah Thayyibah Purwokerto.
          </p>
        </div>
      </section>

      {/* Konten Utama Galeri Kegiatan */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Grid Foto & Kartu Dokumentasi */}
          <div className="grid-galeri-foto-koleksi">
            {DAFTAR_GALERI.map((item) => (
              <div key={item.id} className="kartu-foto-galeri-item">
                <div
                  className="wadah-gambar-galeri"
                  onClick={() => setModalFoto(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setModalFoto(item)}
                >
                  <img
                    src={item.gambar}
                    alt={item.judul}
                    className="gambar-galeri-preview"
                    loading="lazy"
                  />
                  <div className="overlay-hover-galeri">
                    <Maximize2 size={24} className="ikon-zoom-galeri" />
                    <span>Perbesar Foto</span>
                  </div>
                  <span className="lencana-kategori-galeri">{item.labelKategori}</span>
                </div>

                <div className="konten-teks-galeri">
                  <div className="meta-tanggal-galeri">
                    <Calendar size={14} />
                    <span>{item.tanggal}</span>
                  </div>
                  <h3 className="judul-foto-galeri">{item.judul}</h3>
                  <p className="deskripsi-foto-galeri">{item.deskripsi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modal Lightbox Perbesar Foto */}
      {modalFoto && (
        <div
          className="modal-lightbox-latar"
          onClick={() => setModalFoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="kotak-modal-lightbox"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="tombol-tutup-lightbox"
              onClick={() => setModalFoto(null)}
              aria-label="Tutup foto"
            >
              <X size={22} />
            </button>
            <div className="bingkai-foto-lightbox">
              <img
                src={modalFoto.gambar}
                alt={modalFoto.judul}
                className="gambar-foto-lightbox"
              />
            </div>
            <div className="keterangan-bawah-lightbox">
              <div className="baris-kategori-lightbox">
                <span className="chip-lightbox-kategori">{modalFoto.labelKategori}</span>
                <span className="tanggal-lightbox">{modalFoto.tanggal}</span>
              </div>
              <h3 className="judul-lightbox">{modalFoto.judul}</h3>
              <p className="deskripsi-lightbox">{modalFoto.deskripsi}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

