import React from 'react';

// Bagian 3: Profil Sekolah & Sambutan Kepala Sekolah — Modern Premium Green SD Qita
export default function SeksiProfil({ profilSekolah }) {
  const sambutan =
    profilSekolah?.sambutan_kepala_sekolah ||
    'Selamat datang di Website Resmi SD Qita. Kami berkomitmen mendampingi setiap langkah putra-putri tercinta dengan penuh kasih dan ketulusan, mengantarkan mereka menuju masa depan yang gemilang.';
  const namaKepala = profilSekolah?.nama_kepala_sekolah || 'Dra. Hj. Siti Nurhaliza, M.Pd.';
  const npsn = profilSekolah?.npsn || '20260101';
  const akreditasi = profilSekolah?.akreditasi || 'A (Unggul)';

  return (
    <section className="bagian-seksi latar-putih" id="profil">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Profil &amp; Dedikasi</div>
          <h2 className="judul-seksi">Mengenal Lebih Dekat SD Qita</h2>
          <p className="keterangan-seksi">
            Membangun fondasi moral dan intelektual generasi penerus bangsa melalui keteladanan, kasih sayang, dan keunggulan akademik.
          </p>
        </div>

        <div className="susunan-profil-kepala">
          {/* Foto Resmi Kepala Sekolah */}
          <div className="bingkai-foto-kepala">
            <img
              src="/aset/kepala_sekolah.jpg"
              alt={`Kepala Sekolah SD Qita, ${namaKepala}`}
              className="foto-kepala-asli"
            />
            <div className="lencana-nama-kepala">
              <div className="nama-kepala-teks">{namaKepala}</div>
              <div className="jabatan-kepala-teks">Kepala Sekolah SD Qita</div>
            </div>
          </div>

          {/* Sambutan Kepala Sekolah & Pengenalan Lembaga */}
          <div className="konten-sambutan-teks">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span className="lencana-tag-hijau">NPSN: {npsn}</span>
              <span className="lencana-tag-hijau">Akreditasi {akreditasi}</span>
              <span className="lencana-tag-hijau">Sekolah Ramah Anak</span>
            </div>

            <h3 style={{ fontSize: '1.45rem', color: 'var(--warna-forest-green)', marginBottom: '12px' }}>
              Sambutan Kepala Sekolah
            </h3>

            <p className="kutipan-sambutan">
              "{sambutan}"
            </p>

            <p style={{ fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '16px' }}>
              Di SD Qita, kami meyakini bahwa setiap anak lahir dengan anugerah keunikan serta potensi luar biasa. Melalui pendekatan ramah anak, suasana belajar yang inklusif, dan bimbingan guru yang penuh kepedulian, kami mendampingi ananda untuk mencintai proses belajar sepanjang hayat.
            </p>

            {/* Tiga Pilar Nilai Utama Sekolah */}
            <div className="kisi-pilar-karakter">
              <div className="kartu-pilar-mini">
                <span className="ikon-pilar">🌟</span>
                <div>
                  <strong>Beradab Luhur</strong>
                  <p>Membiasakan akhlak mulia dan keteladanan sejak dini.</p>
                </div>
              </div>
              <div className="kartu-pilar-mini">
                <span className="ikon-pilar">💡</span>
                <div>
                  <strong>Kritis &amp; Kreatif</strong>
                  <p>Mendorong rasa ingin tahu ilmiah dan solusi mandiri.</p>
                </div>
              </div>
              <div className="kartu-pilar-mini">
                <span className="ikon-pilar">🤝</span>
                <div>
                  <strong>Kolaboratif</strong>
                  <p>Sinergi harmonis antara sekolah, keluarga, dan murid.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
