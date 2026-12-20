import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Award,
  Medal,
  Calendar,
  Users,
  ArrowRight,
  Maximize2,
  X,
  Camera,
} from 'lucide-react';

// Data Prestasi Siswa Terverifikasi SD Qaryah Thayyibah Purwokerto (SD Qita)
// Format kartu kotak siap foto dokumentasi
const DAFTAR_PRESTASI = [
  {
    id: 1,
    kategori: 'keagamaan',
    labelKategori: 'Tahfidz & Keagamaan',
    judul: 'Juara 1 Lomba Tahfidz Al-Qur\'an Juz 30',
    tingkat: 'Tingkat Kabupaten Banyumas',
    tahun: '2025',
    peraih: 'Ahmad Faris & Tim Tahfidz Cilik',
    tipe: 'Piala Juara 1',
    foto: '/aset/kegiatan_qita_show.jpg',
    deskripsi: 'Memperagakan kelancaran hafalan tajwid, fashahah, dan adab tilawah pada ajang Festival Pelajar Muslim se-Kabupaten.',
  },
  {
    id: 2,
    kategori: 'akademik',
    labelKategori: 'Akademik & Sains',
    judul: 'Juara 2 Olimpiade Sains Kuark & Nalar Ilmiah',
    tingkat: 'Tingkat Karesidenan Banyumas',
    tahun: '2025',
    peraih: 'Rania Salsabila Putri',
    tipe: 'Piala Juara 2',
    foto: '/aset/hero_sd_qita.jpg',
    deskripsi: 'Pencapaian nalar berpikir kritis dalam eksperimen sains kontekstual dan pemecahan studi kasus ekologi lingkungan hidup.',
  },
  {
    id: 3,
    kategori: 'olahraga',
    labelKategori: 'Olahraga & Ketangkasan',
    judul: 'Medali Emas Kejuaraan Bulu Tangkis Pelajar',
    tingkat: 'Tingkat Kabupaten Banyumas',
    tahun: '2025',
    peraih: 'Muhammad Zaki Pratama',
    tipe: 'Medali Emas',
    foto: '/aset/fasilitas_sekolah.jpg',
    deskripsi: 'Berhasil meraih podium tertinggi dalam nomor tunggal putra kejuaraan antarsekolah dasar se-Kabupaten.',
  },
  {
    id: 4,
    kategori: 'seni',
    labelKategori: 'Seni & Budaya',
    judul: 'Karya Terbaik Gelar Seni Rupa & Kriya P5',
    tingkat: 'Tingkat Kecamatan Kedungbanteng',
    tahun: '2024',
    peraih: 'Siswa Angkatan Kreatif SD Qita',
    tipe: 'Penghargaan Karya Terbaik',
    foto: '/aset/kegiatan_qita_show.jpg',
    deskripsi: 'Apresiasi karya seni daur ulang ramah lingkungan dan instalasi kearifan lokal Banyumasan pada pameran P5.',
  },
  {
    id: 5,
    kategori: 'kepanduan',
    labelKategori: 'Kepanduan & Pramuka',
    judul: 'Regu Berprestasi Tinggi Kemah Penggalang',
    tingkat: 'Kwartir Banyumas',
    tahun: '2024',
    peraih: 'Regu Elang & Melati SD Qita',
    tipe: 'Regu Berprestasi',
    foto: '/aset/kegiatan_upacara_pramuka.jpg',
    deskripsi: 'Unggul dalam ketangkasan pionering, sandi morse, kemandirian tenda, serta kedisiplinan pembiasaan 5S.',
  },
  {
    id: 6,
    kategori: 'akademik',
    labelKategori: 'Bahasa & Komunikasi',
    judul: 'Juara 1 Storytelling & Pidato Santun Anak',
    tingkat: 'Tingkat Kabupaten Banyumas',
    tahun: '2024',
    peraih: 'Aisyah Humaira',
    tipe: 'Piala Juara 1',
    foto: '/aset/hero_sd_qita.jpg',
    deskripsi: 'Menyajikan kisah inspiratif islami dwibahasa (Indonesia & Inggris) dengan artikulasi lugas, ramah, dan berkarakter.',
  },
  {
    id: 7,
    kategori: 'keagamaan',
    labelKategori: 'Tahfidz & Keagamaan',
    judul: 'Predikat Mumtaz Tartil Al-Qur\'an Tilawati',
    tingkat: 'Sertifikasi Munaqasyah',
    tahun: '2024',
    peraih: '28 Santri Angkatan 2024',
    tipe: 'Sertifikat Mumtaz',
    foto: '/aset/kegiatan_qita_show.jpg',
    deskripsi: 'Seluruh peserta munaqasyah dinyatakan lulus dengan predikat memuaskan berstandar Tilawati Pusat.',
  },
  {
    id: 8,
    kategori: 'olahraga',
    labelKategori: 'Olahraga & Ketangkasan',
    judul: 'Juara 3 Turnamen Futsal Cilik Persahabatan',
    tingkat: 'Tingkat Kabupaten',
    tahun: '2024',
    peraih: 'Tim Sepak Bola SD Qita',
    tipe: 'Piala Juara 3',
    foto: '/aset/kegiatan_upacara_pramuka.jpg',
    deskripsi: 'Menunjukkan kerja sama solid, ketangguhan fisik, dan sportivitas permainan di hadapan puluhan sekolah.',
  },
];

