import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowRight,
  ShieldCheck,
  Award,
  Sparkles,
  BookOpen,
  Compass,
  CheckCircle2,
  MapPin,
  Phone,
  GraduationCap,
  HeartHandshake,
  Heart,
  Calendar,
  Send,
  MessageSquare,
  Play,
  ExternalLink,
  Check,
} from 'lucide-react';
import { ambilTestimoniPublik, kirimTestimoni } from '../services/layananApi';

// Halaman Beranda Resmi SD Qaryah Thayyibah Purwokerto (SD Qita)
export default function HalamanBeranda({ profilSekolah }) {
  // Identitas Resmi Sekolah yang Terverifikasi
  const namaSekolah = 'SD Qaryah Thayyibah Purwokerto';
  const singkatanSekolah = 'SD Qita';
  const alamat =
    'Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152';
  const telepon = '083131555501';
  const namaKepala = 'Ust. Muhammad Syaifuddin, S.TP.';
  const jabatanKepala = 'Kepala Sekolah';

  // State Testimoni Real-Time & Formulir Pengajuan
  const [daftarTestimoni, setDaftarTestimoni] = useState([]);
  const [memuatTestimoni, setMemuatTestimoni] = useState(true);
  const [formulirTestimoni, setFormulirTestimoni] = useState({
    nama_pengirim: '',
    kategori_pengirim: 'Orang Tua/Wali',
    isi_testimoni: '',
  });
  const [statusKirimTestimoni, setStatusKirimTestimoni] = useState({
    sedangMengirim: false,
    sukses: false,
    pesan: '',
  });

  // Muat Testimoni Terverifikasi dari API & Pasang Listener Real-time
  useEffect(() => {
    let aktif = true;

    const muatTestimoni = async () => {
      try {
        const respon = await ambilTestimoniPublik();
        if (aktif && respon.sukses && Array.isArray(respon.data)) {
          setDaftarTestimoni(respon.data.slice(0, 3));
        }
      } catch (err) {
        console.warn('Gagal memuat testimoni publik:', err);
      } finally {
        if (aktif) setMemuatTestimoni(false);
      }
    };

    muatTestimoni();

    let socket;
    try {
      // Saat development, Vite proxy menangani /socket.io → backend port 5000
      socket = io({
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 3,
      });

      socket.on('testimoni_diperbarui', (dataBaru) => {
        if (aktif && Array.isArray(dataBaru)) {
          setDaftarTestimoni(dataBaru.slice(0, 3));
        }
      });
    } catch (err) {
      console.warn('Socket real-time tidak aktif:', err);
    }

    return () => {
      aktif = false;
      if (socket) socket.disconnect();
    };
  }, []);

  const tanganiKirimTestimoni = async (e) => {
    e.preventDefault();

    if (formulirTestimoni.nama_pengirim.trim().length < 3) {
      setStatusKirimTestimoni({
        sedangMengirim: false,
        sukses: false,
        pesan: 'Nama pengirim minimal 3 karakter.',
      });
      return;
    }

    if (formulirTestimoni.isi_testimoni.trim().length < 15) {
      setStatusKirimTestimoni({
        sedangMengirim: false,
        sukses: false,
        pesan: 'Isi testimoni minimal 15 karakter agar bermakna.',
      });
      return;
    }

    setStatusKirimTestimoni({ sedangMengirim: true, sukses: false, pesan: '' });

    try {
      const respon = await kirimTestimoni(formulirTestimoni);
      if (respon.sukses) {
        setStatusKirimTestimoni({
          sedangMengirim: false,
          sukses: true,
          pesan:
            respon.pesan ||
            'Terima kasih! Testimoni Anda berhasil dikirim dan langsung ditampilkan.',
        });

        // Langsung perbarui daftar testimoni di UI secara instan
        if (respon.data) {
          setDaftarTestimoni((prev) => [respon.data, ...prev.filter((t) => t.id_testimoni !== respon.data.id_testimoni)].slice(0, 3));
        }

        // Ambil data terbaru dari backend untuk sinkronisasi
        try {
          const responTerbaru = await ambilTestimoniPublik();
          if (responTerbaru.sukses && Array.isArray(responTerbaru.data)) {
            setDaftarTestimoni(responTerbaru.data.slice(0, 3));
          }
        } catch (_) {}

        setFormulirTestimoni({
          nama_pengirim: '',
          kategori_pengirim: 'Orang Tua/Wali',
          isi_testimoni: '',
        });
      } else {
        setStatusKirimTestimoni({
          sedangMengirim: false,
          sukses: false,
          pesan: respon.pesan || 'Gagal mengirim testimoni. Silakan coba kembali.',
        });
      }
    } catch (err) {
      setStatusKirimTestimoni({
        sedangMengirim: false,
        sukses: false,
        pesan: 'Terjadi kendala jaringan saat mengirimkan testimoni.',
      });
    }
  };

  // Inisialisasi Peta Leaflet (OpenStreetMap) dengan Koordinat Resmi
  const wadahPetaRef = useRef(null);
  const petaInstansiRef = useRef(null);

  useEffect(() => {
    if (wadahPetaRef.current && !petaInstansiRef.current) {
      const koordinat = [-7.3979804, 109.2163298];
      const peta = L.map(wadahPetaRef.current, {
        center: koordinat,
        zoom: 16,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> kontributor',
        maxZoom: 19,
      }).addTo(peta);

      const ikonPenanda = L.divIcon({
        className: 'penanda-peta-sd-qita',
        html: `
          <div style="transform: translate(-50%, -100%);">
            <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 6px rgba(0,0,0,0.25));">
              <path d="M17 0C7.61116 0 0 7.61116 0 17C0 29.75 17 42 17 42C17 42 34 29.75 34 17C34 7.61116 26.3888 0 17 0Z" fill="#14532D"/>
              <circle cx="17" cy="17" r="8" fill="#FFFFFF"/>
              <circle cx="17" cy="17" r="4" fill="#16A34A"/>
            </svg>
          </div>
        `,
        iconSize: [34, 42],
        iconAnchor: [17, 42],
        popupAnchor: [0, -36],
      });

      const penanda = L.marker(koordinat, { icon: ikonPenanda }).addTo(peta);
      penanda
        .bindPopup(
          `
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; line-height: 1.45; padding: 4px 2px;">
            <strong style="color: #14532D; font-size: 14px; display: block; margin-bottom: 4px;">SD Qaryah Thayyibah Purwokerto</strong>
            <p style="margin: 0; color: #4B5563;">Gg. Kampus, Dusun III, Karangsalam Kidul, Kedungbanteng, Banyumas 53152</p>
          </div>
        `
        )
        .openPopup();

      petaInstansiRef.current = peta;

      const timerResize = setTimeout(() => {
        if (petaInstansiRef.current && wadahPetaRef.current) {
          try {
            petaInstansiRef.current.invalidateSize();
          } catch (_) {}
        }
      }, 250);

      return () => {
        clearTimeout(timerResize);
        if (petaInstansiRef.current) {
          petaInstansiRef.current.remove();
          petaInstansiRef.current = null;
        }
      };
    }

    return () => {
      if (petaInstansiRef.current) {
        petaInstansiRef.current.remove();
        petaInstansiRef.current = null;
      }
    };
  }, []);

  return (
    <div className="halaman-beranda-utama">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (DUA KOLOM BERIMBANG, FOTO UTAMA TANPA OVERLAY PENGHALANG) */}
      {/* ========================================================================= */}
      <section className="seksi-hero-beranda">
        <div className="wadah-halaman">
          <div className="susunan-hero-grid">
            {/* Bagian Kiri: Identitas, Headline, Deskripsi, & Tombol Aksi */}
            <div className="kolom-teks-hero">
              <div className="lencana-hero-pemberitahuan">
                <ShieldCheck size={16} strokeWidth={2.2} className="ikon-lencana-hero" />
                <span>Sekolah Ramah Anak &amp; Berkarakter Islami</span>
              </div>

              <h1 className="judul-utama-hero">
                Pendidikan Dasar Berbasis Fitrah, Beradab &amp; Ramah Anak
              </h1>

              <p className="deskripsi-hero">
                Selamat datang di <strong>SD Qaryah Thayyibah Purwokerto ({singkatanSekolah})</strong>.
                Kami menghadirkan ruang tumbuh kembang yang aman, ramah anak, dan berakar pada keteladanan
                adab islami, memadukan pembelajaran bermakna demi kemandirian dan kecerdasan ananda.
              </p>

              <div className="baris-tombol-aksi-hero">
                <Link to="/ppdb/pendaftaran" className="tombol-cta-hero primer">
                  <span>Daftar Siswa Baru (PPDB)</span>
                  <ArrowRight size={17} strokeWidth={2.2} />
                </Link>
                <Link to="/profil" className="tombol-cta-hero sekunder">
                  <span>Jelajahi Profil Sekolah</span>
                </Link>
              </div>

              <div className="ringkasan-keunggulan-hero">
                <div className="item-keunggulan-mini">
                  <CheckCircle2 size={16} strokeWidth={2.2} />
                  <span>Tahfidz &amp; Pembiasaan Adab</span>
                </div>
                <div className="item-keunggulan-mini">
                  <CheckCircle2 size={16} strokeWidth={2.2} />
                  <span>Lingkungan Belajar Ramah Anak</span>
                </div>
                <div className="item-keunggulan-mini">
                  <CheckCircle2 size={16} strokeWidth={2.2} />
                  <span>Sinergi Hangat Sekolah &amp; Orang Tua</span>
                </div>
              </div>
            </div>

            {/* Bagian Kanan: Foto Utama Sekolah Asli (Rasio 4:3, Tanpa Kotak Penutup) */}
            <div className="kolom-visual-hero">
              <div className="bingkai-foto-hero">
                <img
                  src="/aset/hero_sd_qita.jpg"
                  alt="Keluarga Besar &amp; Lingkungan Belajar SD Qaryah Thayyibah Purwokerto"
                  className="foto-utama-hero"
                  onError={(e) => {
                    e.currentTarget.src = '/aset/placeholder_hero_sd_qita.svg';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SEKILAS SD QITA (PROFIL RINGKAS LEMBAGA)                              */}
      {/* ========================================================================= */}
      <section className="seksi-sekilas-qita">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <span className="label-kategori-seksi">Mengenal Lembaga</span>
            <h2 className="judul-seksi-utama">Sekilas Tentang SD Qaryah Thayyibah Purwokerto</h2>
            <p className="keterangan-seksi-tengah">
              Menghadirkan model pendidikan dasar terpadu yang mendudukkan anak sesuai fitrahnya,
              membiasakan adab sebelum ilmu, dan menumbuhkan kecintaan belajar dalam suasana asri.
            </p>
          </div>

          <div className="grid-pilar-sekilas">
            <div className="kartu-pilar-sekilas">
              <div className="wadah-ikon-pilar">
                <Sparkles size={24} strokeWidth={2} />
              </div>
              <h3 className="judul-pilar">Pendidikan Berbasis Fitrah &amp; Adab</h3>
              <p className="isi-pilar">
                Setiap ananda dipandang unik dengan potensi kebaikan yang dianugerahkan Allah SWT.
                Kami menanamkan pembiasaan tauhid, sholat, dan budi pekerti dalam keseharian.
              </p>
            </div>

            <div className="kartu-pilar-sekilas">
              <div className="wadah-ikon-pilar">
                <Compass size={24} strokeWidth={2} />
              </div>
              <h3 className="judul-pilar">Pembelajaran Ramah Anak &amp; Bermakna</h3>
              <p className="isi-pilar">
                Proses belajar dirancang interaktif, ramah anak, dan bebas dari intimidasi. Siswa
                diajak mengeksplorasi fenomena nyata dan belajar dengan hati gembira.
              </p>
            </div>

            <div className="kartu-pilar-sekilas">
              <div className="wadah-ikon-pilar">
                <HeartHandshake size={24} strokeWidth={2} />
              </div>
              <h3 className="judul-pilar">Kemitraan Erat dengan Orang Tua</h3>
              <p className="isi-pilar">
                Pendidikan terbaik lahir dari keselarasan antara rumah dan sekolah. Kami
                mengedepankan sinergi harmonis demi mendampingi setiap tahapan tumbuh kembang anak.
              </p>
            </div>
          </div>

          <div className="tautan-aksi-tengah">
            <Link to="/profil" className="tombol-tautan-ringkas">
              <span>Pelajari Profil &amp; Visi Misi Selengkapnya</span>
              <ArrowRight size={16} strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SAMBUTAN KEPALA SEKOLAH (FOTO ASLI UST. MUHAMMAD SYAIFUDDIN, S.TP.)   */}
      {/* ========================================================================= */}
      <section className="seksi-sambutan-kepala">
        <div className="wadah-halaman">
          <div className="susunan-sambutan-grid">
            <div className="kolom-foto-kepala">
              <div className="bingkai-foto-kepala-resmi">
                <img
                  src="/aset/kepala_sekolah.jpg"
                  alt="Ust. Muhammad Syaifuddin, S.TP. - Kepala Sekolah SD Qita"
                  className="foto-kepala-sekolah-asli"
                />
                <div className="lencana-posisi-kepala">
                  <span className="nama-pimpinan">{namaKepala}</span>
                  <span className="jabatan-pimpinan">{jabatanKepala} {singkatanSekolah}</span>
                </div>
              </div>
            </div>

            <div className="kolom-pesan-kepala">
              <div className="lencana-hero-pemberitahuan">
                <GraduationCap size={15} strokeWidth={2} />
                <span>Pimpinan Sekolah</span>
              </div>

              <h2 className="judul-sambutan-resmi">
                Kepala Sekolah SD Qaryah Thayyibah Purwokerto
              </h2>

              <div className="isi-teks-sambutan">
                <p>
                  <strong>Assalamu&apos;alaikum Warahmatullahi Wabarakatuh.</strong>
                </p>
                <p>
                  Selamat datang di Website Resmi <strong>SD Qaryah Thayyibah Purwokerto (SD Qita)</strong>.
                  Website ini dihadirkan sebagai pintu informasi resmi mengenai profil kelembagaan,
                  arah pendidikan, serta layanan informasi bagi calon peserta didik dan seluruh orang tua/wali.
                </p>
                <div className="kotak-pemberitahuan-sambutan">
                  <p className="keterangan-placeholder-sambutan">
                    Naskah sambutan resmi Kepala Sekolah ({namaKepala}) saat ini sedang dalam proses
                    pemutakhiran oleh pihak sekolah dan akan segera dipublikasikan di halaman ini.
                  </p>
                </div>
                <p>
                  Untuk konsultasi pendaftaran siswa baru maupun informasi program pendidikan,
                  bapak/ibu dapat menghubungi narahubung resmi sekolah melalui nomor telepon <strong>{telepon}</strong>.
                </p>
              </div>

              <div className="tanda-tangan-blok">
                <div className="nama-tertanda">{namaKepala}</div>
                <div className="keterangan-tertanda">
                  {jabatanKepala} SD Qaryah Thayyibah Purwokerto
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. PROGRAM UNGGULAN SEKOLAH                                              */}
      {/* ========================================================================= */}
      <section className="seksi-program-unggulan-beranda">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <span className="label-kategori-seksi">Fokus Pembinaan</span>
            <h2 className="judul-seksi-utama">Program Unggulan SD Qita</h2>
            <p className="keterangan-seksi-tengah">
              Menghubungkan kedalaman nilai ketakwaan, kecakapan berpikir kritis, dan kemandirian budi pekerti.
            </p>
          </div>

          <div className="grid-program-unggulan-beranda">
            <div className="kartu-program-unggulan-item">
              <div className="ikon-program-unggulan">
                <Heart size={24} strokeWidth={2} />
              </div>
              <span className="kategori-program-chip">Budaya &amp; Karakter</span>
              <h3 className="judul-kartu-program">Program Budaya Islami</h3>
              <p className="deskripsi-kartu-program">
                Pembiasaan 5S (Salam, Sapa, Senyum, Sopan, Santun), tolong-menolong, disiplin 3T, budaya baca (literasi-numerasi), 5R, dan peduli lingkungan.
              </p>
            </div>

            <div className="kartu-program-unggulan-item">
              <div className="ikon-program-unggulan">
                <BookOpen size={24} strokeWidth={2} />
              </div>
              <span className="kategori-program-chip">Kurikulum &amp; Akademik</span>
              <h3 className="judul-kartu-program">Creative Curriculum &amp; Mapel Khas</h3>
              <p className="deskripsi-kartu-program">
                Perpaduan K13 &amp; Kurikulum Merdeka dengan moving class, sentra, dan muatan lokal (Bahasa Arab, Inggris, Jawa, PLH, Budaya Banyumasan).
              </p>
            </div>

            <div className="kartu-program-unggulan-item">
              <div className="ikon-program-unggulan">
                <Sparkles size={24} strokeWidth={2} />
              </div>
              <span className="kategori-program-chip">Bakat &amp; Minat</span>
              <h3 className="judul-kartu-program">Ekstrakurikuler Unggulan</h3>
              <p className="deskripsi-kartu-program">
                Wadah minat bakat terarah: Pramuka, Bulu Tangkis, Klub Sepak Bola, SAINS, Public Speaking, Seni Rupa, TIK (Komputer), dan Renang.
              </p>
            </div>

            <div className="kartu-program-unggulan-item">
              <div className="ikon-program-unggulan">
                <Compass size={24} strokeWidth={2} />
              </div>
              <span className="kategori-program-chip">Aktivitas &amp; Keislaman</span>
              <h3 className="judul-kartu-program">Aktivitas Penunjang &amp; Ibadah</h3>
              <p className="deskripsi-kartu-program">
                Sekolah Malam (SBBS), QiTa Fun Camp, Tilawati, Shalat Dhuha &amp; Dzuhur berjamaah, infaq Baitul Maal QT, serta Gelar Karya P5 QITA SHOW.
              </p>
            </div>
          </div>

          <div className="tautan-aksi-tengah">
            <Link to="/pendidikan/program-unggulan" className="tombol-tautan-ringkas">
              <span>Lihat Kurikulum &amp; Program Selengkapnya</span>
              <ArrowRight size={16} strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. ARTIKEL & KABAR RESMI SEKOLAH                                         */}
      {/* ========================================================================= */}
      <section className="seksi-artikel-beranda">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <span className="label-kategori-seksi">Warta &amp; Edukasi</span>
            <h2 className="judul-seksi-utama">Artikel &amp; Kabar Sekolah</h2>
            <p className="keterangan-seksi-tengah">
              Menyajikan warta kegiatan, pembinaan karakter budi pekerti, dan dinamika pembelajaran di lingkungan SD Qita.
            </p>
          </div>

          <div className="grid-artikel-beranda">
            {/* Artikel 1 */}
            <article className="kartu-artikel-item">
              <div className="wadah-gambar-artikel">
                <img
                  src="/aset/kegiatan_qita_show.jpg"
                  alt="Pagelaran Qita Show SD Qaryah Thayyibah Purwokerto"
                  className="gambar-artikel-item"
                />
                <span className="lencana-kategori-artikel">Seni &amp; Budaya</span>
              </div>
              <div className="konten-artikel-item">
                <div className="meta-artikel-item">
                  <Calendar size={14} strokeWidth={2} />
                  <span>Karya Siswa SD Qita</span>
                </div>
                <h3 className="judul-kartu-artikel">
                  Pentas Seni Qita Show: Mengukir Budi Pekerti Melalui Kreasi
                </h3>
                <p className="ringkasan-artikel-item">
                  Siswa-siswi SD Qita menampilkan ragam kreasi seni peran, busana adat nusantara, dan pesan moral luhur dalam pagelaran tahunan yang penuh percaya diri.
                </p>
                <Link to="/pendidikan/kegiatan" className="tautan-baca-artikel">
                  <span>Lihat Kegiatan</span>
                  <ArrowRight size={15} strokeWidth={2.2} />
                </Link>
              </div>
            </article>

            {/* Artikel 2 */}
            <article className="kartu-artikel-item">
              <div className="wadah-gambar-artikel">
                <img
                  src="/aset/hero_sd_qita.jpg"
                  alt="Pelatihan Kesiapsiagaan dan Mitigasi Bencana SD Qita"
                  className="gambar-artikel-item"
                />
                <span className="lencana-kategori-artikel">Edukasi Lingkungan</span>
              </div>
              <div className="konten-artikel-item">
                <div className="meta-artikel-item">
                  <Calendar size={14} strokeWidth={2} />
                  <span>Kesiapsiagaan Sekolah</span>
                </div>
                <h3 className="judul-kartu-artikel">
                  Edukasi Mitigasi Bencana &amp; Kesiapsiagaan Lingkungan
                </h3>
                <p className="ringkasan-artikel-item">
                  SD Qita membekali seluruh peserta didik dan pengajar dengan wawasan tanggap bencana, melatih ketangguhan diri dan kepedulian terhadap keselamatan bersama.
                </p>
                <Link to="/pendidikan/kegiatan" className="tautan-baca-artikel">
                  <span>Lihat Kegiatan</span>
                  <ArrowRight size={15} strokeWidth={2.2} />
                </Link>
              </div>
            </article>

            {/* Artikel 3 */}
            <article className="kartu-artikel-item">
              <div className="wadah-gambar-artikel">
                <img
                  src="/aset/kegiatan_upacara_pramuka.jpg"
                  alt="Upacara Bendera dan Kepanduan Siswa SD Qita"
                  className="gambar-artikel-item"
                />
                <span className="lencana-kategori-artikel">Karakter &amp; Kedisiplinan</span>
              </div>
              <div className="konten-artikel-item">
                <div className="meta-artikel-item">
                  <Calendar size={14} strokeWidth={2} />
                  <span>Pembiasaan Harian</span>
                </div>
                <h3 className="judul-kartu-artikel">
                  Penempaan Karakter Disiplin &amp; Cinta Tanah Air Lewat Kepanduan
                </h3>
                <p className="ringkasan-artikel-item">
                  Pembiasaan upacara bendera dan kegiatan kepanduan di halaman kampus SD Qita melatih kepemimpinan, persaudaraan, dan adab hormat kepada sesama.
                </p>
                <Link to="/pendidikan/kegiatan" className="tautan-baca-artikel">
                  <span>Lihat Kegiatan</span>
                  <ArrowRight size={15} strokeWidth={2.2} />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. VIDEO PROFIL SEKOLAH (YOUTUBE EMBED DENGAN INTERAKSI PENGUNJUNG)       */}
      {/* ========================================================================= */}
      <section className="seksi-video-profil-beranda">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <span className="label-kategori-seksi">Kanal Visual Resmi</span>
            <h2 className="judul-seksi-utama">Video Profil SD Qaryah Thayyibah Purwokerto</h2>
            <p className="keterangan-seksi-tengah">
              Simak sekilas profil, dinamika kebersamaan, dan kehangatan proses belajar mengajar di SD Qita.
            </p>
          </div>

          <div className="wadah-video-bingkai-premium">
            <div className="rasio-video-16-9">
              <iframe
                src="https://www.youtube-nocookie.com/embed/Xrfd-Hf7roM?rel=0&modestbranding=1"
                title="Profil SD Qaryah Thayyibah Purwokerto"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="iframe-video-profil"
              ></iframe>
            </div>

            <div className="keterangan-bawah-video">
              <div className="meta-video-kiri">
                <Play size={16} strokeWidth={2} className="ikon-video-kecil" />
                <span>Video Dokumentasi Profil SD Qaryah Thayyibah Purwokerto (SD Qita)</span>
              </div>
              <a
                href="https://www.youtube.com/watch?v=Xrfd-Hf7roM"
                target="_blank"
                rel="noopener noreferrer"
                className="tautan-eksternal-video"
              >
                <span>Buka di YouTube</span>
                <ExternalLink size={14} strokeWidth={2} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. TESTIMONI (REAL-TIME, MAKS 3, + FORMULIR PENGAJUAN DIMODERASI)        */}
      {/* ========================================================================= */}
      <section className="seksi-testimoni-beranda">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <span className="label-kategori-seksi">Apresiasi &amp; Ulasan</span>
            <h2 className="judul-seksi-utama">Testimoni Orang Tua &amp; Sahabat SD Qita</h2>
            <p className="keterangan-seksi-tengah">
              Pengalaman nyata dari keluarga besar yang telah mempercayakan pendidikan ananda di SD
              Qaryah Thayyibah Purwokerto.
            </p>
          </div>

          <div className="susunan-testimoni-grid">
            {/* Kolom Kiri: 3 Testimoni Publik Terverifikasi */}
            <div className="kolom-daftar-testimoni">
              <div className="kepala-kartu-testimoni-publik">
                <MessageSquare size={18} strokeWidth={2} />
                <span>Testimoni Pilihan Terverifikasi</span>
              </div>

              {memuatTestimoni ? (
                <div className="kotak-memuat-testimoni">
                  <span>Memuat testimoni publik...</span>
                </div>
              ) : daftarTestimoni.length === 0 ? (
                <div className="kotak-testimoni-kosong">
                  <span>Belum ada testimoni yang ditampilkan.</span>
                </div>
              ) : (
                <div className="daftar-kartu-testimoni">
                  {daftarTestimoni.map((item) => (
                    <div key={item.id_testimoni} className="kartu-testimoni-item">
                      <div className="tanda-kutip-testimoni">&ldquo;</div>
                      <p className="isi-teks-testimoni">{item.isi_testimoni}</p>
                      <div className="profil-pengirim-testimoni">
                        <div className="inisial-avatar-testimoni">
                          {item.nama_pengirim ? item.nama_pengirim.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="nama-pengirim-testimoni">{item.nama_pengirim}</div>
                          <span className="kategori-pengirim-badge">
                            {item.kategori_pengirim || 'Orang Tua/Wali'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Kolom Kanan: Formulir Pengajuan Testimoni Baru */}
            <div className="kolom-formulir-testimoni">
              <div className="kartu-formulir-testimoni-wadah">
                <h3 className="judul-formulir-testimoni">Bagikan Pengalaman Anda</h3>
                <p className="sub-formulir-testimoni">
                  Apresiasi dan masukan Anda sangat bermakna. Setiap testimoni yang dikirimkan
                  akan melalui moderasi pengelola sebelum ditampilkan di website.
                </p>

                {statusKirimTestimoni.pesan && (
                  <div
                    className={`pemberitahuan-kirim-testimoni ${
                      statusKirimTestimoni.sukses ? 'sukses' : 'galat'
                    }`}
                  >
                    {statusKirimTestimoni.sukses ? (
                      <Check size={17} strokeWidth={2.4} />
                    ) : (
                      <ShieldCheck size={17} strokeWidth={2.4} />
                    )}
                    <span>{statusKirimTestimoni.pesan}</span>
                  </div>
                )}

                <form onSubmit={tanganiKirimTestimoni} className="form-pengajuan-testimoni">
                  <div className="grup-input-testimoni">
                    <label htmlFor="input-nama-testimoni">Nama Lengkap / Panggilan *</label>
                    <input
                      id="input-nama-testimoni"
                      type="text"
                      required
                      placeholder="Contoh: Orang Tua Ananda / Alumni / Pengunjung"
                      value={formulirTestimoni.nama_pengirim}
                      onChange={(e) =>
                        setFormulirTestimoni({
                          ...formulirTestimoni,
                          nama_pengirim: e.target.value,
                        })
                      }
                      maxLength={120}
                    />
                  </div>

                  <div className="grup-input-testimoni">
                    <label htmlFor="pilih-kategori-testimoni">Kategori Pengirim *</label>
                    <select
                      id="pilih-kategori-testimoni"
                      value={formulirTestimoni.kategori_pengirim}
                      onChange={(e) =>
                        setFormulirTestimoni({
                          ...formulirTestimoni,
                          kategori_pengirim: e.target.value,
                        })
                      }
                    >
                      <option value="Orang Tua/Wali">Orang Tua / Wali Siswa</option>
                      <option value="Alumni">Alumni</option>
                      <option value="Pengunjung">Tamu / Pengunjung Sekolah</option>
                    </select>
                  </div>

                  <div className="grup-input-testimoni">
                    <label htmlFor="area-isi-testimoni">
                      Testimoni / Ulasan * ({formulirTestimoni.isi_testimoni.length}/1000)
                    </label>
                    <textarea
                      id="area-isi-testimoni"
                      rows={4}
                      required
                      placeholder="Tuliskan pengalaman atau kesan Anda mengenai pembinaan di SD Qita..."
                      value={formulirTestimoni.isi_testimoni}
                      onChange={(e) =>
                        setFormulirTestimoni({
                          ...formulirTestimoni,
                          isi_testimoni: e.target.value,
                        })
                      }
                      maxLength={1000}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={statusKirimTestimoni.sedangMengirim}
                    className="tombol-kirim-testimoni"
                  >
                    <Send size={16} strokeWidth={2.2} />
                    <span>
                      {statusKirimTestimoni.sedangMengirim
                        ? 'Mengirimkan...'
                        : 'Kirimkan Testimoni'}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. LOKASI & KONTAK SEKOLAH (INFO KARTU + PETA LEAFLET OPENSTREETMAP)     */}
      {/* ========================================================================= */}
      <section className="seksi-lokasi-beranda" id="lokasi-kontak">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <span className="label-kategori-seksi">Aksesibilitas &amp; Lokasi</span>
            <h2 className="judul-seksi-utama">Lokasi &amp; Kontak Resmi</h2>
            <p className="keterangan-seksi-tengah">
              Kunjungi langsung lingkungan belajar SD Qita atau hubungi kami untuk informasi seputar
              program dan pendaftaran siswa baru.
            </p>
          </div>

          <div className="susunan-lokasi-grid">
            {/* Kolom Kiri: Rincian Kontak Terverifikasi */}
            <div className="kolom-informasi-kontak-sekolah">
              <div className="kartu-kontak-sekolah-resmi">
                <div className="nama-instansi-kontak">
                  <h3>{namaSekolah}</h3>
                  <span className="tag-jenjang-kontak">Sekolah Dasar Ramah Anak</span>
                </div>

                <div className="daftar-baris-kontak-resmi">
                  <div className="baris-info-kontak-item">
                    <div className="wadah-ikon-kontak-lingkar">
                      <MapPin size={18} strokeWidth={2} />
                    </div>
                    <div>
                      <div className="label-baris-kontak">Alamat Kampus</div>
                      <div className="nilai-baris-kontak">{alamat}</div>
                    </div>
                  </div>

                  <div className="baris-info-kontak-item">
                    <div className="wadah-ikon-kontak-lingkar">
                      <Phone size={18} strokeWidth={2} />
                    </div>
                    <div>
                      <div className="label-baris-kontak">Telepon Resmi</div>
                      <div className="nilai-baris-kontak">{telepon}</div>
                    </div>
                  </div>


                </div>

                <div className="baris-tombol-kontak-aksi">
                  <a
                    href="https://www.google.com/maps/place/SD+Qaryah+Thayyibah+Purwokerto/@-7.3979804,109.2163298,17z/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tombol-kontak-aksi primer"
                  >
                    <ExternalLink size={16} strokeWidth={2.2} />
                    <span>Petunjuk Rute (Google Maps)</span>
                  </a>
                  <a
                    href="https://wa.me/+6283131555501"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tombol-kontak-aksi sekunder"
                  >
                    <Phone size={16} strokeWidth={2.2} />
                    <span>Hubungi +62 831-3155-5501</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Peta Interaktif Leaflet (OpenStreetMap) */}
            <div className="kolom-peta-leaflet-sekolah">
              <div className="bingkai-peta-leaflet">
                <div ref={wadahPetaRef} className="wadah-kontainer-peta-leaflet" />
                <div className="keterangan-bawah-peta">
                  <span>Peta Lokasi SD Qaryah Thayyibah Purwokerto</span>
                  <span className="koordinat-teks">-7.3979804, 109.2163298</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
