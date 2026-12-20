import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { cekStatusPendaftaran } from '../services/layananApi';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  ArrowRight,
  ShieldCheck,
  Calendar,
  PhoneCall,
  CreditCard,
  Printer,
  Clock,
} from 'lucide-react';

// Halaman Khusus: Pengecekan Mandiri Status Pendaftaran Calon Siswa SD Qita
export default function HalamanCekStatusPpdb() {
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
        setPesanGalat(hasil.pesan || 'Nomor registrasi pendaftaran tidak ditemukan.');
      }
    } catch (err) {
      setPesanGalat('Gagal memeriksa status. Silakan periksa koneksi internet Anda.');
    } finally {
      setSedangMencari(false);
    }
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(angka || 250000);
  };

  const sudahLunas = dataHasil?.status_pembayaran === 'Lunas';

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>PPDB</span>
            <span>/</span>
            <span className="aktif">Cek Status Pendaftaran</span>
          </div>
          <h1 className="judul-halaman-sub">Pengecekan Status Pendaftaran</h1>
          <p className="subjudul-halaman-sub">
            Layanan mandiri bagi orang tua untuk memantau status verifikasi berkas, pembayaran biaya pendaftaran, dan tahapan seleksi penerimaan siswa baru.
          </p>
        </div>
      </section>

      {/* Konten Pengecekan Status */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          <div className="wadah-kotak-cek-status-pusat">
            <div className="kotak-pencarian-status-premium">
              <div className="kepala-seksi-tengah" style={{ marginBottom: '24px' }}>
                <div className="lencana-kategori-monokrom">
                  <Search size={15} strokeWidth={2.2} />
                  <span>Layanan Mandiri PPDB</span>
                </div>
                <h2 className="judul-seksi-besar">Masukkan Nomor Registrasi</h2>
                <p className="keterangan-seksi-tengah">
                  Gunakan nomor registrasi unik (contoh: <code>REG-2026-1001</code>) yang Anda peroleh saat mengirimkan formulir PPDB online.
                </p>
              </div>

              {/* Form Input Nomor Registrasi */}
              <form onSubmit={tanganiPencarian} className="baris-formulir-cari-status">
                <input
                  type="text"
                  value={nomorRegistrasi}
                  onChange={(e) => setNomorRegistrasi(e.target.value.toUpperCase())}
                  placeholder="Contoh: REG-2026-1001"
                  className="input-registrasi-teks"
                  id="input-nomor-registrasi-page"
                  required
                />
                <button
                  type="submit"
                  disabled={sedangMencari}
                  className="tombol-forest-green"
                  id="tombol-submit-cek-status"
                >
                  <Search size={16} strokeWidth={2.2} />
                  <span>{sedangMencari ? 'Memeriksa...' : 'Periksa Status'}</span>
                </button>
              </form>

              {/* Pesan Galat jika tidak ditemukan */}
              {pesanGalat && (
                <div className="kotak-galat-pencarian">
                  <AlertCircle size={18} className="ikon-galat-merah" />
                  <span>{pesanGalat}</span>
                </div>
              )}

              {/* Hasil Pencarian Berhasil */}
              {dataHasil && (
                <div className="kartu-hasil-status-resmi">
                  <div className="kepala-hasil-status-baris">
                    <div>
                      <div className="label-nama-calon">NAMA CALON PESERTA DIDIK:</div>
                      <h3 className="nama-calon-teks">{dataHasil.nama_lengkap_anak}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className={sudahLunas ? 'lencana-status-hijau' : 'lencana-status-kuning'}>
                        ● {sudahLunas ? 'Biaya Lunas' : 'Menunggu Bayar (Rp250.000)'}
                      </span>
                      <span className="lencana-kategori-monokrom">
                        {dataHasil.status_pendaftaran}
                      </span>
                    </div>
                  </div>

                  <div className="kisi-rincian-status-calon">
                    <div className="item-rincian-status">
                      <span className="label-rincian-status">Nomor Registrasi:</span>
                      <span className="nilai-rincian-status"><strong>{dataHasil.nomor_registrasi}</strong></span>
                    </div>
                    <div className="item-rincian-status">
                      <span className="label-rincian-status">Peminatan Program:</span>
                      <span className="nilai-rincian-status">{dataHasil.pilihan_program}</span>
                    </div>
                    <div className="item-rincian-status">
                      <span className="label-rincian-status">Biaya PPDB:</span>
                      <span className="nilai-rincian-status"><strong>{formatRupiah(dataHasil.nominal_biaya)}</strong></span>
                    </div>
                    <div className="item-rincian-status">
                      <span className="label-rincian-status">Status Pembayaran:</span>
                      <span className="nilai-rincian-status">{dataHasil.status_pembayaran}</span>
                    </div>
                  </div>

                  {/* KONDISI 1: BELUM LUNAS -> Berikan Tombol Bayar */}
                  {!sudahLunas && (
                    <div className="kotak-peringatan-pembayaran-tertunda">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Clock size={20} className="ikon-monokrom-hijau" />
                        <div>
                          <strong style={{ display: 'block', color: 'var(--warna-forest-green)' }}>
                            Tagihan Biaya Pendaftaran Belum Terverifikasi
                          </strong>
                          <span style={{ fontSize: '0.88rem', color: 'var(--warna-teks-lembut)' }}>
                            Sesuai ketentuan SRS SD Qita, berkas pendaftaran tidak dapat diproses ke tahap verifikasi dan jadwal wawancara sebelum pembayaran Rp250.000 diselesaikan melalui Midtrans.
                          </span>
                        </div>
                      </div>
                      <div style={{ marginTop: '16px' }}>
                        <Link
                          to={`/ppdb/pembayaran/${dataHasil.nomor_registrasi}`}
                          className="tombol-forest-green"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                        >
                          <CreditCard size={16} strokeWidth={2.2} />
                          <span>Bayar Tagihan Sekarang ({formatRupiah(dataHasil.nominal_biaya)})</span>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* KONDISI 2: SUDAH LUNAS -> Tampilkan Jadwal Wawancara & Bukti */}
                  {sudahLunas && (
                    <>
                      {dataHasil.jadwal_wawancara && (
                        <div className="kotak-jadwal-observasi-aktif" style={{ marginTop: '20px' }}>
                          <div className="kepala-jadwal-observasi">
                            <Calendar size={18} className="ikon-monokrom-hijau" />
                            <strong>Jadwal Observasi &amp; Wawancara Siswa:</strong>
                          </div>
                          <p style={{ margin: '8px 0 0 0', fontWeight: 600, color: 'var(--warna-forest-green)' }}>
                            {dataHasil.jadwal_wawancara}
                          </p>
                        </div>
                      )}

                      <div style={{ marginTop: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <Link
                          to={`/ppdb/bukti/${dataHasil.nomor_registrasi}`}
                          className="tombol-forest-green"
                        >
                          <Printer size={16} strokeWidth={2.2} />
                          <span>Cetak Bukti Pendaftaran &amp; Pembayaran</span>
                        </Link>
                      </div>
                    </>
                  )}

                  {dataHasil.catatan_admin && (
                    <div className="kotak-catatan-verifikasi-sekolah" style={{ marginTop: '20px' }}>
                      <strong>Catatan Petugas Administrasi:</strong>
                      <p>{dataHasil.catatan_admin}</p>
                    </div>
                  )}

                  <div className="keterangan-keamanan-data" style={{ marginTop: '16px' }}>
                    <ShieldCheck size={14} />
                    <span>Layanan ini melindungi kerahasiaan data pribadi calon siswa dan hanya menampilkan ringkasan status pendaftaran resmi.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bantuan & Tautan Formulir Baru */}
            <div className="kotak-bantuan-pendaftaran-baru">
              <div>
                <h4 className="judul-bantuan-h4">Belum Melakukan Pendaftaran Siswa Baru?</h4>
                <p className="keterangan-bantuan-p">
                  Silakan isi formulir pendaftaran daring resmi untuk mendapatkan nomor registrasi dan jadwal observasi ramah anak.
                </p>
              </div>
              <Link to="/ppdb/pendaftaran" className="tombol-outline-hijau" style={{ flexShrink: 0 }}>
                <FileEdit size={16} strokeWidth={2.2} />
                <span>Buka Formulir Pendaftaran</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

