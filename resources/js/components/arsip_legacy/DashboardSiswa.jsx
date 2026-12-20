import React from 'react';

// Halaman Dashboard Siswa / Calon Siswa & Wali Murid SD Qita
export default function DashboardSiswa({ pengguna, onLogout, onKeLandingPage }) {
  const namaSiswa = pengguna?.nama_lengkap || 'Ahmad Farhan Kamil';
  const noReg = pengguna?.nomor_registrasi || 'REG-2026-1001';
  const program = pengguna?.pilihan_program || 'Reguler Bilingual Berkarakter';
  const status = pengguna?.status_pendaftaran || 'Diverifikasi';
  const namaWali = pengguna?.nama_orang_tua || 'Bapak Hendra Kamil';

  return (
    <div className="dasbor-siswa-halaman">
      {/* Header Portal Siswa */}
      <header className="header-dasbor-siswa">
        <div className="wadah-halaman baris-header-admin">
          <div className="identitas-admin-kiri">
            <div className="ikon-logo" style={{ width: '42px', height: '42px', fontSize: '1.2rem', background: 'linear-gradient(135deg, #16A34A, #14532D)' }}>
              Q
            </div>
            <div>
              <div className="judul-dasbor-teks">
                Portal Siswa &amp; Calon Siswa SD Qita
                <span className="lencana-siswa-badge">Akun Siswa</span>
              </div>
              <div className="sub-dasbor-teks">
                Selamat Datang, <strong>{namaSiswa}</strong> ({noReg})
              </div>
            </div>
          </div>

          <div className="aksi-header-admin">
            <button
              type="button"
              onClick={onKeLandingPage}
              className="tombol-outline-hijau"
              id="tombol-beranda-siswa"
            >
              🌐 Landing Page SD Qita
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="tombol-keluar-merah"
              id="tombol-logout-siswa"
            >
              🚪 Keluar (Logout)
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama Portal Siswa */}
      <main className="wadah-halaman isi-dasbor-siswa">
        {/* Banner Kartu Sambutan */}
        <div className="kartu-banner-siswa">
          <div className="ikon-banner-siswa">🎓</div>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--warna-forest-green)', marginBottom: '6px' }}>
              Selamat Datang di Portal Mandiri Ananda, {namaSiswa}!
            </h2>
            <p style={{ color: 'var(--warna-teks-lembut)', fontSize: '0.94rem' }}>
              Melalui halaman ini, orang tua dan ananda dapat memantau proses verifikasi administrasi berkas, jadwal observasi ramah anak, dan informasi kegiatan awal tahun ajaran.
            </p>
          </div>
        </div>

        {/* Kisi Status dan Informasi Pendaftaran */}
        <div className="susunan-grid-siswa">
          {/* Kartu Status Pendaftaran */}
          <div className="kartu-informasi-siswa">
            <div className="kepala-kartu-siswa">
              <span className="ikon-kotak-siswa">📋</span>
              <h3 className="judul-kartu-siswa">Status Pendaftaran Siswa</h3>
            </div>

            <div className="blok-status-siswa">
              <div className="label-kecil-siswa">STATUS PENDAFTARAN SAAT INI:</div>
              <div className="lencana-status-besar">
                ● {status}
              </div>
            </div>

            <div className="rincian-data-list">
              <div className="baris-data-siswa">
                <span className="label-data">Nomor Registrasi:</span>
                <span className="nilai-data"><strong>{noReg}</strong></span>
              </div>
              <div className="baris-data-siswa">
                <span className="label-data">Nama Lengkap Ananda:</span>
                <span className="nilai-data">{namaSiswa}</span>
              </div>
              <div className="baris-data-siswa">
                <span className="label-data">Peminatan Program:</span>
                <span className="nilai-data">{program}</span>
              </div>
              <div className="baris-data-siswa">
                <span className="label-data">Nama Orang Tua / Wali:</span>
                <span className="nilai-data">{namaWali}</span>
              </div>
            </div>

            <div className="kotak-catatan-verifikator">
              <strong style={{ color: 'var(--warna-forest-green)' }}>Catatan Sekolah:</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>
                Berkas formulir Anda telah diverifikasi oleh tim administrasi SD Qita. Silakan hadir tepat waktu sesuai jadwal observasi ramah anak yang tertera di samping.
              </p>
            </div>
          </div>

          {/* Kartu Jadwal Observasi & Wawancara */}
          <div className="kartu-informasi-siswa">
            <div className="kepala-kartu-siswa">
              <span className="ikon-kotak-siswa">🤝</span>
              <h3 className="judul-kartu-siswa">Jadwal Observasi &amp; Dialog</h3>
            </div>

            <div className="butir-jadwal-siswa">
              <div className="kotak-tanggal-jadwal">
                <span className="hari-jadwal">SABTU</span>
                <span className="tgl-jadwal">14</span>
                <span className="bln-jadwal">NOV</span>
              </div>
              <div>
                <h4 style={{ fontSize: '1.05rem', color: 'var(--warna-forest-green)' }}>
                  Observasi Bermain &amp; Wawancara Keluarga
                </h4>
                <div style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)', margin: '4px 0' }}>
                  ⏰ Pukul 08.30 – 10.00 WIB
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--warna-forest-green)', fontWeight: 600 }}>
                  📍 Ruang Ramah Anak &amp; Saung Konsultasi SD Qita
                </div>
              </div>
            </div>

            <div className="tips-observasi-anak">
              <strong>Tips Menghadiri Observasi:</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '6px', fontSize: '0.85rem', lineHeight: '1.6' }}>
                <li>Ananda berpakaian bebas rapi dan bersepatu nyaman.</li>
                <li>Tidak perlu cemas; observasi murni berupa aktivitas bermain edukatif bersama guru.</li>
                <li>Membawa berkas fisik fotokopi KK dan Akta Kelahiran asli untuk pencocokan.</li>
              </ul>
            </div>

            <div style={{ marginTop: '16px' }}>
              <a
                href="#dokumen"
                onClick={onKeLandingPage}
                className="tombol-outline-hijau"
                style={{ width: '100%', fontSize: '0.88rem', textAlign: 'center', display: 'block' }}
              >
                📄 Unduh Panduan Observasi &amp; Brosur
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

