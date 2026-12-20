import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Globe,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Heart,
  Compass,
  ShieldCheck,
  X,
} from 'lucide-react';

// Halaman Khusus: Program Unggulan SD Qita
export default function HalamanProgramUnggulan({ daftarProgram }) {
  const [programModal, setProgramModal] = useState(null);

  const ikonPeta = {
    Heart: <Heart size={22} strokeWidth={2} />,
    BookOpen: <BookOpen size={22} strokeWidth={2} />,
    Sparkles: <Sparkles size={22} strokeWidth={2} />,
    Compass: <Compass size={22} strokeWidth={2} />,
    ShieldCheck: <ShieldCheck size={22} strokeWidth={2} />,
    Globe: <Globe size={22} strokeWidth={2} />,
    Cpu: <Cpu size={22} strokeWidth={2} />,
  };

  const programLengkap = (daftarProgram && daftarProgram.length > 0)
    ? daftarProgram
    : [
        {
          id: 1,
          judul_program: 'Program Budaya Islami Sekolah',
          ringkasan: 'Pembiasaan 5S, tolong-menolong, disiplin 3T, gerakan literasi-numerasi, 5R, dan budaya peduli lingkungan.',
          deskripsi_lengkap: 'Menanamkan Budaya 5S (Salam, Sapa, Senyum, Sopan, Santun) dan keselamatan; saling tolong-menolong dan menyayangi; disiplin tepat waktu, tempat, dan perilaku; Budaya 3T (Tertib, Tekun, Terampil); Budaya Baca (Literasi dan Numerasi); Budaya 5R (Ringkas, Rapi, Resik, Rawat, Rajin); serta budaya cinta dan peduli lingkungan.',
          ikon: 'Heart',
          kategori: 'Budaya & Karakter',
        },
        {
          id: 2,
          judul_program: 'Program Akademik & Creative Curriculum',
          ringkasan: 'Perpaduan K13, Kurikulum Merdeka, dan Creative Curriculum khas SD QiTa dengan multi metode tematik integratif.',
          deskripsi_lengkap: 'Menggunakan Kurikulum Nasional (K13 & Kurikulum Merdeka) plus Creative Curriculum khas SD QiTa berbasis kearifan lokal. Pendekatan belajar multi-metode (tematik integratif, moving class, dan sentra), penguatan muatan lokal (Bahasa Arab, Inggris, Jawa, PLH, Budaya Banyumasan), serta evaluasi komprehensif (Formatif, Sumatif, Kinerja, PSAJ & Munaqosyah).',
          ikon: 'BookOpen',
          kategori: 'Kurikulum & Akademik',
        },
        {
          id: 3,
          judul_program: 'Program Ekstrakurikuler Minat & Bakat',
          ringkasan: 'Pengembangan potensi siswa setiap minggu (14.00-15.00 WIB) di bidang kepanduan, olahraga, sains, seni, dan TIK.',
          deskripsi_lengkap: 'Wadah pengembangan bakat dan minat peserta didik meliputi Pramuka, Bulu Tangkis, Klub Sepak Bola, SAINS, Public Speaking, Seni Rupa, TIK (Komputer), dan Renang yang dilaksanakan sepekan sekali secara terarah dan menggembirakan.',
          ikon: 'Sparkles',
          kategori: 'Bakat & Minat',
        },
        {
          id: 4,
          judul_program: 'Program Aktivitas Penunjang Pembelajaran',
          ringkasan: 'Kegiatan kontekstual luar kelas: MPLS, Special Day, SBBS, QiTa Fun Camp, Outdoor Study, hingga Gelar Karya QITA SHOW.',
          deskripsi_lengkap: 'Rangkaian kegiatan penunjang mencakup MPLS, Special Day Tematik, Sekolah Malam plus Outbound (SBBS 2x setahun), QiTa Fun Camp (2 tahun sekali), Berenang (3x setahun), Pemeriksaan Kesehatan Umum & Gigi per semester, Outdoor Study Tematik, Belajar dengan Ahli, Kewirausahaan, serta Gelar Karya P5 dan Pentas Kreativitas QITA SHOW.',
          ikon: 'Compass',
          kategori: 'Aktivitas Kontekstual',
        },
        {
          id: 5,
          judul_program: 'Program Keislaman & Pembiasaan Ibadah',
          ringkasan: 'Penerapan adab islami, Al-Qur\'an metode Tilawati, hafalan hadits pilihan, shalat berjamaah, dan infaq harian.',
          deskripsi_lengkap: 'Membiasakan kalimah thayyibah, dzikir dan doa harian, hafalan Hadits Arba\'in & Riyadhus Shalihin, pembelajaran Al-Qur\'an metode Tilawati, shalat dhuha dan shalat dzuhur berjamaah, shalat jumat tertib, pembinaan keputrian & keputraan (leadership), infaq harian Baitul Maal QT, serta peringatan hari besar Islam (Ramadhan, Idul Adha & Manasik Haji).',
          ikon: 'ShieldCheck',
          kategori: 'Keislaman & Adab',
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
            <span className="aktif">Program Unggulan</span>
          </div>
          <h1 className="judul-halaman-sub">Program Unggulan SD Qita</h1>
          <p className="subjudul-halaman-sub">
            Kurikulum khas dan pembiasaan terpadu yang membekali peserta didik dengan keseimbangan adab, nalar sains, dan wawasan global.
          </p>
        </div>
      </section>

      {/* Konten Program Unggulan */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          <div className="kisi-program-halaman-lengkap">
            {programLengkap.map((program) => (
              <div key={program.id} className="kartu-program-lengkap-item">
                <div className="kepala-kartu-program-item">
                  <div className="wadah-ikon-monokrom-program">
                    {ikonPeta[program.ikon] || <Sparkles size={22} strokeWidth={2} />}
                  </div>
                  <span className="lencana-kategori-program">{program.kategori}</span>
                </div>

                <h3 className="judul-program-item-h3">{program.judul_program}</h3>
                <p className="ringkasan-program-item-p">{program.ringkasan}</p>

                <div className="paragraf-deskripsi-lengkap-box">
                  <strong>Fokus Pembelajaran:</strong>
                  <p>{program.deskripsi_lengkap}</p>
                </div>

                <div className="kaki-kartu-program-item">
                  <button
                    type="button"
                    onClick={() => setProgramModal(program)}
                    className="tombol-outline-hijau"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <span>Rincian Kurikulum Program</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Dialog Modal Rincian */}
          {programModal && (
            <div className="tirai-modal-latar" onClick={() => setProgramModal(null)}>
              <div className="kotak-modal-konten" onClick={(e) => e.stopPropagation()}>
                <div className="kepala-modal-baris">
                  <div>
                    <span className="lencana-kategori-program">{programModal.kategori}</span>
                    <h3 className="judul-modal-h3">{programModal.judul_program}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProgramModal(null)}
                    className="tombol-tutup-modal"
                    aria-label="Tutup jendela rincian"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="isi-modal-uraian">
                  <h4 className="subjudul-modal-teks">Deskripsi Program:</h4>
                  <p className="paragraf-modal-teks">{programModal.deskripsi_lengkap}</p>

                  <h4 className="subjudul-modal-teks">Target Capaian Peserta Didik:</h4>
                  <ul className="daftar-target-modal">
                    <li>
                      <CheckCircle2 size={16} className="ikon-centang-hijau" />
                      <span>Pemahaman konsep mendalam dan penguasaan adab sesuai tahapan usia.</span>
                    </li>
                    <li>
                      <CheckCircle2 size={16} className="ikon-centang-hijau" />
                      <span>Aktivitas praktik terbimbing dan portofolio karya mandiri.</span>
                    </li>
                    <li>
                      <CheckCircle2 size={16} className="ikon-centang-hijau" />
                      <span>Evaluasi formatif yang ramah anak tanpa tekanan psikologis.</span>
                    </li>
                  </ul>
                </div>

                <div className="kaki-modal-baris">
                  <button
                    type="button"
                    onClick={() => setProgramModal(null)}
                    className="tombol-forest-green"
                  >
                    Tutup Rincian
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

