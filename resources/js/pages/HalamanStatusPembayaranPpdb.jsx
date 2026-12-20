import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Clock,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Printer,
  CreditCard,
  Check,
  Copy,
  ExternalLink,
  Building,
  QrCode,
  Calendar,
} from 'lucide-react';
import {
  ambilTagihanPpdb,
  simulasiPembayaranSandbox,
} from '../services/layananApi';

export default function HalamanStatusPembayaranPpdb() {
  const { nomorRegistrasi } = useParams();
  const navigasi = useNavigate();
  const lokasi = useLocation();

  const dataCharge = lokasi.state?.dataCharge;
  const [tersalin, setTersalin] = useState(false);

  const [dataTagihan, setDataTagihan] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangMenyegarkan, setSedangMenyegarkan] = useState(false);
  const [pesanGalat, setPesanGalat] = useState('');

  const periksaStatusTerkini = async (tanpaIndikator = false) => {
    if (!nomorRegistrasi) return null;
    if (!tanpaIndikator) setSedangMenyegarkan(true);
    if (!tanpaIndikator) setPesanGalat('');
    try {
      const responTagihan = await ambilTagihanPpdb(nomorRegistrasi);

      if (responTagihan.sukses && responTagihan.data) {
        setDataTagihan(responTagihan.data);
        return responTagihan.data;
      } else if (!tanpaIndikator) {
        setPesanGalat(responTagihan.pesan || 'Data pembayaran tidak ditemukan.');
      }
    } catch (err) {
      if (!tanpaIndikator) {
        setPesanGalat('Gagal menghubungi server untuk memverifikasi pembayaran.');
      }
    } finally {
      setSedangMemuat(false);
      if (!tanpaIndikator) setSedangMenyegarkan(false);
    }
    return null;
  };

  // Sinkronisasi Real-Time: Auto-Polling REST (Memicu rekonsiliasi Midtrans Get Status API) + Focus Listener
  const pollingSedangBerjalanRef = useRef(false);
  const statusAkhirTercapaiRef = useRef(false);

  useEffect(() => {
    let aktif = true;
    statusAkhirTercapaiRef.current = false;

    const jalankanSinkronisasi = async (tampilkanLoading = false) => {
      if (!aktif || !nomorRegistrasi || statusAkhirTercapaiRef.current || pollingSedangBerjalanRef.current) {
        return;
      }
      pollingSedangBerjalanRef.current = true;
      try {
        const hasil = await periksaStatusTerkini(!tampilkanLoading);
        if (hasil && ['Lunas', 'Gagal', 'Kadaluarsa', 'Dibatalkan'].includes(hasil.status_pembayaran)) {
          statusAkhirTercapaiRef.current = true;
        }
      } finally {
        pollingSedangBerjalanRef.current = false;
      }
    };

    jalankanSinkronisasi(true);

    // Auto-polling tiap 1.5 detik selama transaksi masih Menunggu Pembayaran
    const intervalPolling = setInterval(() => {
      if (!statusAkhirTercapaiRef.current) {
        jalankanSinkronisasi(false);
      } else {
        clearInterval(intervalPolling);
      }
    }, 1500);

    // Langsung periksa ulang saat pengguna kembali dari tab Simulator Midtrans
    const tanganiFokus = () => {
      if (!document.hidden && !statusAkhirTercapaiRef.current) {
        jalankanSinkronisasi(false);
      }
    };
    window.addEventListener('focus', tanganiFokus);
    document.addEventListener('visibilitychange', tanganiFokus);

    return () => {
      aktif = false;
      clearInterval(intervalPolling);
      window.removeEventListener('focus', tanganiFokus);
      document.removeEventListener('visibilitychange', tanganiFokus);
    };
  }, [nomorRegistrasi]);

  // Bersihkan setiap elemen Snap bawaan atau pita TEST Midtrans agar layar 100% bersih seperti CikalTas
  useEffect(() => {
    const bersihkanElemenBawaan = () => {
      const script = document.getElementById('midtrans-snap-script');
      if (script) script.remove();
      const iframes = document.querySelectorAll('iframe[id*="snap"], iframe[name*="popup_"]');
      iframes.forEach((el) => el.remove());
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

    bersihkanElemenBawaan();
    const interval = setInterval(bersihkanElemenBawaan, 150);
    return () => clearInterval(interval);
  }, []);

  const salinKeClipboard = (teks) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    }
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(angka || 250000);
  };

  const sudahLunas = dataTagihan?.status_pembayaran === 'Lunas';

  const vaNumber = dataCharge?.va_number || dataTagihan?.va_number;
  const qrUrl = dataCharge?.qr_url || dataTagihan?.qr_url;
  const metodeNama = (dataCharge?.metode || dataTagihan?.metode_pembayaran || 'Virtual Account').toUpperCase();
  const adalahQris = metodeNama.includes('QRIS');
  const nomorTransaksiAktif = dataCharge?.nomor_transaksi || dataTagihan?.nomor_transaksi || `TRX-PPDB-${nomorRegistrasi}`;

  let bank = 'BCA';
  let simulatorUrl = 'https://simulator.sandbox.midtrans.com/bca/va/index';
  if (metodeNama.includes('BNI')) {
    bank = 'BNI';
    simulatorUrl = 'https://simulator.sandbox.midtrans.com/bni/va/index';
  } else if (metodeNama.includes('BRI')) {
    bank = 'BRI';
    simulatorUrl = 'https://simulator.sandbox.midtrans.com/bri/va/index';
  } else if (metodeNama.includes('PERMATA')) {
    bank = 'Permata';
    simulatorUrl = 'https://simulator.sandbox.midtrans.com/permata/va/index';
  } else if (metodeNama.includes('MANDIRI')) {
    bank = 'Mandiri';
    simulatorUrl = 'https://simulator.sandbox.midtrans.com/mandiri/bill/index';
  } else if (adalahQris) {
    bank = 'QRIS';
    simulatorUrl = 'https://simulator.sandbox.midtrans.com/qris/index';
  }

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
            <span className="aktif">Status Pembayaran</span>
          </div>
          <h1 className="judul-halaman-sub">
            {sudahLunas ? 'Pembayaran Berhasil Terverifikasi' : 'Status Konfirmasi Pembayaran PPDB'}
          </h1>
          <p className="subjudul-halaman-sub">
            Pengecekan status konfirmasi pembayaran biaya pendaftaran calon peserta didik secara real-time melalui sistem resmi SD Qita.
          </p>
        </div>
      </section>

      {/* Konten Status Pembayaran */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          <div className="wadah-pembayaran-tengah">
            {/* Status Memuat Awal */}
            {sedangMemuat && (
              <div className="kotak-memuat-tengah">
                <RefreshCw size={26} className="animasi-putar" />
                <p style={{ fontWeight: 600 }}>Memeriksa status pembayaran secara real-time...</p>
              </div>
            )}

            {/* Notifikasi Galat */}
            {pesanGalat && (
              <div className="kotak-notif-galat" style={{ marginBottom: '24px' }}>
                <AlertCircle size={18} className="ikon-galat-merah" />
                <span>{pesanGalat}</span>
              </div>
            )}

            {!sedangMemuat && dataTagihan && (
              <>
                {/* ============================================================== */}
                {/* 1. TAMPILAN JIKA PEMBAYARAN BERHASIL (SESUAI DESAIN GAMBAR 2)  */}
                {/* ============================================================== */}
                {sudahLunas ? (
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '24px',
                      padding: '48px 36px',
                      textAlign: 'center',
                      boxShadow: '0 10px 40px rgba(22, 163, 74, 0.08)',
                      border: '1px solid #BBF7D0',
                      marginBottom: '32px',
                    }}
                  >
                    {/* Lingkaran Hijau Centang */}
                    <div
                      style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: '50%',
                        background: '#DCFCE7',
                        color: '#16A34A',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 24px',
                      }}
                    >
                      <Check size={48} strokeWidth={3.5} />
                    </div>

                    <h2
                      style={{
                        fontSize: '2.2rem',
                        fontWeight: 800,
                        color: '#14532D',
                        marginBottom: '8px',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      Pembayaran Berhasil!
                    </h2>
                    <p
                      style={{
                        fontSize: '1rem',
                        color: '#64748B',
                        maxWidth: '560px',
                        margin: '0 auto 36px',
                        lineHeight: 1.6,
                      }}
                    >
                      Terima kasih atas pembayaran Anda. Pendaftaran calon peserta didik sedang diproses.
                    </p>

                    {/* Card Detail Pesanan (Sesuai Gambar 2 CikalTas) */}
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '18px',
                        padding: '24px 28px',
                        maxWidth: '520px',
                        margin: '0 auto 32px',
                        textAlign: 'left',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1.15rem',
                          fontWeight: 800,
                          color: '#1E293B',
                          marginBottom: '18px',
                        }}
                      >
                        Detail Pesanan
                      </h3>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Order ID:</span>
                        <strong style={{ color: '#1E293B' }}>{nomorTransaksiAktif}</strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Total Pembayaran:</span>
                        <strong style={{ color: '#1E293B' }}>{formatRupiah(dataTagihan.nominal)}</strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Metode Pembayaran:</span>
                        <span style={{ color: '#1E293B', fontWeight: 600 }}>{dataTagihan.metode_pembayaran || 'bank_transfer'}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Status:</span>
                        <strong style={{ color: '#16A34A', fontSize: '1rem', fontWeight: 800 }}>Dibayar</strong>
                      </div>
                    </div>

                    {/* Informasi Observasi & Silaturahmi */}
                    <div
                      style={{
                        background: '#F0FDF4',
                        border: '1px solid #BBF7D0',
                        borderRadius: '16px',
                        padding: '20px 24px',
                        maxWidth: '520px',
                        margin: '0 auto 32px',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.98rem', fontWeight: 700, color: 'var(--warna-forest-green)', marginBottom: '6px' }}>
                        <Calendar size={18} color="var(--warna-fresh-green)" />
                        <span>Informasi Observasi Ramah Anak</span>
                      </div>
                      <p style={{ fontSize: '0.86rem', color: '#475569', margin: '0 0 8px', lineHeight: 1.5 }}>
                        Calon siswa atas nama <strong>{dataTagihan.nama_lengkap_anak}</strong> telah terdaftar. Jadwal observasi ramah anak dan silaturahmi dapat dilihat pada tanda bukti.
                      </p>
                    </div>

                    {/* Tombol Aksi Lunas */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                      <Link
                        to={`/ppdb/bukti/${dataTagihan.nomor_registrasi}`}
                        className="tombol-forest-green"
                        id="tombol-buka-bukti-pembayaran"
                        style={{ padding: '13px 26px', fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                      >
                        <Printer size={18} />
                        <span>Cetak Tanda Bukti Pendaftaran (PDF)</span>
                      </Link>

                      <Link
                        to="/ppdb/cek-status"
                        className="tombol-outline-hijau"
                        style={{ padding: '13px 22px', fontSize: '0.96rem' }}
                      >
                        <span>Cek Status Pendaftaran</span>
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* ============================================================== */
                  /* 2. TAMPILAN JIKA MENUNGGU PEMBAYARAN (SESUAI DESAIN GAMBAR 3)   */
                  /* ============================================================== */
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '24px',
                      padding: '48px 36px',
                      textAlign: 'center',
                      boxShadow: '0 10px 40px rgba(180, 83, 9, 0.06)',
                      border: '1px solid #FDE68A',
                      marginBottom: '32px',
                    }}
                  >
                    {/* Lingkaran Kuning Jam */}
                    <div
                      style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: '50%',
                        background: '#FEF3C7',
                        color: '#D97706',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 24px',
                      }}
                    >
                      <Clock size={48} strokeWidth={2.5} />
                    </div>

                    <h2
                      style={{
                        fontSize: '2.2rem',
                        fontWeight: 800,
                        color: '#1E293B',
                        marginBottom: '8px',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      Menunggu Pembayaran
                    </h2>
                    <p
                      style={{
                        fontSize: '1rem',
                        color: '#64748B',
                        maxWidth: '560px',
                        margin: '0 auto 36px',
                        lineHeight: 1.6,
                      }}
                    >
                      Pesanan Anda telah dibuat. Silakan selesaikan pembayaran untuk melanjutkan.
                    </p>

                    {/* Card Detail Pesanan (Sesuai Gambar 3 CikalTas) */}
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '18px',
                        padding: '24px 28px',
                        maxWidth: '520px',
                        margin: '0 auto 20px',
                        textAlign: 'left',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1.15rem',
                          fontWeight: 800,
                          color: '#1E293B',
                          marginBottom: '18px',
                        }}
                      >
                        Detail Pesanan
                      </h3>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Order ID:</span>
                        <strong style={{ color: '#1E293B' }}>{nomorTransaksiAktif}</strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Total Pembayaran:</span>
                        <strong style={{ color: '#1E293B' }}>{formatRupiah(dataTagihan.nominal)}</strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '0.94rem' }}>
                        <span style={{ color: '#64748B' }}>Status:</span>
                        <strong style={{ color: '#D97706', fontSize: '1rem', fontWeight: 800 }}>Menunggu Pembayaran</strong>
                      </div>
                    </div>

                    {/* Box Petunjuk Otomatis (Sesuai Box Kuning Gambar 3 CikalTas) */}
                    <div
                      style={{
                        background: '#FEF9C3',
                        border: '1px solid #FDE047',
                        borderRadius: '14px',
                        padding: '16px 20px',
                        maxWidth: '520px',
                        margin: '0 auto 24px',
                        textAlign: 'left',
                      }}
                    >
                      <p style={{ margin: 0, fontSize: '0.88rem', color: '#854D0E', lineHeight: 1.5 }}>
                        <strong>Petunjuk:</strong> Selesaikan pembayaran sesuai instruksi di bawah. Status pesanan akan <strong>ter-update otomatis</strong> setelah pembayaran berhasil.
                      </p>
                    </div>

                    {/* KOTAK INSTRUKSI METODE PEMBAYARAN (VA / QRIS) */}
                    {vaNumber || qrUrl || adalahQris ? (
                      <div
                        style={{
                          background: '#F8FAFC',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '18px',
                          padding: '24px 28px',
                          maxWidth: '520px',
                          margin: '0 auto 28px',
                          textAlign: 'center',
                          boxShadow: '0 4px 14px rgba(0,0,0,0.02)',
                        }}
                      >
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: '#EFF6FF',
                            color: '#1E40AF',
                            padding: '6px 16px',
                            borderRadius: '20px',
                            fontSize: '0.86rem',
                            fontWeight: 700,
                            marginBottom: '18px',
                          }}
                        >
                          <Building size={16} />
                          <span>{adalahQris ? 'QRIS (Semua E-Wallet & M-Banking)' : `${bank} Virtual Account`}</span>
                        </div>

                        {/* TAMPILAN QRIS */}
                        {adalahQris ? (
                          <div style={{ margin: '0 auto 16px', textAlign: 'center' }}>
                            <p style={{ fontSize: '0.86rem', color: '#64748B', marginBottom: '14px', lineHeight: 1.5 }}>
                              Scan kode QR di bawah ini menggunakan GoPay, ShopeePay, Dana, OVO, atau aplikasi mobile banking Anda:
                            </p>
                            {qrUrl ? (
                              <img
                                src={qrUrl}
                                alt="Kode QRIS Midtrans PPDB SD Qita"
                                style={{
                                  width: '230px',
                                  height: '230px',
                                  margin: '0 auto',
                                  borderRadius: '12px',
                                  border: '2px solid #E2E8F0',
                                  padding: '10px',
                                  background: '#FFFFFF',
                                  display: 'block',
                                }}
                              />
                            ) : (
                              <div style={{ padding: '24px', background: '#FFFFFF', borderRadius: '12px', border: '1px dashed #CBD5E1', maxWidth: '280px', margin: '0 auto' }}>
                                <QrCode size={48} style={{ color: '#16A34A', margin: '0 auto 8px', display: 'block' }} />
                                <span style={{ fontSize: '0.84rem', color: '#64748B' }}>Menyiapkan barcode QRIS...</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          /* TAMPILAN VIRTUAL ACCOUNT */
                          vaNumber && (
                            <div>
                              <span style={{ fontSize: '0.86rem', color: '#64748B', display: 'block', marginBottom: '8px' }}>
                                Nomor Virtual Account Pembayaran:
                              </span>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '12px',
                                  background: '#FFFFFF',
                                  border: '2px dashed #93C5FD',
                                  borderRadius: '12px',
                                  padding: '12px 18px',
                                  margin: '0 auto 18px',
                                  maxWidth: '420px',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <span style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '1px', color: '#1E3A8A' }}>
                                  {vaNumber}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => salinKeClipboard(vaNumber)}
                                  style={{
                                    border: 'none',
                                    background: tersalin ? '#16A34A' : '#2563EB',
                                    color: '#FFFFFF',
                                    borderRadius: '8px',
                                    padding: '7px 14px',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    transition: 'background 0.2s',
                                  }}
                                >
                                  {tersalin ? <Check size={14} /> : <Copy size={14} />}
                                  <span>{tersalin ? 'Tersalin!' : 'Salin VA'}</span>
                                </button>
                              </div>

                              {/* Panduan Pembayaran M-Banking */}
                              <div
                                style={{
                                  background: '#FFFFFF',
                                  border: '1px solid #E2E8F0',
                                  borderRadius: '12px',
                                  padding: '14px 18px',
                                  fontSize: '0.82rem',
                                  color: '#475569',
                                  textAlign: 'left',
                                  margin: '0 auto 18px',
                                  maxWidth: '440px',
                                  lineHeight: 1.6,
                                }}
                              >
                                <strong>Panduan Transfer m-Banking ({bank}):</strong>
                                <ol style={{ margin: '4px 0 0', paddingLeft: '18px' }}>
                                  <li>Buka aplikasi m-Banking <strong>{bank}</strong></li>
                                  <li>Pilih menu <strong>Transfer</strong> &gt; <strong>Virtual Account</strong></li>
                                  <li>Masukkan nomor VA di atas &amp; nominal <strong>Rp 250.000</strong></li>
                                  <li>Konfirmasi detail pembayaran dan selesaikan transaksi</li>
                                </ol>
                              </div>
                            </div>
                          )
                        )}

                        {/* Akses Cepat Simulator Sandbox Midtrans */}
                        <div style={{ marginTop: '16px', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
                          <a
                            href={simulatorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '8px',
                              background: '#334155',
                              color: '#FFFFFF',
                              padding: '9px 20px',
                              borderRadius: '10px',
                              fontSize: '0.86rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                              transition: 'background 0.2s',
                            }}
                          >
                            <span>Buka Simulator Pembayaran ({bank})</span>
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>
                    ) : (
                      /* Jika belum ada metode yang dipilih */
                      <div
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '16px',
                          padding: '24px',
                          maxWidth: '520px',
                          margin: '0 auto 24px',
                        }}
                      >
                        <p style={{ color: '#64748B', fontSize: '0.92rem', marginBottom: '14px' }}>
                          Metode pembayaran belum dipilih. Silakan pilih metode pembayaran Anda:
                        </p>
                        <Link
                          to={`/ppdb/pembayaran/${dataTagihan.nomor_registrasi}`}
                          className="tombol-forest-green"
                          style={{ padding: '11px 22px', fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                        >
                          <CreditCard size={16} />
                          <span>Pilih Metode Pembayaran</span>
                        </Link>
                      </div>
                    )}

                    {/* Tombol Segarkan / Cek Status Manual */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => periksaStatusTerkini(false)}
                        disabled={sedangMenyegarkan}
                        className="tombol-outline-hijau"
                        style={{ padding: '11px 22px', fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                      >
                        <RefreshCw size={15} className={sedangMenyegarkan ? 'animasi-putar' : ''} />
                        <span>{sedangMenyegarkan ? 'Memeriksa status...' : 'Cek Status Sekarang'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
