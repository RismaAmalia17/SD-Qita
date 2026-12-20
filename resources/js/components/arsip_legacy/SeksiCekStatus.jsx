import React, { useState } from 'react';
import { cekStatusPendaftaran } from '../services/layananApi';

// Komponen Pengecekan Mandiri Status Pendaftaran Siswa — Modern Premium Green SD Qita
export default function SeksiCekStatus() {
  const [nomorRegistrasi, setNomorRegistrasi] = useState('');
  const [sedangMencari, setSedangMencari] = useState(false);
  const [dataHasil, setDataHasil] = useState(null);
  const [pesanGalat, setPesanGalat] = useState('');

  const tanganiPencarian = async (e) => {
    e.preventDefault();
    if (!nomorRegistrasi.trim()) {
      setPesanGalat('Silakan masukkan nomor registrasi terlebih dahulu.');
      return;
    }

    setSedangMencari(true);
    setPesanGalat('');
    setDataHasil(null);

    try {
      const hasil = await cekStatusPendaftaran(nomorRegistrasi.trim());
      if (hasil.sukses) {
        setDataHasil(hasil.data);
      } else {
        setPesanGalat(hasil.pesan || 'Nomor registrasi tidak ditemukan.');
      }
    } catch (err) {
      setPesanGalat('Gagal memeriksa status. Silakan periksa jaringan Anda.');
    } finally {
      setSedangMencari(false);
    }
  };

  return (
    <section className="bagian-seksi latar-putih" id="cek-status">
      <div className="wadah-halaman">
        <div className="wadah-cek-status">
          <div style={{ maxWidth: '680px' }}>
            <div className="subjudul-seksi" style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)', color: 'var(--warna-soft-green)' }}>
              Layanan Mandiri PPDB
            </div>
            <h2 style={{ fontSize: '2rem', color: 'var(--warna-white)', marginBottom: '10px' }}>
              Cek Status Pendaftaran Calon Siswa
            </h2>
            <p style={{ color: '#E2E8F0', fontSize: '0.95rem' }}>
              Masukkan nomor registrasi pendaftaran (contoh: <code>REG-2026-1234</code>) yang Anda peroleh saat mengirimkan formulir PPDB online.
            </p>

            <form onSubmit={tanganiPencarian} className="formulir-cek-status">
              <input
                type="text"
                value={nomorRegistrasi}
                onChange={(e) => setNomorRegistrasi(e.target.value.toUpperCase())}
                placeholder="Masukkan Nomor Registrasi (Contoh: REG-2026-1001)"
                className="input-cek-registrasi"
                id="input-nomor-registrasi"
              />
              <button
                type="submit"
                disabled={sedangMencari}
                className="tombol-aksen-kuning"
                id="tombol-cek-status"
              >
                {sedangMencari ? 'Mencari...' : 'Periksa Status'}
              </button>
            </form>

            {/* Pesan Galat */}
            {pesanGalat && (
              <div
                style={{
                  marginTop: '18px',
                  backgroundColor: 'rgba(239, 68, 68, 0.2)',
                  border: '1px solid #EF4444',
                  padding: '12px 18px',
                  borderRadius: 'var(--radius-md)',
                  color: '#FCA5A5',
                  fontSize: '0.9rem',
                }}
              >
                ⚠️ {pesanGalat}
              </div>
            )}

            {/* Hasil Pencarian Berhasil */}
            {dataHasil && (
              <div className="kartu-hasil-status">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--warna-teks-pudar)', fontWeight: 600 }}>
                      NAMA CALON SISWA:
                    </span>
                    <h4 style={{ fontSize: '1.25rem', color: 'var(--warna-forest-green)' }}>
                      {dataHasil.nama_lengkap_anak}
                    </h4>
                  </div>

                  <span className="lencana-status-badge">
                    ● {dataHasil.status_pendaftaran}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '0.88rem', borderTop: '1px solid var(--warna-garis)', paddingTop: '12px', marginBottom: '14px' }}>
                  <div>
                    <strong>Nomor Registrasi:</strong> {dataHasil.nomor_registrasi}
                  </div>
                  <div>
                    <strong>Peminatan Program:</strong> {dataHasil.pilihan_program}
                  </div>
                </div>

                <div style={{ background: 'var(--warna-mint-light)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', fontSize: '0.86rem', border: '1px solid var(--warna-garis-hijau)' }}>
                  <strong style={{ color: 'var(--warna-forest-green)' }}>Catatan Verifikator:</strong> {dataHasil.catatan_admin}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
