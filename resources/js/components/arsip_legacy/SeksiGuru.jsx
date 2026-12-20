import React from 'react';

// Bagian Daftar Guru & Tenaga Pendidik SD Qita — Modern Premium Green SD Qita
export default function SeksiGuru({ profilSekolah }) {
  const totalGuru = profilSekolah?.total_guru || 28;

  const timPendidik = [
    {
      nama: 'Dra. Hj. Siti Nurhaliza, M.Pd.',
      peran: 'Kepala Sekolah',
      bidang: 'Manajemen Pendidikan Dasar',
      pengalaman: '20+ Tahun Pengabdian',
      foto: '/aset/kepala_sekolah.jpg',
    },
    {
      nama: 'Ustadz Muhammad Rayhan, S.Pd.I., Al-Hafizh',
      peran: 'Koordinator Tahfidz & Agama',
      bidang: 'Tahfidz Juz 30 & Adab Qur\'ani',
      pengalaman: 'Sanad Hafalan 30 Juz',
      inisial: 'MR',
    },
    {
      nama: 'Sarah Amanda, S.Pd., B.Ed.',
      peran: 'Koordinator Kurikulum Bilingual',
      bidang: 'English Immersion & Literasi',
      pengalaman: 'Sertifikasi Cambridge TKT',
      inisial: 'SA',
    },
    {
      nama: 'Bambang Trianto, S.Pd., Gr.',
      peran: 'Guru Sains & Pembina Robotik Cilik',
      bidang: 'STEAM & Pembelajaran Berdiferensiasi',
      pengalaman: 'Juara Pembina Olimpiade Sains',
      inisial: 'BT',
    },
    {
      nama: 'Nurul Hidayati, S.Psi., M.Pd.',
      peran: 'Konselor Sekolah & Guru BK',
      bidang: 'Psikologi Anak & Parenting Keluarga',
      pengalaman: 'Pendamping Ramah Anak',
      inisial: 'NH',
    },
    {
      nama: 'Rizki Maulana, S.Pd.',
      peran: 'Wali Kelas & Guru PJOK',
      bidang: 'Kebugaran Motorik & Karakter Tangguh',
      pengalaman: 'Pelatih Olahraga Tradisional',
      inisial: 'RM',
    },
  ];

  return (
    <section className="bagian-seksi latar-mint" id="guru">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Pendidik Berhati Tulus</div>
          <h2 className="judul-seksi">Dewan Guru &amp; Tenaga Pendidik</h2>
          <p className="keterangan-seksi">
            SD Qita didukung oleh {totalGuru} guru dan staf tersertifikasi yang berdedikasi tinggi, berjiwa mendidik dengan keteladanan, dan menguasai metodologi pembelajaran modern.
          </p>
        </div>

        <div className="kisi-daftar-guru">
          {timPendidik.map((guru, idx) => (
            <div key={idx} className="kartu-guru-item">
              <div className="wadah-avatar-guru">
                {guru.foto ? (
                  <img
                    src={guru.foto}
                    alt={guru.nama}
                    className="gambar-avatar-guru"
                  />
                ) : (
                  <div className="avatar-inisial-guru">
                    {guru.inisial}
                  </div>
                )}
                <span className="lencana-status-aktif">● Aktif Mengajar</span>
              </div>

              <div className="konten-detail-guru">
                <span className="tag-peran-guru">{guru.peran}</span>
                <h3 className="nama-guru-teks">{guru.nama}</h3>
                <p className="bidang-guru-teks">📚 {guru.bidang}</p>
                <div className="pengalaman-guru-lencana">
                  ✨ {guru.pengalaman}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="kartu-komitmen-guru">
          <div className="ikon-komitmen-hati">🌿</div>
          <div>
            <strong>Standar Kualifikasi Guru SD Qita:</strong> 100% berkualifikasi Sarjana (S1/S2) linier, tersertifikasi profesi pendidik, menguasai komunikasi bahasa Inggris fungsional, dan lulus pelatihan Perlindungan &amp; Sekolah Ramah Anak.
          </div>
        </div>
      </div>
    </section>
  );
}

