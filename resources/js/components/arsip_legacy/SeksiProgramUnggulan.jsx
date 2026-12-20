import React, { useState } from 'react';

// Pemetaan Ikon Visual Program Unggulan
const ikonPeta = {
  Sparkles: '✨',
  Globe: '🌍',
  Cpu: '🤖',
  BookOpen: '📚',
};

// Bagian Program Unggulan — Modern Premium Green SD Qita
export default function SeksiProgramUnggulan({ daftarProgram }) {
  const [programTerpilih, setProgramTerpilih] = useState(null);

  return (
    <section className="bagian-seksi latar-putih" id="program-unggulan">
      <div id="program" style={{ position: 'relative', top: '-90px' }} />
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Kurikulum &amp; Pembiasaan</div>
          <h2 className="judul-seksi">Program Unggulan SD Qita</h2>
          <p className="keterangan-seksi">
            Mempersiapkan siswa menjadi pembelajar mandiri yang menguasai kecakapan abad 21 dengan fondasi akhlakul karimah.
          </p>
        </div>

        {/* Kisi Kartu Program */}
        <div className="kisi-program-unggulan">
          {daftarProgram.map((program) => (
            <div key={program.id} className="kartu-program">
              <div>
                <div className="wadah-ikon-program">
                  {ikonPeta[program.ikon] || '🌱'}
                </div>
                <div className="label-kategori-program">{program.kategori}</div>
                <h3 className="judul-program-kartu">{program.judul_program}</h3>
                <p className="ringkasan-program-kartu">{program.ringkasan}</p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setProgramTerpilih(program)}
                  className="tombol-rincian-program"
                  id={`tombol-rincian-program-${program.id}`}
                >
                  Pelajari Rincian →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Dialog Rincian Program */}
        {programTerpilih && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(20, 83, 45, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
            onClick={() => setProgramTerpilih(null)}
          >
            <div
              style={{
                backgroundColor: 'var(--warna-white)',
                borderRadius: '24px',
                padding: '36px',
                maxWidth: '560px',
                width: '100%',
                boxShadow: '0 25px 50px -12px rgba(20, 83, 45, 0.3)',
                position: 'relative',
                border: '2px solid var(--warna-garis-hijau)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
                <div
                  style={{
                    fontSize: '2rem',
                    width: '60px',
                    height: '60px',
                    borderRadius: '16px',
                    background: 'var(--warna-mint-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {ikonPeta[programTerpilih.ikon] || '🌱'}
                </div>
                <div>
                  <span className="lencana-akreditasi">{programTerpilih.kategori}</span>
                  <h3 style={{ fontSize: '1.3rem', color: 'var(--warna-forest-green)', marginTop: '4px' }}>
                    {programTerpilih.judul_program}
                  </h3>
                </div>
              </div>

              <div style={{ marginBottom: '24px', color: 'var(--warna-teks-lembut)', fontSize: '0.95rem', lineHeight: '1.7' }}>
                <h4 style={{ fontSize: '0.92rem', color: 'var(--warna-forest-green)', marginBottom: '8px' }}>
                  Rincian Pelaksanaan Program:
                </h4>
                <p>{programTerpilih.deskripsi_lengkap}</p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setProgramTerpilih(null)}
                  className="tombol-outline-hijau"
                >
                  Tutup Informasi
                </button>
                <a
                  href="#daftar-ppdb"
                  onClick={() => setProgramTerpilih(null)}
                  className="tombol-forest-green"
                >
                  Daftar Program Ini
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
