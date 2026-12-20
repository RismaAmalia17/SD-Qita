import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Printer,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  AlertCircle,
  RefreshCw,
  School,
  Download,
} from 'lucide-react';
import { ambilBuktiPembayaran } from '../services/layananApi';

// Halaman Khusus: Cetak Lembar Bukti Resmi Pendaftaran & Pembayaran PPDB SD Qita
export default function HalamanBuktiPpdb() {
  const { nomorRegistrasi } = useParams();

  const [dataBukti, setDataBukti] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState('');

  useEffect(() => {
    const muatBukti = async () => {
      if (!nomorRegistrasi) return;
      setSedangMemuat(true);
      setPesanGalat('');
      try {
        const respon = await ambilBuktiPembayaran(nomorRegistrasi);
        if (respon.sukses) {
          setDataBukti(respon.data);
        } else {
          setPesanGalat(respon.pesan || 'Bukti pembayaran belum dapat diakses.');
        }
      } catch (err) {
        setPesanGalat('Gagal memuat bukti pembayaran.');
      } finally {
        setSedangMemuat(false);
      }
    };

    muatBukti();
  }, [nomorRegistrasi]);

  const tanganiCetak = () => {
    window.print();
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(angka || 250000);
  };

  const formatTanggal = (tgl) => {
    if (!tgl) return '-';
    return new Date(tgl).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="halaman-bukti-pembayaran-wadah">
      {/* Bilah Aksi Atas (Hanya tampil di layar monitor, tersembunyi saat dicetak) */}
      <div className="baris-kendali-cetak-atas layar-saja">
        <div className="wadah-halaman">
          <div className="baris-fleks-antara">
            <Link to={`/ppdb/pembayaran/status/${nomorRegistrasi}`} className="tombol-kembali-beranda">
              <ArrowLeft size={16} strokeWidth={2.2} />
              <span>Kembali ke Status Pembayaran</span>
            </Link>

            {dataBukti && (
              <div className="kelompok-tombol-aksi-cetak" style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={tanganiCetak}
                  className="tombol-forest-green"
                  id="tombol-cetak-slip"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontWeight: 700 }}
                >
                  <Printer size={18} strokeWidth={2.2} />
                  <span>Cetak / Simpan PDF</span>
                </button>
              </div>
            )}
          </div>

          {dataBukti && (
            <div style={{ marginTop: '10px', fontSize: '0.82rem', color: '#334155', background: '#F8FAFC', padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1' }}>
              <strong>Petunjuk Cetak / Simpan PDF:</strong> Pada dialog cetak browser, atur <strong>Tujuan (Destination)</strong> menjadi <strong>Simpan sebagai PDF (Save as PDF)</strong> untuk mengunduh dokumen resmi ke perangkat Anda.
            </div>
          )}
        </div>
      </div>

      <div className="wadah-halaman">
        {/* Indikator Memuat */}
        {sedangMemuat && (
          <div className="kotak-memuat-tengah" style={{ minHeight: '350px' }}>
            <RefreshCw size={24} className="animasi-putar" />
            <p>Memverifikasi dan menyiapkan bukti pembayaran sah...</p>
          </div>
        )}

        {/* Notifikasi Galat jika Belum Lunas */}
        {pesanGalat && (
          <div className="wadah-pembayaran-tengah" style={{ marginTop: '40px' }}>
            <div className="kotak-notif-galat" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={20} className="ikon-galat-merah" />
                <strong style={{ fontSize: '1.05rem' }}>Akses Bukti Pendaftaran Dibatasi</strong>
              </div>
              <p style={{ margin: 0, lineHeight: 1.6 }}>{pesanGalat}</p>
              <div style={{ marginTop: '8px' }}>
                <Link to={`/ppdb/pembayaran/${nomorRegistrasi}`} className="tombol-forest-green">
                  <span>Lanjutkan ke Pembayaran Tagihan</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* LEMBAR KERTAS BUKTI RESMI (Desain Rapi & Elegan untuk Dicetak) */}
        {dataBukti && !sedangMemuat && (
          <div className="lembar-kertas-bukti-resmi" id="lembar-cetak-bukti">
            {/* Kop Surat Sekolah */}
            <div className="kop-surat-sekolah">
              <div className="logo-kop-kiri">
                <img
                  src="/aset/logo_sd_qita.png"
                  alt="Logo Resmi SD Qita"
                  className="gambar-logo-kop-cetak"
                />
              </div>
              <div className="identitas-kop-tengah">
                <h1 className="nama-sekolah-kop">SD QARYAH THAYYIBAH PURWOKERTO</h1>
                <div className="tagline-kop">ISLAMI - MANDIRI - BERWAWASAN LINGKUNGAN</div>
                <div className="legalitas-kop">
                  Terakreditasi • Sekolah Ramah Anak (Welcoming School)
                </div>
                <div className="alamat-kop">
                  Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152 • Telp: 083131555501 • Email: sdqita@gmail.com
                </div>
              </div>
            </div>

            <div className="garis-ganda-kop"></div>

            {/* Judul Dokumen */}
            <div className="judul-dokumen-bukti">
              <h2 className="judul-surat-h2">TANDA BUKTI PENDAFTARAN &amp; PEMBAYARAN RESMI</h2>
              <div className="nomor-surat-dokumen">
                PENERIMAAN PESERTA DIDIK BARU (PPDB) TAHUN AJARAN 2026/2027
              </div>
            </div>

            {/* Lencana Status Lunas */}
            <div className="baris-stempel-lunas">
              <div className="kotak-stempel-sah">
                <CheckCircle2 size={18} />
                <span>STATUS: PEMBAYARAN LUNAS (TERVERIFIKASI GATEWAY)</span>
              </div>
            </div>

            {/* Tabel Data Identitas Calon Siswa */}
            <div className="bagian-tabel-bukti">
              <h3 className="subjudul-tabel-bukti">A. Data Calon Peserta Didik</h3>
              <table className="tabel-rincian-bukti">
                <tbody>
                  <tr>
                    <td className="kolom-label-bukti" style={{ width: '220px' }}>Nomor Registrasi PPDB</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti"><strong>{dataBukti.nomor_registrasi}</strong></td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Nama Lengkap Anak</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti"><strong>{dataBukti.nama_lengkap_anak}</strong></td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Peminatan Program</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti">{dataBukti.pilihan_program}</td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Nama Orang Tua / Wali</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti">{dataBukti.nama_orang_tua_wali}</td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Nomor Kontak WhatsApp</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti">{dataBukti.nomor_whatsapp}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Tabel Rincian Transaksi */}
            <div className="bagian-tabel-bukti">
              <h3 className="subjudul-tabel-bukti">B. Rincian Pembayaran Biaya Pendaftaran</h3>
              <table className="tabel-rincian-bukti">
                <tbody>
                  <tr>
                    <td className="kolom-label-bukti" style={{ width: '220px' }}>Nomor Transaksi / Order ID</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti"><code>{dataBukti.nomor_transaksi}</code></td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Kategori Biaya</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti">Biaya Formulir, Administrasi &amp; Observasi PPDB SD Qita</td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Nominal Biaya</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti"><strong>{formatRupiah(dataBukti.nominal)}</strong></td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Kanal Pembayaran</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti">{dataBukti.metode_pembayaran}</td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Waktu Pelunasan</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti">{formatTanggal(dataBukti.dibayar_pada)}</td>
                  </tr>
                  <tr>
                    <td className="kolom-label-bukti">Kode Otorisasi Gateway</td>
                    <td className="kolom-pemisah">:</td>
                    <td className="kolom-nilai-bukti"><code>{dataBukti.kode_verifikasi}</code></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Informasi Tahap Observasi & Wawancara */}
            <div className="bagian-tabel-bukti">
              <h3 className="subjudul-tabel-bukti">C. Jadwal Observasi Ramah Anak &amp; Wawancara</h3>
              <div className="kotak-info-observasi-cetak">
                <p>
                  <strong>Jadwal Pelaksanaan:</strong> {dataBukti.jadwal_wawancara}
                </p>
                <p>
                  <strong>Lokasi:</strong> {dataBukti.lokasi_wawancara} (Ruang Konsultasi &amp; Saung Literasi SD Qita).
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>Perlengkapan yang Wajib Dibawa Saat Hadir:</strong>
                </p>
                <ul className="daftar-syarat-hadir-cetak">
                  <li>Lembar Bukti Pendaftaran &amp; Pembayaran ini (dicetak).</li>
                  <li>Fotokopi Akta Kelahiran Calon Siswa (1 lembar).</li>
                  <li>Fotokopi Kartu Keluarga / KK (1 lembar).</li>
                  <li>Pasfoto 3x4 berwarna (2 lembar).</li>
                </ul>
              </div>
            </div>

            {/* Tanda Tangan & Pengesahan */}
            <div className="bagian-pengesahan-cetak">
              <div className="kolom-ttd-kiri">
                <div className="label-ttd-kota">Banyumas, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                <div className="jabatan-ttd">Orang Tua / Wali Murid,</div>
                <div className="ruang-tanda-tangan"></div>
                <div className="nama-ttd">({dataBukti.nama_orang_tua_wali})</div>
              </div>

              <div className="kolom-ttd-kanan">
                <div className="label-ttd-kota">Panitia Penerimaan Siswa Baru,</div>
                <div className="jabatan-ttd">SD Qita Tahun Ajaran 2026/2027</div>
                <div className="stempel-panitia-cetak">
                  <span className="teks-stempel">TERVERIFIKASI SISTEM</span>
                </div>
                <div className="nama-ttd">Panitia PPDB SD Qita</div>
              </div>
            </div>

            {/* Catatan Kaki Dokumen */}
            <div className="catatan-kaki-dokumen-cetak">
              *Dokumen ini merupakan bukti pendaftaran dan pembayaran sah yang diterbitkan secara elektronik oleh Sistem Informasi Akademik SD Qita.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

