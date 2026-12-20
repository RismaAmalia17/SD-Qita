import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Award,
  Users,
} from 'lucide-react';

// Halaman Khusus: Kegiatan Sekolah & Ekstrakurikuler SD Qita
export default function HalamanKegiatanSekolah() {
  const pembiasaanRutin = [
    {
      kategori: 'Harian (07.00 – 07.15)',
      judul: 'Penyambutan Siswa & Budaya 5S',
      uraian: 'Asatidz menyambut kedatangan peserta didik dengan senyum, sapa, salam, sopan, dan santun untuk membangun rasa aman serta antusiasme anak.',
    },
    {
      kategori: 'Harian (07.15 – 08.00)',
      judul: 'Semangat Pagi, Dhuha & Tilawati',
      uraian: 'Senam ceria / upacara / apel pagi, dilanjutkan shalat dhuha berjamaah, hafalan doa harian dan hadits pilihan, cerita pagi inspiratif, serta bimbingan mengaji metode Tilawati.',
    },
    {
      kategori: 'Harian (Sesi KBM)',
      judul: 'Senam Otak & Pojok Belajar',
      uraian: 'Penyegaran fokus melalui senam otak (brain gym), pembelajaran tematik integratif kontekstual, dan penguatan materi mandiri di pojok belajar.',
    },
    {
      kategori: 'Harian (11.45 – 13.00)',
      judul: 'Shalat Dzuhur Berjamaah & Refleksi',
      uraian: 'Makan siang bergizi bersama, shalat dzuhur berjamaah di mushola sekolah, serta penutupan sesi dengan evaluasi kesan, pesan, dan motivasi berakhlak mulia.',
    },
  ];

  const ekstrakurikulerPilihan = [
    {
      nama: 'Pramuka',
      bidang: 'Kepanduan & Karakter',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Melatih kemandirian, kedisiplinan, kepemimpinan regu, keterampilan bertahan, dan kecintaan pada alam.',
    },
    {
      nama: 'Bulu Tangkis',
      bidang: 'Olahraga & Ketangkasan',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Melatih kelincahan gerak, koordinasi mata-tangan, stamina fisik, dan sportivitas permainan.',
    },
    {
      nama: 'Klub Sepak Bola',
      bidang: 'Olahraga & Kerja Sama Tim',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Membangun kebugaran jasmani, teknik dasar sepak bola, kerja sama tim, dan semangat pantang menyerah.',
    },
    {
      nama: 'SAINS',
      bidang: 'Nalar Ilmiah & Eksplorasi',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Praktikum sains seru, percobaan alamiah ramah anak, dan memupuk rasa ingin tahu ilmiah sejak dini.',
    },
    {
      nama: 'Public Speaking',
      bidang: 'Komunikasi & Kepercayaan Diri',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Melatih keberanian berbicara di depan umum, teknik bercerita (storytelling), dan retorika islami santun.',
    },
    {
      nama: 'Seni Rupa',
      bidang: 'Kreativitas & Estetika',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Mengekspresikan imajinasi positif melalui teknik menggambar, melukis, kriya tangan, dan apresiasi karya seni.',
    },
    {
      nama: 'TIK (Komputer)',
      bidang: 'Teknologi Informasi & Komputer',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Mengenalkan perangkat komputasi dasar, literasi digital sehat, dan pemanfaatan teknologi yang bermanfaat.',
    },
    {
      nama: 'RENANG',
      bidang: 'Kebugaran & Olahraga Sunnah',
      jadwal: '14.00 – 15.00 WIB',
      keterangan: 'Melatih ketahanan pernapasan, keberanian di dalam air, serta kebugaran fisik dan motorik anak.',
    },
  ];

  const agendaTahunan = [
    {
      bulan: 'Awal Tahun',
      kegiatan: 'MPLS (Masa Pengenalan Lingkungan Sekolah)',
      deskripsi: 'Pengenalan lingkungan sekolah, pembiasaan budaya islami 5S, dan adaptasi ramah anak.',
    },
    {
      bulan: 'Per Termin',
      kegiatan: 'Special Day Tematik & Outdoor Study',
      deskripsi: 'Kegiatan khusus pendukung tema belajar kontekstual dan observasi lingkungan luar kelas.',
    },
    {
      bulan: '2x Setahun',
      kegiatan: 'Sekolah Malam plus Outbound (SBBS)',
      deskripsi: 'Melatih kemandirian, kebersamaan malam hari, muhasabah adab, dan ketangkasan outbound.',
    },
    {
      bulan: '2 Tahun Sekali',
      kegiatan: 'QiTa Fun Camp (QFC)',
      deskripsi: 'Perkemahan akbar kepanduan dan rekreasi edukatif untuk mengasah kemandirian santri cilik.',
    },
    {
      bulan: 'Per Semester',
      kegiatan: 'Pemeriksaan Kesehatan Umum & Gigi',
      deskripsi: 'Deteksi dini kesehatan anak bekerja sama dengan tenaga medis profesional demi tumbuh kembang optimal.',
    },
    {
      bulan: 'Tahunan',
      kegiatan: 'Gelar Karya P5 & QITA SHOW',
      deskripsi: 'Pameran kreativitas projek murid, pentas seni peran nusantara, dan bazar kewirausahaan mandiri.',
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
            <span>Pendidikan</span>
            <span>/</span>
            <span className="aktif">Kegiatan Sekolah</span>
          </div>
          <h1 className="judul-halaman-sub">Kegiatan Sekolah &amp; Ekstrakurikuler</h1>
          <p className="subjudul-halaman-sub">
            Menciptakan ekosistem bertumbuh yang menggembirakan untuk menyalurkan bakat minat, mengasah kemandirian, dan melatih kepemimpinan siswa.
          </p>
        </div>
      </section>

      {/* Konten Kegiatan Rutin & Pembiasaan */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          <div className="kepala-seksi-tengah">
            <div className="subjudul-seksi-kecil">Pembiasaan Harian</div>
            <h2 className="judul-seksi-besar">Rutinitas Pagi &amp; Pembentukan Karakter</h2>
            <p className="keterangan-seksi-tengah">
              Konsistensi pembiasaan yang menanamkan disiplin waktu, cinta ibadah, dan kepedulian lingkungan.
            </p>
          </div>

          <div className="kisi-pembiasaan-rutin-grid">
            {pembiasaanRutin.map((item, idx) => (
              <div key={idx} className="kartu-pembiasaan-box">
                <span className="tag-waktu-kegiatan">{item.kategori}</span>
                <h3 className="judul-pembiasaan-h3">{item.judul}</h3>
                <p className="deskripsi-pembiasaan-p">{item.uraian}</p>
              </div>
            ))}
          </div>

          {/* Ekstrakurikuler Pilihan */}
          <div className="seksi-ekskul-pilihan" style={{ marginTop: '54px' }}>
            <div className="kepala-seksi-tengah">
              <div className="subjudul-seksi-kecil">Minat &amp; Bakat</div>
              <h2 className="judul-seksi-besar">Pilihan Ekstrakurikuler Terbimbing</h2>
              <p className="keterangan-seksi-tengah">
                Didampingi instruktur profesional di bidangnya dengan jadwal teratur seusai jam pembelajaran inti.
              </p>
            </div>

            <div className="kisi-ekskul-halaman-lengkap">
              {ekstrakurikulerPilihan.map((ekskul, idx) => (
                <div key={idx} className="kartu-ekskul-lengkap-item">
                  <div className="kepala-ekskul-baris">
                    <span className="label-jadwal-ekskul">
                      <Clock size={13} />
                      <span>{ekskul.jadwal}</span>
                    </span>
                    <span className="label-bidang-ekskul">{ekskul.bidang}</span>
                  </div>
                  <h3 className="nama-ekskul-lengkap-h3">{ekskul.nama}</h3>
                  <p className="keterangan-ekskul-p">{ekskul.keterangan}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Agenda Tahunan Sekolah */}
          <div className="seksi-agenda-tahunan" style={{ marginTop: '54px' }}>
            <div className="kepala-seksi-tengah">
              <div className="subjudul-seksi-kecil">Program Unggulan Tahunan</div>
              <h2 className="judul-seksi-besar">Agenda Eksplorasi Sepanjang Tahun</h2>
              <p className="keterangan-seksi-tengah">
                Aktivitas berkala yang dinantikan siswa untuk belajar langsung di luar ruang kelas.
              </p>
            </div>

            <div className="kisi-agenda-tahunan-grid">
              {agendaTahunan.map((agenda, idx) => (
                <div key={idx} className="kartu-agenda-tahunan-box">
                  <div className="lencana-bulan-agenda">{agenda.bulan}</div>
                  <h3 className="judul-agenda-h3">{agenda.kegiatan}</h3>
                  <p className="deskripsi-agenda-p">{agenda.deskripsi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

