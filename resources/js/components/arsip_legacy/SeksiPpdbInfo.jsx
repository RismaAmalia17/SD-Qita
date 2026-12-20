import React from 'react';

// Bagian Informasi PPDB: Persyaratan Berkas & Alur Wawancara — Modern Premium Green SD Qita
export default function SeksiPpdbInfo({ daftarPersyaratan, daftarTahapWawancara }) {
  return (
    <section className="bagian-seksi latar-mint" id="ppdb">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Penerimaan Siswa Baru</div>
          <h2 className="judul-seksi">Informasi Pendaftaran &amp; Wawancara</h2>
          <p className="keterangan-seksi">
            Alur pendaftaran yang mudah, transparan, dan observasi berorientasi pada kenyamanan psikologis anak.
          </p>
        </div>

        <div className="susunan-ppdb-info">
          {/* Panel Persyaratan Berkas */}
          <div className="kartu-panel-ppdb">
            <h3 className="judul-panel-ppdb">
              <span>📋</span> Persyaratan Berkas Calon Siswa
            </h3>
            <p className="deskripsi-panel-ppdb">
              Dokumen yang perlu dipersiapkan untuk pendaftaran daring atau verifikasi administrasi di sekolah:
            </p>

            <ul className="daftar-persyaratan-ppdb">
              {daftarPersyaratan.map((item) => (
                <li key={item.id} className="butir-persyaratan">
                  <div className="ikon-centang-syarat">✓</div>
                  <div>
                    <div className="judul-syarat-teks">
                      {item.judul_persyaratan} {item.wajib ? <span className="bintang-wajib">*</span> : '(Opsional)'}
                    </div>
                    <div className="keterangan-syarat-teks">{item.deskripsi}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Panel Tahapan Observasi & Wawancara */}
          <div className="kartu-panel-ppdb">
            <h3 className="judul-panel-ppdb">
              <span>🤝</span> Alur Observasi &amp; Wawancara
            </h3>
            <p className="deskripsi-panel-ppdb">
              Format observasi dibuat ramah anak dalam suasana bermain edukatif bersama guru dan psikolog anak:
            </p>

            <div className="alur-tahapan-wawancara">
              {daftarTahapWawancara.map((tahap, indeks) => (
                <div key={tahap.id} className="butir-tahap-wawancara">
                  <div className="nomor-lingkar-tahap">{indeks + 1}</div>
                  <div className="konten-tahap-wawancara">
                    <div className="judul-tahap-teks">{tahap.tahapan}</div>
                    <div className="deskripsi-tahap-teks">{tahap.deskripsi}</div>
                    <div className="lokasi-tahap-lencana">
                      📍 {tahap.lokasi_atau_metode}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
