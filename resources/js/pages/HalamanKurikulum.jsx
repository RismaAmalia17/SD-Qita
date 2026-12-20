import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Layers,
  CheckCircle2,
  Compass,
  Cpu,
  Globe,
  HeartHandshake,
  Activity,
  Award,
  Clock,
  ShieldCheck,
} from 'lucide-react';

// Halaman Khusus: Kurikulum Pembelajaran SD Qita
export default function HalamanKurikulum() {
  const [tabAktif, setTabAktif] = useState('aspek');

  const limaOutputIntegritas = [
    {
      nomor: '01',
      judul: 'Integritas Aqidah & Akhlaq Islamiyyah',
      deskripsi:
        'Menanamkan tauhid kokoh, kebiasaan ibadah harian, dan adab mulia sebagai pondasi utama karakter muslim.',
    },
    {
      nomor: '02',
      judul: 'Integritas Kemandirian',
      deskripsi:
        'Membina kemandirian belajar dan etos kerja: bekerja keras, cerdas, ikhlas, tuntas, dan komunitas.',
    },
    {
      nomor: '03',
      judul: 'Integritas Kepemimpinan',
      deskripsi:
        'Melatih kepemimpinan yang religius, jujur, adil, peduli sesama, efisien, dan profesional sejak usia dini.',
    },
    {
      nomor: '04',
      judul: 'Integritas Intelektual',
      deskripsi:
        'Mengasah nalar berfikir ilmiah, potensi kecerdasan anak, dan pemanfaatan teknologi bagi kesejahteraan umat.',
    },
    {
      nomor: '05',
      judul: 'Integritas Fisik',
      deskripsi:
        'Membiasakan pola hidup seimbang, pola makan sehat, dan gemar berolahraga agar tubuh sehat serta kuat.',
    },
  ];

  const limaAspekKurikulum = [
    {
      nomor: '01',
      nama: 'Kurikulum Aqidah dan Akhlaq Islamiyyah',
      cakupan: 'Tauhid, Syariat & Muamalah',
      uraian:
        'Meliputi tauhid, syariat, dan muamalah menggunakan metode hikmah & keteladanan, pembiasaan ibadah sehari-hari di sekolah & di rumah, mengaji metode Tilawati, hafalan surat, ayat tematik, doa harian, dan hadist pendek pilihan.',
      poin: [
        'Metode hikmah & keteladanan akhlak asatidz',
        'Pembiasaan shalat dhuha & shalat dzuhur berjamaah',
        'Pendidikan Al-Qur\'an metode Tilawati',
        'Hafalan surat, ayat tematik, doa harian, dan hadist pendek pilihan',
      ],
    },
    {
      nomor: '02',
      nama: 'Kurikulum Kemandirian',
      cakupan: 'Life Skill & Project-Based Learning',
      uraian:
        'Meliputi bekerja keras, bekerja cerdas, bekerja ikhlas, bekerja tuntas, dan bekerja komunitas. Membantu dan mengarahkan siswa untuk bisa mandiri dengan metode belajar langsung, berbasis project, life skill, market day, sekolah malam (SBBS), dan QiTa Fun Camp (QFC).',
      poin: [
        'Prinsip 5B: Bekerja Keras, Cerdas, Ikhlas, Tuntas, dan Komunitas',
        'Metode belajar langsung & berbasis proyek kontekstual',
        'Praktik kewirausahaan mandiri melalui Market Day',
        'Sekolah Malam Plus Outbound (SBBS) & QiTa Fun Camp (QFC)',
      ],
    },
    {
      nomor: '03',
      nama: 'Kurikulum Kepemimpinan',
      cakupan: 'Leadership & Dynamic Group Training',
      uraian:
        'Meliputi penempaan kepemimpinan yang religius, jujur, adil, peduli, efisien, dan profesional melalui dynamic group dan outbound training.',
      poin: [
        'Karakter pemimpin religius, jujur, adil, dan peduli',
        'Pelatihan kepemimpinan melalui Dynamic Group',
        'Outbound training & pembinaan keputraan/keputrian',
        'Pendidikan inklusi untuk menumbuhkan empati terhadap sesama',
      ],
    },
    {
      nomor: '04',
      nama: 'Kurikulum Intelektual',
      cakupan: 'Nalar Ilmiah, Prestasi & Teknologi',
      uraian:
        'Meliputi berfikir ilmiah, berprestasi, dan pemanfaatan teknologi untuk kesejahteraan umat. Membantu dan mengarahkan siswa agar dapat mengenali potensi kecerdasannya dan mengembangkannya bersama sekolah menuju prestasi yang gemilang.',
      poin: [
        'Pendekatan Contextual Learning yang menyenangkan',
        'Eksplorasi sains alamiah & penalaran ilmiah anak',
        'Pengembangan potensi kecerdasan majemuk peserta didik',
        'Pemanfaatan teknologi & komputer untuk kebaikan umat',
      ],
    },
    {
      nomor: '05',
      nama: 'Kurikulum Fisik',
      cakupan: 'Kebugaran, Olahraga & Pola Hidup Sehat',
      uraian:
        'Meliputi pola hidup seimbang, pola makan sehat, menumbuhkan anak senang berolahraga dan menjaga kesehatannya. Bertujuan agar siswa memiliki tubuh yang sehat dan kuat sehingga menunjang kegiatan pembelajaran yang aktif, kreatif, dan senantiasa bersemangat.',
      poin: [
        'Penanaman pola makan sehat & gizi seimbang harian',
        'Senam pagi, senam otak (brain gym), dan olahraga rutin',
        'Program renang berkala dan pemeriksaan kesehatan semesteran',
        'Pembiasaan Hidup Bersih dan Sehat (PHBS) di lingkungan sekolah',
      ],
    },
  ];

  const mataPelajaran = [
    'Pendidikan Agama Islam dan Budi Pekerti',
    'Pendidikan Pancasila dan Kewarganegaraan (PPKn)',
    'Bahasa Indonesia (muatan IPA dan IPS terintegrasi)',
    'Matematika (Mata pelajaran tersendiri mulai kelas 4)',
    'Ilmu Pengetahuan Alam (mulai kelas 4)',
    'Ilmu Pengetahuan Sosial (mulai kelas 4)',
    'IPAS (Ilmu Pengetahuan Alam & Sosial - Kurikulum Merdeka)',
    'Seni Budaya dan Prakarya (SBdP)',
    'Seni Rupa, Seni Tari, Seni Musik, dan Seni Teater (Kurikulum Merdeka)',
    'Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)',
  ];

  const muatanLokal = [
    { mapel: 'Pembelajaran Bahasa', ket: 'Bahasa Arab, Bahasa Inggris, dan Bahasa Jawa' },
    { mapel: 'Pendidikan Lingkungan Hidup (PLH)', ket: 'Pembiasaan kepedulian ekologis dan alam sekitar' },
    { mapel: 'Budaya Banyumasan', ket: 'Penguatan kearifan lokal Banyumas (mulai kelas 3)' },
    { mapel: 'Program Sukses US & Munaqosyah', ket: 'Program khusus penuntasan jenjang (kelas VI)' },
  ];

  const alurHarian = [
    {
      jam: '07.00 – 07.15',
      tahap: 'Penyambutan Siswa',
      uraian: 'Penyambutan ramah di gerbang dengan senyum, sapa, salam, sopan, dan santun (5S).',
    },
    {
      jam: '07.15 – 08.00',
      tahap: 'Semangat Pagi',
      uraian: 'Senam/upacara/apel pagi, shalat dhuha berjamaah, hafalan, cerita pagi inspiratif, dan mengaji Tilawati.',
    },
    {
      jam: '08.00 – 09.30',
      tahap: 'Pembelajaran Sesi 1',
      uraian: 'KBM tematik integratif dan kontekstual dengan moving class atau sistem sentra yang menyenangkan.',
    },
    {
      jam: '09.30 – 10.00',
      tahap: 'Istirahat & Snack Time',
      uraian: 'Snack sehat, makan bersama, dan pembiasaan adab makan islami serta kebersihan lingkungan.',
    },
    {
      jam: '10.00 – 11.45',
      tahap: 'Pembelajaran Sesi 2 & Pojok Belajar',
      uraian: 'Senam otak (brain gym), eksplorasi materi, latihan mandiri di pojok belajar, dan penilaian formatif.',
    },
    {
      jam: '11.45 – 12.30',
      tahap: 'Makan Siang & Shalat Dzuhur',
      uraian: 'Makan siang bergizi dan pelaksanaan shalat dzuhur berjamaah bersama seluruh asatidz dan murid.',
    },
    {
      jam: '12.30 – 13.00',
      tahap: 'Penutup Harian',
      uraian: 'Refleksi kesan dan pesan harian, motivasi pendidik, evaluasi diri, dan doa penutup bersama.',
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
            <span className="aktif">Kurikulum</span>
          </div>
          <h1 className="judul-halaman-sub">Kurikulum SD Qita</h1>
          <p className="subjudul-halaman-sub">
            Memadukan Kurikulum Nasional (K13 &amp; Kurikulum Merdeka) dengan “Creative Curriculum” khas SD QiTa serta pendekatan tematik integratif dan contextual learning yang menyenangkan.
          </p>
        </div>
      </section>

      {/* Konten Utama Kurikulum */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Ringkasan Konsep Kurikulum */}
          <div className="kotak-visi-besar-premium">
            <div className="lencana-visi-label">
              <Compass size={16} strokeWidth={2.2} />
              <span>Konsep Pendidikan SD QiTa</span>
            </div>
            <p className="paragraf-deskripsi" style={{ fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--warna-forest-green)', margin: 0 }}>
              Kurikulum yang diimplementasikan Sekolah Dasar QiTa adalah kurikulum nasional dengan pendekatan tematik integratif yang dipadukan dengan <strong>“Creative Curriculum” khas SD QiTa</strong>. Kurikulum ini secara khusus disusun sesuai kebutuhan tumbuh kembang anak didik yang mengedepankan pembentukan akhlakul karimah sekaligus menaungi pengembangan kognitif dengan mengedepankan <em>“contextual learning”</em> yang menyenangkan.
            </p>
          </div>

          {/* 5 Target Output Integritas */}
          <div style={{ marginTop: '48px', marginBottom: '48px' }}>
            <div className="kepala-seksi-tengah">
              <div className="subjudul-seksi-kecil">Pondasi Keunggulan</div>
              <h2 className="judul-seksi-besar">Lima Output Integritas Pendidikan Qaryah Thayyibah</h2>
              <p className="keterangan-seksi-tengah">
                Target capaian holistik yang mendasari perancangan seluruh aspek kurikulum di SD Qita.
              </p>
            </div>

            <div className="kisi-tabel-identitas">
              {limaOutputIntegritas.map((item, idx) => (
                <div key={idx} className="butir-data-identitas" style={{ padding: '18px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--warna-fresh-green)', background: 'var(--warna-mint-bg)', padding: '2px 8px', borderRadius: '6px' }}>
                      {item.nomor}
                    </span>
                    <strong style={{ color: 'var(--warna-forest-green)', fontSize: '0.98rem' }}>{item.judul}</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)', margin: 0, lineHeight: '1.55' }}>
                    {item.deskripsi}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tab Menu: Lima Aspek Kurikulum vs Struktur Mapel & Alur */}
          <div style={{ marginBottom: '40px' }}>
            <div className="baris-tombol-pilihan-fase" style={{ justifyContent: 'center', marginBottom: '32px' }}>
              <button
                type="button"
                onClick={() => setTabAktif('aspek')}
                className={`tombol-tab-fase-pilihan ${tabAktif === 'aspek' ? 'aktif' : ''}`}
              >
                Lima Aspek Kurikulum SD QiTa
              </button>
              <button
                type="button"
                onClick={() => setTabAktif('struktur')}
                className={`tombol-tab-fase-pilihan ${tabAktif === 'struktur' ? 'aktif' : ''}`}
              >
                Mata Pelajaran &amp; Muatan Lokal
              </button>
              <button
                type="button"
                onClick={() => setTabAktif('alur')}
                className={`tombol-tab-fase-pilihan ${tabAktif === 'alur' ? 'aktif' : ''}`}
              >
                Alur Belajar Harian &amp; Penilaian
              </button>
            </div>

            {/* TAB 1: Lima Aspek Kurikulum */}
            {tabAktif === 'aspek' && (
              <div className="daftar-kartu-misi-vertikal">
                {limaAspekKurikulum.map((aspek, idx) => (
                  <div key={idx} className="kartu-misi-vertikal-item" style={{ alignItems: 'flex-start' }}>
                    <div className="wadah-nomor-misi">{aspek.nomor}</div>
                    <div className="konten-teks-misi">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <h3 className="judul-butir-misi" style={{ margin: 0 }}>{aspek.nama}</h3>
                        <span style={{ fontSize: '0.74rem', fontWeight: '700', color: 'var(--warna-forest-green)', background: 'var(--warna-mint-bg)', padding: '2px 8px', borderRadius: '12px' }}>
                          {aspek.cakupan}
                        </span>
                      </div>
                      <p className="paragraf-deskripsi" style={{ marginBottom: '14px', fontSize: '0.94rem' }}>
                        {aspek.uraian}
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
                        {aspek.poin.map((p, pIdx) => (
                          <div key={pIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: 'var(--warna-dark-text)' }}>
                            <CheckCircle2 size={15} className="ikon-centang-hijau" style={{ flexShrink: 0 }} />
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: Struktur Mata Pelajaran & Muatan Lokal */}
            {tabAktif === 'struktur' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
                {/* Mata Pelajaran Pokok */}
                <div className="kartu-pilar-kurikulum-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                    <BookOpen size={22} className="ikon-monokrom-hijau" />
                    <h3 className="judul-pilar-box-h3" style={{ margin: 0 }}>Mata Pelajaran Pokok</h3>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)', marginBottom: '16px' }}>
                    Pendekatan belajar multi-metode meliputi tematik integratif, moving class, dan sistem sentra:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {mataPelajaran.map((mapel, mIdx) => (
                      <div key={mIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.9rem' }}>
                        <span style={{ color: 'var(--warna-fresh-green)', fontWeight: '800' }}>•</span>
                        <span>{mapel}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Muatan Lokal Khas */}
                <div className="kartu-pilar-kurikulum-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                    <Sparkles size={22} className="ikon-monokrom-hijau" />
                    <h3 className="judul-pilar-box-h3" style={{ margin: 0 }}>Muatan Lokal Khas SD QiTa</h3>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)', marginBottom: '16px' }}>
                    Keunggulan dan kearifan lokal yang dikemas dalam Kurikulum Operasional SD QiTa:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {muatanLokal.map((mulok, lIdx) => (
                      <div key={lIdx} style={{ background: 'var(--warna-mint-light)', padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--warna-garis-hijau)' }}>
                        <strong style={{ color: 'var(--warna-forest-green)', display: 'block', marginBottom: '2px' }}>
                          {mulok.mapel}
                        </strong>
                        <span style={{ fontSize: '0.85rem', color: 'var(--warna-teks-lembut)' }}>{mulok.ket}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Alur Belajar Harian & Penilaian */}
            {tabAktif === 'alur' && (
              <div>
                <div style={{ marginBottom: '36px' }}>
                  <h3 className="judul-seksi-besar" style={{ fontSize: '1.25rem', marginBottom: '8px' }}>
                    Alur Kegiatan Pembelajaran Harian
                  </h3>
                  <p style={{ fontSize: '0.92rem', color: 'var(--warna-teks-lembut)', marginBottom: '20px' }}>
                    Dirancang seimbang antara asupan spiritual, kognitif, motorik fisik, dan ketenangan jiwa anak.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {alurHarian.map((jadwal, jIdx) => (
                      <div
                        key={jIdx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '130px 1fr',
                          gap: '16px',
                          background: 'var(--warna-white)',
                          border: '1px solid var(--warna-garis)',
                          padding: '14px 18px',
                          borderRadius: '10px',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontWeight: '800', color: 'var(--warna-fresh-green)', fontSize: '0.85rem' }}>
                          {jadwal.jam}
                        </span>
                        <div>
                          <strong style={{ color: 'var(--warna-forest-green)', display: 'block', fontSize: '0.94rem' }}>
                            {jadwal.tahap}
                          </strong>
                          <span style={{ fontSize: '0.86rem', color: 'var(--warna-teks-lembut)' }}>
                            {jadwal.uraian}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sistem Penilaian */}
                <div className="kotak-data-legalitas-resmi" style={{ margin: 0 }}>
                  <h3 className="judul-sub-kotak">
                    <ShieldCheck size={20} className="ikon-monokrom-hijau" />
                    <span>Sistem Penilaian Holistik</span>
                  </h3>
                  <p style={{ fontSize: '0.92rem', color: 'var(--warna-teks-lembut)', marginBottom: '16px', lineHeight: '1.6' }}>
                    Kegiatan penilaian meliputi aspek kognitif, afektif, dan psikomotorik yang diselenggarakan secara berimbang melalui:
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div className="butir-data-identitas">
                      <span className="label-identitas">Asesmen Pembelajaran:</span>
                      <span className="nilai-identitas"><strong>Penilaian Formatif</strong></span>
                    </div>
                    <div className="butir-data-identitas">
                      <span className="label-identitas">Asesmen Capaian:</span>
                      <span className="nilai-identitas"><strong>Penilaian Sumatif</strong></span>
                    </div>
                    <div className="butir-data-identitas">
                      <span className="label-identitas">Asesmen Praktik &amp; Karya:</span>
                      <span className="nilai-identitas"><strong>Penilaian Kinerja</strong></span>
                    </div>
                    <div className="butir-data-identitas">
                      <span className="label-identitas">Khusus Kelas VI:</span>
                      <span className="nilai-identitas"><strong>Penilaian Terpadu, PSAJ, &amp; Munaqosyah</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

