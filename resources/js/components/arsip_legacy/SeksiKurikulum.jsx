import React, { useState } from 'react';

// Bagian 7: Kurikulum Sekolah SD Qita — Modern Premium Green SD Qita
export default function SeksiKurikulum() {
  const [faseAktif, setFaseAktif] = useState('fase-a');

  const pilarKurikulum = [
    {
      ikon: '📖',
      judul: 'Kurikulum Merdeka Mandiri',
      deskripsi: 'Pembelajaran berbasis proyek (P5) yang berpusat pada minat anak dan menumbuhkan kemandirian nalar kritis.',
    },
    {
      ikon: '🕌',
      judul: 'Kurikulum Karakter Qur\'ani',
      deskripsi: 'Program tahsin, tahfidz mutqin Juz 30, doa harian, dan pembiasaan adab mulia dalam interaksi sesama.',
    },
    {
      ikon: '🌐',
      judul: 'Bilingual Immersion',
      deskripsi: 'Integrasi Bahasa Indonesia dan Bahasa Inggris dalam instruksi kelas, matematika tematik, dan presentasi lisan.',
    },
    {
      ikon: '🔬',
      judul: 'STEAM & Digital Literacy Cilik',
      deskripsi: 'Eksperimen sains aplikatif, logika computational thinking dasar, dan etika pemanfaatan teknologi sehat.',
    },
  ];

  const strukturFase = {
    'fase-a': {
      label: 'Fase A (Kelas 1 - 2)',
      fokus: 'Pondasi Transisi & Literasi Menyenangkan',
      rincian: [
        'Transisi PAUD ke SD yang hangat tanpa tes calistung yang membebani.',
        'Literasi awal berbasis fonik cerita bergambar dan numerasi konkret.',
        'Hafalan surat pendek Juz 30, hafalan hadits adab, dan doa makan/tidur.',
        'Sensomotorik terarah lewat permainan motorik halus dan olahraga ceria.',
      ],
    },
    'fase-b': {
      label: 'Fase B (Kelas 3 - 4)',
      fokus: 'Eksplorasi Konseptual & Percakapan Dwibahasa',
      rincian: [
        'Pemahaman sains lingkungan sekitar dan observasi ilmiah sederhana.',
        'Pengembangan percakapan aktif bahasa Inggris sehari-hari (Classroom English).',
        'Tahsin tilawah tajwid tartil dan hafalan surat-surat pertengahan Juz 30.',
        'Proyek kolaborasi tim kecil dan pengenalan kepemimpinan Pramuka Siaga.',
      ],
    },
    'fase-c': {
      label: 'Fase C (Kelas 5 - 6)',
      fokus: 'Kemandirian Berpikir & Kesiapan Jenjang Lanjut',
      rincian: [
        'Penguatan penalaran logika matematika, literasi saintifik, dan esai reflektif.',
        'Tuntas target tasmi\' hafalan Juz 30 dengan kelancaran membaca Al-Qur\'an.',
        'Proyek akhir karya mandiri (mini research) dan presentasi publikdwibahasa.',
        'Pembinaan mental pra-remaja, adab pergaulan islami, dan orientasi SMP unggul.',
      ],
    },
  };

  return (
    <section className="bagian-seksi latar-mint" id="kurikulum">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Struktur Akademik</div>
          <h2 className="judul-seksi">Kurikulum &amp; Pendekatan Belajar</h2>
          <p className="keterangan-seksi">
            Menyelaraskan standar Kurikulum Merdeka Kemendikbudristek dengan nilai luhur keislaman serta wawasan global ramah anak.
          </p>
        </div>

        {/* 4 Pilar Kurikulum Unggulan */}
        <div className="kisi-pilar-kurikulum">
          {pilarKurikulum.map((pilar, idx) => (
            <div key={idx} className="kartu-pilar-kurikulum-item">
              <div className="ikon-lingkar-pilar">{pilar.ikon}</div>
              <h3 className="judul-pilar-teks">{pilar.judul}</h3>
              <p className="deskripsi-pilar-teks">{pilar.deskripsi}</p>
            </div>
          ))}
        </div>

        {/* Tab Penjelasan Tahapan Fase Pembelajaran */}
        <div className="wadah-fase-kurikulum">
          <div className="kepala-tab-fase">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--warna-forest-green)' }}>
              PILIH FASE KELAS:
            </span>
            <div className="kelompok-tombol-tab">
              {Object.keys(strukturFase).map((kunci) => (
                <button
                  key={kunci}
                  type="button"
                  onClick={() => setFaseAktif(kunci)}
                  className={`tombol-tab-fase ${faseAktif === kunci ? 'aktif' : ''}`}
                >
                  {strukturFase[kunci].label}
                </button>
              ))}
            </div>
          </div>

          <div className="isi-kartu-fase">
            <div className="judul-fokus-fase">
              <span className="lencana-fokus">Fokus Utama</span>
              <h4>{strukturFase[faseAktif].fokus}</h4>
            </div>

            <ul className="daftar-rincian-fase">
              {strukturFase[faseAktif].rincian.map((item, idx) => (
                <li key={idx} className="butir-rincian-fase">
                  <span className="centang-fase">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

