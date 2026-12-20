import React, { useState, useEffect } from 'react';
import { ambilSemuaPendaftaranAdmin, ambilSemuaPesanAdmin } from '../services/layananApi';

// Halaman Dashboard Pengelola / Admin SD Qita — Terpisah dari Halaman Publik
export default function DashboardAdmin({ pengguna, onLogout, onKeLandingPage }) {
  const [tabAktif, setTabAktif] = useState('pendaftaran');
  const [daftarPendaftaran, setDaftarPendaftaran] = useState([]);
  const [daftarPesan, setDaftarPesan] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [kataKunciPencarian, setKataKunciPencarian] = useState('');

  const muatDataAdmin = async () => {
    setSedangMemuat(true);
    try {
      const [hasilPendaftaran, hasilPesan] = await Promise.all([
        ambilSemuaPendaftaranAdmin(),
        ambilSemuaPesanAdmin(),
      ]);

      if (hasilPendaftaran.sukses) {
        setDaftarPendaftaran(hasilPendaftaran.data || []);
      }
      if (hasilPesan.sukses) {
        setDaftarPesan(hasilPesan.data || []);
      }
    } catch (galat) {
      console.error('Kendala memuat data dashboard admin:', galat);
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    muatDataAdmin();
  }, []);

  const pendaftaranTersaring = daftarPendaftaran.filter((item) => {
    const k = kataKunciPencarian.toLowerCase();
    return (
      item.nomor_registrasi?.toLowerCase().includes(k) ||
      item.nama_lengkap_anak?.toLowerCase().includes(k) ||
      item.nama_orang_tua_wali?.toLowerCase().includes(k)
    );
  });

  return (
    <div className="dasbor-admin-halaman">
      {/* Header Dashboard Admin */}
      <header className="header-dasbor-admin">
        <div className="wadah-halaman baris-header-admin">
          <div className="identitas-admin-kiri">
            <div className="ikon-logo" style={{ width: '42px', height: '42px', fontSize: '1.2rem' }}>
              Q
            </div>
            <div>
              <div className="judul-dasbor-teks">
                Dashboard Administrasi SD Qita
                <span className="lencana-admin-badge">Admin Panel</span>
              </div>
              <div className="sub-dasbor-teks">
                Petugas: <strong>{pengguna?.nama_lengkap || 'Administrator'}</strong> ({pengguna?.nama_pengguna || 'admin'})
              </div>
            </div>
          </div>

          <div className="aksi-header-admin">
            <button
              type="button"
              onClick={onKeLandingPage}
              className="tombol-outline-hijau"
              id="tombol-lihat-landing-admin"
            >
              🌐 Kunjungi Landing Page
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="tombol-keluar-merah"
              id="tombol-logout-admin"
            >
              🚪 Keluar (Logout)
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama Dashboard */}
      <main className="wadah-halaman isi-dasbor-admin">
        {/* Kartu Ringkasan Metrik */}
        <div className="kisi-kartu-metrik">
          <div className="kartu-metrik-item">
            <div className="ikon-metrik-lingkar">📝</div>
            <div>
              <div className="angka-metrik">{daftarPendaftaran.length}</div>
              <div className="label-metrik">Total Berkas PPDB</div>
            </div>
          </div>
          <div className="kartu-metrik-item">
            <div className="ikon-metrik-lingkar">⏳</div>
            <div>
              <div className="angka-metrik">
                {daftarPendaftaran.filter((p) => p.status_pendaftaran === 'Menunggu Verifikasi').length}
              </div>
              <div className="label-metrik">Menunggu Verifikasi</div>
            </div>
          </div>
          <div className="kartu-metrik-item">
            <div className="ikon-metrik-lingkar">✅</div>
            <div>
              <div className="angka-metrik">
                {daftarPendaftaran.filter((p) => p.status_pendaftaran === 'Diverifikasi' || p.status_pendaftaran === 'Diterima').length}
              </div>
              <div className="label-metrik">Diverifikasi &amp; Diterima</div>
            </div>
          </div>
          <div className="kartu-metrik-item">
            <div className="ikon-metrik-lingkar">💬</div>
            <div>
              <div className="angka-metrik">{daftarPesan.length}</div>
              <div className="label-metrik">Pesan Masuk Publik</div>
            </div>
          </div>
        </div>

        {/* Tab Navigasi Admin */}
        <div className="baris-tab-admin">
          <div className="grup-tab-tombol">
            <button
              type="button"
              onClick={() => setTabAktif('pendaftaran')}
              className={`tombol-tab-admin ${tabAktif === 'pendaftaran' ? 'aktif' : ''}`}
            >
              📋 Berkas Pendaftaran PPDB ({daftarPendaftaran.length})
            </button>
            <button
              type="button"
              onClick={() => setTabAktif('pesan')}
              className={`tombol-tab-admin ${tabAktif === 'pesan' ? 'aktif' : ''}`}
            >
              📬 Pesan &amp; Pertanyaan Kontak ({daftarPesan.length})
            </button>
          </div>

          <button
            type="button"
            onClick={muatDataAdmin}
            className="tombol-segarkan-admin"
          >
            🔄 Segarkan Data
          </button>
        </div>

        {/* TAB 1: TABEL PENDAFTARAN */}
        {tabAktif === 'pendaftaran' && (
          <div className="kartu-tabel-admin">
            <div className="baris-alat-tabel">
              <input
                type="text"
                placeholder="Cari nomor registrasi, nama anak, atau orang tua..."
                value={kataKunciPencarian}
                onChange={(e) => setKataKunciPencarian(e.target.value)}
                className="input-cari-admin"
              />
              <span className="info-jumlah-baris">
                Menampilkan {pendaftaranTersaring.length} dari {daftarPendaftaran.length} data
              </span>
            </div>

            {sedangMemuat ? (
              <div className="kotak-sedang-memuat">Memuat data pendaftaran calon siswa...</div>
            ) : pendaftaranTersaring.length === 0 ? (
              <div className="kotak-data-kosong">
                Belum ada data pendaftaran yang sesuai dengan pencarian.
              </div>
            ) : (
              <div className="wadah-tabel-responsif">
                <table className="tabel-admin-resmi">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>No. Registrasi</th>
                      <th>Nama Lengkap Anak</th>
                      <th>Program</th>
                      <th>Orang Tua / Wali</th>
                      <th>WhatsApp</th>
                      <th>Status Berkas</th>
                      <th>Tanggal Masuk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendaftaranTersaring.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <span className="badge-no-reg">{item.nomor_registrasi}</span>
                        </td>
                        <td>
                          <strong>{item.nama_lengkap_anak}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                            {item.jenis_kelamin} • TTL: {item.tempat_lahir}, {item.tanggal_lahir ? String(item.tanggal_lahir).substring(0, 10) : '-'}
                          </div>
                        </td>
                        <td>{item.pilihan_program}</td>
                        <td>{item.nama_orang_tua_wali}</td>
                        <td>
                          <a
                            href={`https://wa.me/${String(item.nomor_whatsapp).replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="tautan-wa-tabel"
                          >
                            📱 {item.nomor_whatsapp}
                          </a>
                        </td>
                        <td>
                          <span className={`status-pill ${String(item.status_pendaftaran || '').toLowerCase().replace(/\s+/g, '-')}`}>
                            {item.status_pendaftaran || 'Menunggu Verifikasi'}
                          </span>
                        </td>
                        <td>{item.dibuat_pada ? String(item.dibuat_pada).substring(0, 10) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TABEL PESAN KONTAK */}
        {tabAktif === 'pesan' && (
          <div className="kartu-tabel-admin">
            {sedangMemuat ? (
              <div className="kotak-sedang-memuat">Memuat daftar pesan masuk...</div>
            ) : daftarPesan.length === 0 ? (
              <div className="kotak-data-kosong">Belum ada pesan kontak masuk dari publik.</div>
            ) : (
              <div className="wadah-tabel-responsif">
                <table className="tabel-admin-resmi">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Nama Pengirim</th>
                      <th>Kontak</th>
                      <th>Topik / Subjek</th>
                      <th>Isi Pesan Pertanyaan</th>
                      <th>Waktu Masuk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarPesan.map((pesan, idx) => (
                      <tr key={pesan.id || idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{pesan.nama_pengirim}</strong>
                        </td>
                        <td>
                          <div>✉️ {pesan.email}</div>
                          {pesan.nomor_telepon && (
                            <div style={{ fontSize: '0.8rem', color: '#16A34A' }}>
                              📱 {pesan.nomor_telepon}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="badge-subjek">{pesan.subjek}</span>
                        </td>
                        <td style={{ maxWidth: '340px', lineHeight: '1.5' }}>
                          {pesan.isi_pesan}
                        </td>
                        <td>{pesan.dibuat_pada ? String(pesan.dibuat_pada).substring(0, 10) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

