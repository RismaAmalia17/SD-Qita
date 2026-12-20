import React, { useState } from 'react';

// Komponen Surat dan Dokumen Resmi SD Qita — Unduhan Berkas PPDB
export default function SeksiDokumen() {
  const [dokumenDiunduh, setDokumenDiunduh] = useState(null);

  const daftarDokumen = [
    {
      id: 1,
      judul: 'Brosur Informasi & Kurikulum PPDB 2026',
      deskripsi: 'Panduan lengkap profil sekolah, program unggulan tahfidz & bilingual, fasilitas, dan biaya pendidikan.',
      format: 'PDF',
      ukuran: '2.4 MB',
      kategori: 'Informasi Umum',
    },
    {
      id: 2,
      judul: 'Formulir Pendaftaran Siswa Baru (Cetak Offline)',
      deskripsi: 'Berkas formulir resmi untuk orang tua yang ingin mendaftar secara langsung di sekretariat sekolah.',
      format: 'PDF',
      ukuran: '1.1 MB',
      kategori: 'Administrasi PPDB',
    },
    {
      id: 3,
      judul: 'Surat Pernyataan Kesediaan Tata Tertib',
      deskripsi: 'Dokumen kesepakatan tata tertib sekolah, komitmen pendampingan belajar, dan nilai adab siswa.',
      format: 'PDF',
      ukuran: '650 KB',
      kategori: 'Komitmen Orang Tua',
    },
    {
      id: 4,
      judul: 'Panduan Observasi Kesiapan Belajar & Wawancara',
      deskripsi: 'Informasi panduan bagi orang tua mengenai pelaksanaan observasi ramah anak dan jadwal dialog pengasuhan.',
      format: 'PDF',
      ukuran: '890 KB',
      kategori: 'Panduan Wawancara',
    },
  ];

  const tanganiUnduh = (item) => {
    setDokumenDiunduh(item.judul);
    setTimeout(() => {
      setDokumenDiunduh(null);
    }, 4000);
  };

  return (
    <section className="bagian-seksi latar-putih" id="dokumen">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Berkas &amp; Unduhan Resmi</div>
          <h2 className="judul-seksi">Surat &amp; Dokumen Sekolah</h2>
          <p className="keterangan-seksi">
            Unduh brosur resmi, panduan wawancara, dan formulir pendaftaran fisik untuk kemudahan administrasi Anda.
          </p>
        </div>

        {/* Notifikasi Unduhan */}
        {dokumenDiunduh && (
          <div
            style={{
              maxWidth: '600px',
              margin: '0 auto 28px',
              backgroundColor: 'var(--warna-mint-bg)',
              border: '1.5px solid var(--warna-fresh-green)',
              padding: '12px 20px',
              borderRadius: 'var(--radius-md)',
              color: 'var(--warna-forest-green)',
              fontSize: '0.92rem',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            ✅ Dokumen <strong>"{dokumenDiunduh}"</strong> berhasil disiapkan untuk diunduh.
          </div>
        )}

        {/* Kisi Dokumen Unduhan */}
        <div className="kisi-dokumen-unduhan">
          {daftarDokumen.map((dokumen) => (
            <div key={dokumen.id} className="kartu-dokumen-item">
              <div>
                <div className="ikon-dokumen-berkas">📄</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--warna-fresh-green)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                  {dokumen.kategori}
                </div>
                <h3 className="judul-dokumen-teks">{dokumen.judul}</h3>
                <p className="deskripsi-dokumen-teks">{dokumen.deskripsi}</p>
              </div>

              <div>
                <div className="meta-dokumen">
                  <span>Format: <strong>{dokumen.format}</strong> ({dokumen.ukuran})</span>
                  <button
                    type="button"
                    onClick={() => tanganiUnduh(dokumen)}
                    className="tombol-unduh-dokumen"
                    id={`tombol-unduh-${dokumen.id}`}
                  >
                    Unduh Berkas ⬇
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
