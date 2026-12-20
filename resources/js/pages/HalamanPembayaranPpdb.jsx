import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Lock,
  RefreshCw,
  QrCode,
  Building,
  Wallet,
  Sparkles,
  X,
  ChevronDown,
} from 'lucide-react';
import { ambilTagihanPpdb, prosesChargeMetodeApi } from '../services/layananApi';

export default function HalamanPembayaranPpdb() {
  const { nomorRegistrasi } = useParams();
  const navigasi = useNavigate();

  const [inputNoReg, setInputNoReg] = useState(nomorRegistrasi || '');
  const [dataTagihan, setDataTagihan] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState('');
  const [sedangBayar, setSedangBayar] = useState(false);

  // Modal Pilih Metode Pembayaran (Sesuai Desain Gambar 1)
  const [bukaModalMetode, setBukaModalMetode] = useState(false);
  const [metodePilihan, setMetodePilihan] = useState('va'); // 'va', 'permata', 'mandiri', 'qris', 'kartu'
  const [bankVa, setBankVa] = useState('BCA VA');
  const [subQris, setSubQris] = useState('QRIS (GoPay)');

  // Memuat data tagihan resmi dari backend
  const muatTagihan = async (noReg) => {
    if (!noReg) {
      setSedangMemuat(false);
      return;
    }
    setSedangMemuat(true);
    setPesanGalat('');
    try {
      const respon = await ambilTagihanPpdb(noReg);
      if (respon.sukses) {
        setDataTagihan(respon.data);

        // Jika sudah lunas, arahkan langsung ke halaman status pembayaran
        if (respon.data.status_pembayaran === 'Lunas') {
          navigasi(`/ppdb/pembayaran/status/${noReg}`, { replace: true });
        }
      } else {
        setPesanGalat(respon.pesan || 'Tagihan pendaftaran tidak ditemukan.');
      }
    } catch (err) {
      setPesanGalat('Gagal menghubungi server untuk memuat tagihan.');
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    if (nomorRegistrasi) {
      muatTagihan(nomorRegistrasi);
    } else {
      setSedangMemuat(false);
    }
  }, [nomorRegistrasi]);

  // Bersihkan setiap elemen Snap SDK atau pita TEST bawaan Midtrans agar tampilan bersih murni seperti CikalTas
  useEffect(() => {
    const bersihkanElemenSnapBawaan = () => {
      // 1. Hapus tag script snap jika ada
      const script = document.getElementById('midtrans-snap-script');
      if (script) script.remove();

      // 2. Hapus iframe snap jika pernah terbentuk
      const iframes = document.querySelectorAll('iframe[id*="snap"], iframe[name*="popup_"]');
      iframes.forEach((el) => el.remove());

      // 3. Hapus elemen pita kuning 'TEST' jika muncul di layar
      const elemen = document.querySelectorAll('div');
      elemen.forEach((el) => {
        if (
          (el.style.position === 'fixed' || el.style.position === 'absolute') &&
          (el.innerText?.trim() === 'TEST' || el.textContent?.trim() === 'TEST')
        ) {
          el.remove();
        }
      });
    };

    bersihkanElemenSnapBawaan();
    const interval = setInterval(bersihkanElemenSnapBawaan, 150);
    return () => clearInterval(interval);
  }, []);

  // Eksekusi pembayaran Custom Direct Core API (Sesuai alur CikalTas tanpa popup Snap bawaan)
  const prosesLanjutBayar = async () => {
    setBukaModalMetode(false);
    setSedangBayar(true);
    setPesanGalat('');

    let metodeKirim = 'bca';
    if (metodePilihan === 'va') {
      if (bankVa.includes('BNI')) metodeKirim = 'bni';
      else if (bankVa.includes('BRI')) metodeKirim = 'bri';
      else if (bankVa.includes('CIMB')) metodeKirim = 'cimb';
      else metodeKirim = 'bca';
    } else if (metodePilihan === 'permata') {
      metodeKirim = 'permata';
    } else if (metodePilihan === 'mandiri') {
      metodeKirim = 'mandiri';
    } else if (metodePilihan === 'qris') {
      metodeKirim = 'qris';
    } else if (metodePilihan === 'kartu') {
      metodeKirim = 'bca';
    }

    try {
      const respon = await prosesChargeMetodeApi(dataTagihan.nomor_registrasi, metodeKirim);
      if (respon.sukses) {
        // Alihkan langsung ke halaman status pending dengan membawa data VA/QR Code
        navigasi(`/ppdb/pembayaran/status/${dataTagihan.nomor_registrasi}`, {
          state: {
            dataCharge: respon.data,
          },
        });
      } else {
        setPesanGalat(respon.pesan || 'Gagal memproses metode pembayaran.');
      }
    } catch (err) {
      setPesanGalat('Gagal menghubungi server untuk memproses metode pembayaran.');
    } finally {
      setSedangBayar(false);
    }
  };

  const tanganiCariTagihanManual = (e) => {
    e.preventDefault();
    if (inputNoReg.trim()) {
      navigasi(`/ppdb/pembayaran/${inputNoReg.trim().toUpperCase()}`);
    }
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(angka || 250000);
  };

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Sub Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <Link to="/ppdb/pendaftaran">PPDB</Link>
            <span>/</span>
            <span className="aktif">Pembayaran Biaya Pendaftaran</span>
          </div>
          <h1 className="judul-halaman-sub">Pembayaran Biaya Pendaftaran PPDB</h1>
          <p className="subjudul-halaman-sub">
            Selesaikan tagihan administrasi pendaftaran secara aman melalui Payment Gateway Midtrans untuk melanjutkan ke tahap verifikasi berkas dan observasi.
          </p>
        </div>
      </section>

      {/* Konten Utama Pembayaran */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          <div className="wadah-pembayaran-tengah">
            {/* ALUR TAHAPAN PPDB (STEP TRACKER) */}
            <div className="alur-tahapan-ppdb" style={{ marginBottom: '28px' }}>
              <div className="item-tahap-ppdb selesai">
                <div className="nomor-lingkar-tahap">
                  <CheckCircle2 size={18} strokeWidth={2.5} />
                </div>
                <div className="label-tahap-ppdb">
                  <span className="judul-tahap-ppdb">Langkah 1: Formulir & Dokumen</span>
                  <span className="sub-tahap-ppdb">Data Calon Siswa & Berkas Terkirim</span>
                </div>
              </div>

              <div className="pemisah-tahap-ppdb"></div>

              <div className="item-tahap-ppdb aktif">
                <div className="nomor-lingkar-tahap">2</div>
                <div className="label-tahap-ppdb">
                  <span className="judul-tahap-ppdb">Langkah 2: Pembayaran Midtrans</span>
                  <span className="sub-tahap-ppdb">Biaya Registrasi Rp250.000 (Aktif)</span>
                </div>
              </div>

              <div className="pemisah-tahap-ppdb"></div>

              <div className="item-tahap-ppdb">
                <div className="nomor-lingkar-tahap">3</div>
                <div className="label-tahap-ppdb">
                  <span className="judul-tahap-ppdb">Langkah 3: Bukti & Observasi</span>
                  <span className="sub-tahap-ppdb">Cetak Tanda Bukti & Jadwal Wawancara</span>
                </div>
              </div>
            </div>

            {/* Form Cari Nomor Registrasi jika dibuka tanpa parameter URL */}
            {!nomorRegistrasi && (
              <div className="kotak-pencarian-status-premium" style={{ marginBottom: '32px' }}>
                <h2 className="judul-seksi-besar" style={{ fontSize: '1.25rem', marginBottom: '8px' }}>
                  Masukkan Nomor Registrasi Calon Siswa
                </h2>
                <p className="keterangan-seksi-tengah" style={{ marginBottom: '16px' }}>
                  Ketik nomor registrasi yang Anda peroleh saat mengisi formulir pendaftaran daring.
                </p>
                <form onSubmit={tanganiCariTagihanManual} className="baris-formulir-cari-status">
                  <input
                    type="text"
                    value={inputNoReg}
                    onChange={(e) => setInputNoReg(e.target.value.toUpperCase())}
                    placeholder="Contoh: REG-2026-1001"
                    className="input-registrasi-teks"
                    required
                  />
                  <button type="submit" className="tombol-forest-green">
                    <span>Lihat Tagihan</span>
                    <ArrowRight size={16} strokeWidth={2.2} />
                  </button>
                </form>
              </div>
            )}

            {/* Indikator Memuat */}
            {sedangMemuat && (
              <div className="kotak-memuat-tengah">
                <RefreshCw size={24} className="animasi-putar" />
                <p>Memuat data tagihan pendaftaran...</p>
              </div>
            )}

            {/* Notifikasi Galat */}
            {pesanGalat && (
              <div className="kotak-notif-galat" style={{ marginBottom: '24px' }}>
                <AlertCircle size={18} className="ikon-galat-merah" />
                <span>{pesanGalat}</span>
              </div>
            )}

            {/* Detail Tagihan dan Aksi Pembayaran */}
            {dataTagihan && !sedangMemuat && (
              <div className="kartu-rincian-tagihan-premium">
                {/* Header Tagihan */}
                <div className="kepala-kartu-tagihan">
                  <div>
                    <span className="lencana-kategori-monokrom">
                      <Lock size={13} strokeWidth={2.2} />
                      <span>Tagihan Resmi PPDB 2026/2027</span>
                    </span>
                    <h2 className="judul-tagihan-teks">Biaya Formulir &amp; Seleksi Observasi</h2>
                  </div>
                  <div className="status-tagihan-lencana">
                    <Clock size={15} />
                    <span>{dataTagihan.status_pembayaran}</span>
                  </div>
                </div>

                {/* Ringkasan Calon Siswa */}
                <div className="kisi-data-siswa-tagihan">
                  <div className="kolom-data-tagihan">
                    <span className="label-kecil-tagihan">Nomor Registrasi</span>
                    <strong className="nilai-teks-tagihan">{dataTagihan.nomor_registrasi}</strong>
                  </div>
                  <div className="kolom-data-tagihan">
                    <span className="label-kecil-tagihan">Nama Calon Siswa</span>
                    <strong className="nilai-teks-tagihan">{dataTagihan.nama_lengkap_anak}</strong>
                  </div>
                  <div className="kolom-data-tagihan">
                    <span className="label-kecil-tagihan">Peminatan Program</span>
                    <strong className="nilai-teks-tagihan">{dataTagihan.pilihan_program}</strong>
                  </div>
                  <div className="kolom-data-tagihan">
                    <span className="label-kecil-tagihan">Nama Orang Tua / Wali</span>
                    <strong className="nilai-teks-tagihan">{dataTagihan.nama_orang_tua_wali}</strong>
                  </div>
                </div>

                {/* Rincian Biaya Nominal (Rp250.000) */}
                <div className="kotak-nominal-pembayaran">
                  <div className="baris-nominal-total" style={{ borderTop: 'none', paddingTop: 0 }}>
                    <div>
                      <div className="label-total-bayar">TOTAL PEMBAYARAN</div>
                      <div className="sublabel-pembayaran-sekali">Biaya resmi satu kali per calon peserta didik</div>
                    </div>
                    <div className="angka-total-bayar">
                      {formatRupiah(dataTagihan.nominal)}
                    </div>
                  </div>
                </div>

                {/* Tombol Utama Bayar Sekarang -> Membuka Modal Pilihan Metode */}
                <div className="wadah-tombol-aksi-bayar" style={{ marginTop: '24px' }}>
                  <button
                    type="button"
                    onClick={() => setBukaModalMetode(true)}
                    disabled={sedangBayar}
                    className="tombol-forest-green tombol-bayar-lebar"
                    id="tombol-bayar-midtrans"
                  >
                    <CreditCard size={20} strokeWidth={2.4} />
                    <span>
                      {sedangBayar ? 'Membuka Gerbang Pembayaran Midtrans...' : `Bayar Sekarang ${formatRupiah(dataTagihan.nominal)}`}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MODAL POPUP: PILIH METODE PEMBAYARAN (SESUAI GAMBAR 1) */}
      {bukaModalMetode && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
          }}
          onClick={() => setBukaModalMetode(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '540px',
              width: '100%',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 26px',
                borderBottom: '1px solid #E2E8F0',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1E293B' }}>
                Pilih Metode Pembayaran
              </h3>
              <button
                type="button"
                onClick={() => setBukaModalMetode(false)}
                style={{
                  border: 'none',
                  background: '#F1F5F9',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#475569',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Pilihan Metode Pembayaran */}
            <div style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* 1. Virtual Account (BCA/BNI/BRI/CIMB) */}
              <div
                style={{
                  border: `1.5px solid ${metodePilihan === 'va' ? '#16A34A' : '#E2E8F0'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  background: metodePilihan === 'va' ? '#F0FDF4' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setMetodePilihan('va')}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '0.94rem', color: '#1E293B' }}>
                  <input
                    type="radio"
                    name="metode_pembayaran"
                    checked={metodePilihan === 'va'}
                    onChange={() => setMetodePilihan('va')}
                    style={{ accentColor: '#16A34A', width: '18px', height: '18px' }}
                  />
                  <span>Virtual Account (BCA/BNI/BRI/CIMB)</span>
                </label>

                {metodePilihan === 'va' && (
                  <div style={{ marginTop: '12px', paddingLeft: '30px' }}>
                    <select
                      value={bankVa}
                      onChange={(e) => setBankVa(e.target.value)}
                      className="bidang-select"
                      style={{ width: '100%', background: '#FFFFFF', padding: '10px 14px' }}
                    >
                      <option value="BCA VA">BCA VA</option>
                      <option value="BNI VA">BNI VA</option>
                      <option value="BRI VA">BRI VA</option>
                      <option value="CIMB Niaga VA">CIMB Niaga VA</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 2. Permata VA */}
              <div
                style={{
                  border: `1.5px solid ${metodePilihan === 'permata' ? '#16A34A' : '#E2E8F0'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  background: metodePilihan === 'permata' ? '#F0FDF4' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setMetodePilihan('permata')}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '0.94rem', color: '#1E293B' }}>
                  <input
                    type="radio"
                    name="metode_pembayaran"
                    checked={metodePilihan === 'permata'}
                    onChange={() => setMetodePilihan('permata')}
                    style={{ accentColor: '#16A34A', width: '18px', height: '18px' }}
                  />
                  <span>Permata VA</span>
                </label>
              </div>

              {/* 3. Mandiri Bill (eChannel) */}
              <div
                style={{
                  border: `1.5px solid ${metodePilihan === 'mandiri' ? '#16A34A' : '#E2E8F0'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  background: metodePilihan === 'mandiri' ? '#F0FDF4' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setMetodePilihan('mandiri')}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '0.94rem', color: '#1E293B' }}>
                  <input
                    type="radio"
                    name="metode_pembayaran"
                    checked={metodePilihan === 'mandiri'}
                    onChange={() => setMetodePilihan('mandiri')}
                    style={{ accentColor: '#16A34A', width: '18px', height: '18px' }}
                  />
                  <span>Mandiri Bill (eChannel)</span>
                </label>
              </div>

              {/* 4. QRIS */}
              <div
                style={{
                  border: `1.5px solid ${metodePilihan === 'qris' ? '#16A34A' : '#E2E8F0'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  background: metodePilihan === 'qris' ? '#F0FDF4' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setMetodePilihan('qris')}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '0.94rem', color: '#1E293B' }}>
                  <input
                    type="radio"
                    name="metode_pembayaran"
                    checked={metodePilihan === 'qris'}
                    onChange={() => setMetodePilihan('qris')}
                    style={{ accentColor: '#16A34A', width: '18px', height: '18px' }}
                  />
                  <span>QRIS</span>
                </label>

                {metodePilihan === 'qris' && (
                  <div style={{ marginTop: '12px', paddingLeft: '30px' }}>
                    <select
                      value={subQris}
                      onChange={(e) => setSubQris(e.target.value)}
                      className="bidang-select"
                      style={{ width: '100%', background: '#FFFFFF', padding: '10px 14px' }}
                    >
                      <option value="QRIS (GoPay)">QRIS (GoPay)</option>
                      <option value="QRIS (ShopeePay)">QRIS (ShopeePay)</option>
                      <option value="QRIS (Semua M-Banking & E-Wallet)">QRIS (Semua M-Banking & E-Wallet)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 5. Kartu Kredit / Debit */}
              <div
                style={{
                  border: `1.5px solid ${metodePilihan === 'kartu' ? '#16A34A' : '#E2E8F0'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  background: metodePilihan === 'kartu' ? '#F0FDF4' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setMetodePilihan('kartu')}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '0.94rem', color: '#1E293B' }}>
                  <input
                    type="radio"
                    name="metode_pembayaran"
                    checked={metodePilihan === 'kartu'}
                    onChange={() => setMetodePilihan('kartu')}
                    style={{ accentColor: '#16A34A', width: '18px', height: '18px' }}
                  />
                  <span>Kartu Debit / Kredit (Visa / Mastercard)</span>
                </label>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '16px 26px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setBukaModalMetode(false)}
                className="tombol-outline-hijau"
                style={{ padding: '12px 20px', fontSize: '0.92rem' }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={prosesLanjutBayar}
                className="tombol-forest-green"
                style={{ padding: '12px 28px', fontSize: '0.96rem', fontWeight: 700 }}
              >
                Lanjut Bayar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
