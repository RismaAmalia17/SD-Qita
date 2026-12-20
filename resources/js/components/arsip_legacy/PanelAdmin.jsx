import React, { useState, useEffect } from 'react';
import { ambilSemuaPendaftaranAdmin, ambilSemuaPesanAdmin } from '../services/layananApi';

// Komponen Panel Pengelola / Admin SD Qita — Modern Premium Green Design
export default function PanelAdmin({ tutupPanelAdmin }) {
  const [tabAktif, setTabAktif] = useState('pendaftaran');
  const [daftarPendaftaran, setDaftarPendaftaran] = useState([]);
  const [daftarPesan, setDaftarPesan] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);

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
      console.error('Kendala memuat data panel admin:', galat);
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    muatDataAdmin();
  }, []);

  return (
    <div className="wadah-halaman">
      <div className="wadah-panel-admin">
        {/* Kepala Panel Admin */}
        <div className="kepala-panel-admin">
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--warna-soft-green)', fontWeight: 700, letterSpacing: '1px' }}>
              PANEL PENGELOLA INTERNAL
            </span>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--warna-white)', marginTop: '2px' }}>
              Dasbor Administrasi SD Qita
            </h3>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={muatDataAdmin}
              className="tombol-outline-hijau"
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
            >
              🔄 Segarkan Data
            </button>
            <button
              onClick={tutupPanelAdmin}
              className="tombol-admin-sakelar"
              style={{ background: '#DC2626', color: 'white', borderColor: '#B91C1C' }}
            >
              Tutup Panel
            </button>
          </div>
        </div>

        {/* Tab Navigasi Admin */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setTabAktif('pendaftaran')}
            className={tabAktif === 'pendaftaran' ? 'tombol-forest-green' : 'tombol-outline-hijau'}
            style={{ fontSize: '0.86rem', padding: '8px 16px' }}
          >
            Berkas Pendaftaran Siswa Baru ({daftarPendaftaran.length})
          </button>
          <button
            onClick={() => setTabAktif('pesan')}
            className={tabAktif === 'pesan' ? 'tombol-forest-green' : 'tombol-outline-hijau'}
            style={{ fontSize: '0.86rem', padding: '8px 16px' }}
          >
            Pesan Masuk Publik ({daftarPesan.length})
          </button>
        </div>

        {/* Konten Tab */}
        {sedangMemuat ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
            Memuat data administrasi...
          </div>
        ) : tabAktif === 'pendaftaran' ? (
          /* Tabel Pendaftaran Siswa */
          <div className="tabel-responsif">
            {daftarPendaftaran.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                Belum ada berkas pendaftaran baru yang masuk.
              </div>
            ) : (
              <table className="tabel-admin-data">
                <thead>
                  <tr>
                    <th>No. Registrasi</th>
                    <th>Nama Calon Siswa</th>
                    <th>Nama Orang Tua/Wali</th>
                    <th>WhatsApp</th>
                    <th>Program Dipilih</th>
                    <th>Status</th>
                    <th>Tanggal Masuk</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarPendaftaran.map((baris) => (
                    <tr key={baris.id || baris.nomor_registrasi}>
                      <td>
                        <strong style={{ color: 'var(--warna-soft-green)' }}>{baris.nomor_registrasi}</strong>
                      </td>
                      <td>{baris.nama_lengkap_anak}</td>
                      <td>{baris.nama_orang_tua_wali}</td>
                      <td>{baris.nomor_whatsapp}</td>
                      <td>{baris.pilihan_program}</td>
                      <td>
                        <span className="lencana-status-badge" style={{ fontSize: '0.75rem' }}>
                          {baris.status_pendaftaran || 'Menunggu Verifikasi'}
                        </span>
                      </td>
                      <td>
                        {new Date(baris.dibuat_pada).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          /* Tabel Pesan Masuk */
          <div className="tabel-responsif">
            {daftarPesan.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                Belum ada pesan kontak dari masyarakat.
              </div>
            ) : (
              <table className="tabel-admin-data">
                <thead>
                  <tr>
                    <th>Pengirim</th>
                    <th>Email</th>
                    <th>Nomor Telepon</th>
                    <th>Subjek</th>
                    <th>Isi Pesan</th>
                    <th>Waktu Pengiriman</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarPesan.map((pesan) => (
                    <tr key={pesan.id}>
                      <td><strong>{pesan.nama_pengirim}</strong></td>
                      <td>{pesan.email}</td>
                      <td>{pesan.nomor_telepon || '-'}</td>
                      <td>{pesan.subjek}</td>
                      <td style={{ maxWidth: '320px', whiteSpace: 'pre-wrap' }}>{pesan.isi_pesan}</td>
                      <td>
                        {new Date(pesan.dibuat_pada).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
