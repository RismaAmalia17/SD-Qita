import React from 'react';

// Bagian 8: Kegiatan Sekolah & Ekstrakurikuler SD Qita — Modern Premium Green SD Qita
export default function SeksiKegiatan() {
  const kegiatanRutin = [
    {
      kategori: 'Pembiasaan Harian',
      judul: 'Morning Circle & Dhuha Bersama',
      deskripsi: 'Memulai hari dengan tilawah, doa pagi ceria, ikrar adab siswa, dan salat dhuha terbimbing.',
      ikon: '☀️',
    },
    {
      kategori: 'Literasi Mingguan',
      judul: 'Saung Baca & Pojok Cerita',
      deskripsi: 'Program membaca senyap 15 menit dan berbagi ulasan buku bergambar di saung terbuka sekolah.',
      ikon: '📚',
    },
    {
      kategori: 'Proyek Karakter',
      judul: 'Market Day Cilik & Sedekah Sayang',
      deskripsi: 'Melatih kewirausahaan mandiri, komunikasi tawar-menawar santun, dan berbagi infak ke panti asuhan.',
      ikon: '🛍️',
    },
    {
      kategori: 'Kecakapan Hidup',
      judul: 'Outing Class & Kunjungan Sains',
      deskripsi: 'Observasi langsung ke kebun edukasi, laboratorium antariksa, dan sentra kerajinan tradisional.',
      ikon: '🚌',
    },
  ];

  const ekstrakurikuler = [
    { nama: 'Panahan Tradisional (Archery)', jenis: 'Olahraga Sunnah & Fokus', ikon: '🏹' },
    { nama: 'Robotika & Coding Cilik', jenis: 'Teknologi & Logika', ikon: '🤖' },
    { nama: 'Seni Musik Angklung & Nasyid', jenis: 'Seni & Budaya Luhur', ikon: '🎵' },
    { nama: 'Pramuka Siaga & Penggalang', jenis: 'Kepanduan & Kemandirian', ikon: '⛺' },
    { nama: 'Klub Sains Eksperimen Seru', jenis: 'Riset & Eksplorasi Alam', ikon: '🧪' },
    { nama: 'Futsal Ceria & Senam Ketangkasan', jenis: 'Kebugaran Motorik', ikon: '⚽' },
  ];

  return (
    <section className="bagian-seksi latar-putih" id="kegiatan">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Aktivitas &amp; Keceriaan Siswa</div>
          <h2 className="judul-seksi">Kegiatan Sekolah &amp; Ekstrakurikuler</h2>
          <p className="keterangan-seksi">
            Ruang bertumbuh yang menggembirakan untuk menyalurkan bakat minat, mengasah kemandirian, dan mempererat ukhuwah antarpeserta didik.
          </p>
        </div>

        {/* 4 Kegiatan Rutin Sekolah */}
        <div className="kisi-kegiatan-rutin">
          {kegiatanRutin.map((item, idx) => (
            <div key={idx} className="kartu-kegiatan-rutin-item">
              <div className="ikon-kegiatan-header">{item.ikon}</div>
              <span className="tag-kategori-kegiatan">{item.kategori}</span>
              <h3 className="judul-kegiatan-teks">{item.judul}</h3>
              <p className="deskripsi-kegiatan-teks">{item.deskripsi}</p>
            </div>
          ))}
        </div>

        {/* Ekstrakurikuler Pilihan */}
        <div className="wadah-ekstrakurikuler-kotak">
          <div className="kepala-ekskul-teks">
            <h3 style={{ fontSize: '1.25rem', color: 'var(--warna-forest-green)' }}>
              Pilihan Ekstrakurikuler Unggulan
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)' }}>
              Setiap siswa didorong memilih 1 hingga 2 kegiatan minat bakat setiap semester:
            </p>
          </div>

          <div className="kisi-ekskul-mini">
            {ekstrakurikuler.map((ekskul, idx) => (
              <div key={idx} className="butir-ekskul-kartu">
                <span className="ikon-ekskul-lingkar">{ekskul.ikon}</span>
                <div>
                  <h4 className="nama-ekskul-teks">{ekskul.nama}</h4>
                  <span className="jenis-ekskul-teks">{ekskul.jenis}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