const KATEGORI_FILTER = [
  { id: 'semua', label: 'Semua Prestasi' },
  { id: 'keagamaan', label: 'Tahfidz & Keagamaan' },
  { id: 'akademik', label: 'Akademik & Bahasa' },
  { id: 'olahraga', label: 'Olahraga' },
  { id: 'seni', label: 'Seni & Budaya' },
  { id: 'kepanduan', label: 'Kepanduan' },
];

export default function HalamanGaleriPrestasi() {
  const [filterAktif, setFilterAktif] = useState('semua');
  const [modalFoto, setModalFoto] = useState(null);

  const daftarTersaring =
    filterAktif === 'semua'
      ? DAFTAR_PRESTASI
      : DAFTAR_PRESTASI.filter((item) => item.kategori === filterAktif);

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman Minimalis */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Galeri</span>
            <span>/</span>
            <span className="aktif">Prestasi Siswa</span>
          </div>
          <h1 className="judul-halaman-sub">Galeri Prestasi &amp; Juara Siswa</h1>
          <p className="subjudul-halaman-sub">
            Dokumentasi foto dan rekam jejak capaian peserta didik SD Qaryah Thayyibah Purwokerto dalam berbagai ajang kejuaraan resmi.
          </p>
        </div>
      </section>

      {/* Konten Utama: Grid Kartu Kotak Foto */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Tombol Filter Kategori Clean */}
          <div className="baris-filter-prestasi-kotak">
            {KATEGORI_FILTER.map((kat) => (
              <button
                key={kat.id}
                type="button"
                className={`tombol-tab-kotak ${filterAktif === kat.id ? 'aktif' : ''}`}
                onClick={() => setFilterAktif(kat.id)}
              >
                {kat.label}
                {kat.id === 'semua' && ` (${DAFTAR_PRESTASI.length})`}
              </button>
            ))}
          </div>

          {/* Grid Kartu Kotak Bersih untuk Foto */}
          <div className="grid-prestasi-kotak-foto">
            {daftarTersaring.map((item) => (
              <div key={item.id} className="kartu-prestasi-kotak-item">
                {/* Kotak Wadah Foto (Square / 1:1 Aspect Ratio) */}
                <div
                  className="wadah-foto-prestasi-kotak"
                  onClick={() => setModalFoto(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setModalFoto(item)}
                >
                  {item.foto ? (
                    <img
                      src={item.foto}
                      alt={item.judul}
                      className="gambar-prestasi-kotak"
                      loading="lazy"
                    />
                  ) : (
                    <div className="placeholder-foto-prestasi">
                      <Camera size={36} strokeWidth={1.5} />
                      <span>Foto Prestasi</span>
                    </div>
                  )}

                  {/* Lencana Kategori di atas foto */}
                  <span className="lencana-kategori-atas-foto">{item.labelKategori}</span>

                  {/* Lencana Tahun di sudut kanan atas foto */}
                  <span className="lencana-tahun-atas-foto">{item.tahun}</span>

                  {/* Overlay hover untuk zoom */}
                  <div className="overlay-hover-foto-prestasi">
                    <Maximize2 size={22} />
                    <span>Lihat Foto Penuh</span>
                  </div>
                </div>

                {/* Konten Informasi di Bawah Foto */}
                <div className="konten-bawah-foto-prestasi">
                  <div className="baris-tingkat-prestasi">
                    <span className="badge-tingkat-prestasi">{item.tingkat}</span>
                    <span className="badge-tipe-prestasi">{item.tipe}</span>
                  </div>

                  <h3 className="judul-prestasi-kotak">{item.judul}</h3>

                  <div className="peraih-prestasi-kotak">
                    <Users size={14} className="ikon-peraih" />
                    <span>{item.peraih}</span>
                  </div>

                  <p className="deskripsi-prestasi-kotak">{item.deskripsi}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Banner Ajakan PPDB Minimalis Clean */}
          <div className="kartu-cta-clean" style={{ marginTop: '48px' }}>
            <div className="isi-cta-clean">
              <h3 className="judul-cta-clean">Kembangkan Bakat &amp; Karakter Ananda di SD Qita</h3>
              <p className="deskripsi-cta-clean">
                Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 telah dibuka dengan sistem observasi ramah anak.
              </p>
            </div>
            <Link to="/ppdb/pendaftaran" className="tombol-cta-clean">
              <span>Daftar PPDB Online</span>
              <ArrowRight size={15} strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      </section>

      {/* Modal Lightbox Perbesar Foto Prestasi */}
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
                src={modalFoto.foto}
                alt={modalFoto.judul}
                className="gambar-foto-lightbox"
              />
            </div>
            <div className="keterangan-bawah-lightbox">
              <div className="baris-kategori-lightbox">
                <span className="chip-lightbox-kategori">{modalFoto.labelKategori}</span>
                <span className="tanggal-lightbox">{modalFoto.tingkat} • {modalFoto.tahun}</span>
              </div>
              <h3 className="judul-lightbox">{modalFoto.judul}</h3>
              <p className="deskripsi-lightbox">{modalFoto.deskripsi}</p>
              <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#15803D', fontWeight: 600, fontSize: '0.9rem' }}>
                <Users size={16} />
                <span>Peraih: {modalFoto.peraih} ({modalFoto.tipe})</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
