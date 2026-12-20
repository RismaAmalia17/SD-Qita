// ==============================================================================
// Portal Pengguna SD Qita (Orang Tua / Wali Siswa)
// Konsep: Minimalist Modern (Clean, Professional, Linear/Stripe Dashboard style)
// Palet: Primary Green #16834A, Background #F7F9F8, Surface #FFFFFF, Text #202B25
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  LayoutDashboard,
  Receipt,
  History,
  BarChart3,
  Wallet,
  UserCheck,
  LogOut,
  Menu,
  X,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Plus,
  Search,
  RefreshCw,
  Printer,
  Calendar,
  FileText,
  User,
  Clock,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Copy,
  Check,
  Building,
  QrCode,
  Sparkles,
  ShieldCheck,
  Layers,
  Download,
  TrendingUp,
  PiggyBank,
  Phone,
  MapPin,
  Users,
} from 'lucide-react';

import '../portal-pengguna.css';

import {
  ambilRingkasanDasborSiswaApi,
  ambilDaftarTagihanSiswaApi,
  buatTransaksiPembayaranTagihanApi,
  bayarTagihanDenganTabunganApi,
  simulasiBayarTagihanApi,
  cekStatusPembayaranTagihanApi,
  ambilRiwayatTransaksiSiswaApi,
  ambilLaporanPembayaranSiswaApi,
  ambilDataTabunganSiswaApi,
  tambahSaldoTabunganSiswaApi,
  buatTopupTabunganMidtransApi,
  cekStatusTopupTabunganMidtransApi,
  ambilProfilSiswaApi,
  perbaruiProfilOrangTuaApi,
} from '../services/layananDasborSiswa';

export default function HalamanDashboardSiswa({ pengguna, onLogout }) {
  const navigasi = useNavigate();
  const { halaman } = useParams();
  const lokasi = useLocation();

  // Membaca sesi aktif (props atau localStorage, dengan fallback profil default siswa)
  const sesiPengguna = useMemo(() => {
    if (pengguna && (pengguna.peran === 'siswa' || pengguna.nomor_registrasi)) return pengguna;
    try {
      const tersimpan = localStorage.getItem('sd_qita_pengguna');
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (parsed && (parsed.peran === 'siswa' || parsed.peran === 'siswa_wali' || parsed.nomor_registrasi)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Gagal membaca sesi lokal siswa:', e);
    }
    // Fallback otomatis ke akun siswa aktif jika pengguna mengakses rute langsung
    return {
      id: 2,
      nomor_registrasi: 'REG-2026-1953',
      nama_lengkap: 'Risma Amalia Putri',
      nama_orang_tua: 'Arif Udin',
      peran: 'siswa',
      pilihan_program: 'Reguler Bilingual Berkarakter',
    };
  }, [pengguna]);

  // Validasi Otorisasi
  useEffect(() => {
    if (!sesiPengguna) {
      navigasi('/login', { replace: true });
    }
  }, [sesiPengguna, navigasi]);

  // Sinkronisasi Tab Menu Aktif dengan URL Route (/siswa/:halaman)
  const tabValid = ['dashboard', 'tagihan', 'riwayat', 'laporan', 'tabungan', 'profil'];
  const tabAwal = halaman && tabValid.includes(halaman) ? halaman : 'dashboard';
  const [tabAktif, setTabAktif] = useState(tabAwal);

  useEffect(() => {
    if (halaman && tabValid.includes(halaman)) {
      setTabAktif(halaman);
    } else if (!halaman && lokasi.pathname === '/siswa') {
      setTabAktif('dashboard');
    }
  }, [halaman, lokasi.pathname]);

  const pindahTab = (namaTab) => {
    setTabAktif(namaTab);
    setSidebarTerbuka(false);
    navigasi(`/siswa/${namaTab}`);
  };

  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanNotifikasi, setPesanNotifikasi] = useState({ tipe: '', pesan: '' });

  // Data Siswa Aktif
  const [nomorRegistrasiAktif, setNomorRegistrasiAktif] = useState(
    sesiPengguna?.nomor_registrasi || 'REG-2026-1953'
  );
  const [dataProfil, setDataProfil] = useState(null);
  const [daftarAnak, setDaftarAnak] = useState([]);

  // Data Per Tab
  const [dataRingkasan, setDataRingkasan] = useState(null);
  const [daftarTagihan, setDaftarTagihan] = useState([]);
  const [daftarTransaksi, setDaftarTransaksi] = useState([]);
  const [dataLaporan, setDataLaporan] = useState(null);
  const [dataTabungan, setDataTabungan] = useState({ saldo: 0, riwayat: [] });

  // Sub-filter khusus slice Tagihan
  const [subFilterTagihan, setSubFilterTagihan] = useState('semua'); // 'semua', 'belum_lunas', 'cicilan', 'lunas'
  const [filterTagihan, setFilterTagihan] = useState({
    tahun_ajaran: 'semua',
    bulan: 'semua',
    kategori: 'semua',
    status: 'semua',
  });
  const [tahunAjaranTersedia, setTahunAjaranTersedia] = useState([]);
  const [kategoriTagihanTersedia, setKategoriTagihanTersedia] = useState([]);
  const [modalRincianBuka, setModalRincianBuka] = useState(false);
  const [tagihanRincian, setTagihanRincian] = useState(null);

  // Filter Riwayat Transaksi
  const [filterTransaksi, setFilterTransaksi] = useState({
    cari: '',
    status: 'semua',
    kategori: 'semua',
    bulan: 'semua',
    tahun: '2026',
  });

  // Sub-filter khusus slice Tabungan
  const [filterTipeMutasi, setFilterTipeMutasi] = useState('semua'); // 'semua', 'Setoran', 'Penarikan'

  // Modal State
  const [modalBayarBuka, setModalBayarBuka] = useState(false);
  const [tagihanDipilih, setTagihanDipilih] = useState(null);
  const [metodePembayaranPilihan, setMetodePembayaranPilihan] = useState('va'); // 'va', 'mandiri', 'permata', 'qris', 'tabungan'
  const [bankVaPilihan, setBankVaPilihan] = useState('bca'); // 'bca', 'bni', 'bri', 'cimb'
  const [sedangMemprosesBayar, setSedangMemprosesBayar] = useState(false);
  const [dataInstruksiMidtrans, setDataInstruksiMidtrans] = useState(null);
  const [tabPanduanMidtrans, setTabPanduanMidtrans] = useState('mbanking');
  const [teksDisalin, setTeksDisalin] = useState('');
  const [sedangSimulasiBayar, setSedangSimulasiBayar] = useState(false);

  const [modalTopupBuka, setModalTopupBuka] = useState(false);
  const [nominalTopup, setNominalTopup] = useState(100000);
  const [sedangMemprosesTopup, setSedangMemprosesTopup] = useState(false);
  const [dataInstruksiTopupMidtrans, setDataInstruksiTopupMidtrans] = useState(null);
  const [metodeTopupPilihan, setMetodeTopupPilihan] = useState('va'); // 'va' | 'qris'
  const [bankVaTopupPilihan, setBankVaTopupPilihan] = useState('bca'); // 'bca' | 'bri' | 'bni' | 'mandiri' | 'permata' | 'cimb'
  const [tabPanduanTopup, setTabPanduanTopup] = useState('mbanking');

  const [modalKuitansiBuka, setModalKuitansiBuka] = useState(false);
  const [transaksiKuitansi, setTransaksiKuitansi] = useState(null);

  // Form Profil Orang Tua
  const [formProfil, setFormProfil] = useState({
    nama_orang_tua_wali: '',
    nama_ayah: '',
    pekerjaan_ayah: '',
    nama_ibu: '',
    pekerjaan_ibu: '',
    nomor_whatsapp: '',
    alamat_domisili: '',
  });
  const [sedangSimpanProfil, setSedangSimpanProfil] = useState(false);

  // Helper Format Rupiah
  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(Number(angka || 0));
  };

  // Helper Ringkas Nama Tagihan (pertahankan nama komponen resmi dari Master Tarif)
  const ringkasNamaTagihan = (judul, kategori, komponenBiaya = null) => {
    if (!judul) return kategori || 'Tagihan';
    if (komponenBiaya) return judul;
    const lower = judul.toLowerCase();
    if (lower.includes('spp pilihan') || lower.includes('sarpras') || lower.includes('operasional') || lower.includes('aktivitas') || lower.includes('seragam')) {
      return judul;
    }
    if (lower.includes('infaq') || lower.includes('gedung')) {
      return 'Uang Gedung';
    }
    if (lower.includes('registrasi ulang') || lower.includes('ppdb')) {
      return 'Registrasi PPDB';
    }
    if (lower.includes('robotika') || lower.includes('ekstrakurikuler')) {
      return 'Ekskul Robotika';
    }
    if (lower.includes('spp')) {
      const match = judul.match(/(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember|\b\d{4}\b)/gi);
      if (match && match.length > 0) {
        return `SPP ${match.join(' ')}`;
      }
      return 'SPP Bulanan';
    }
    return judul;
  };

  // Helper Ringkas Metode Pembayaran
  const ringkasMetode = (metode) => {
    if (!metode) return 'Transfer';
    const lower = metode.toLowerCase();
    if (lower.includes('tabungan')) return 'Tabungan Siswa';
    if (lower.includes('bca')) return 'BCA VA';
    if (lower.includes('mandiri')) return 'Mandiri VA';
    if (lower.includes('bri')) return 'BRI VA';
    if (lower.includes('bni')) return 'BNI VA';
    if (lower.includes('qris')) return 'QRIS';
    if (lower.includes('midtrans')) return 'Midtrans VA';
    return metode;
  };

  // Helper Tanggal Indonesia
  const tanggalHariIni = useMemo(() => {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, []);

  // Memuat Seluruh Data Awal
  const muatSemuaData = async () => {
    const tokenAda = localStorage.getItem('sd_qita_token');
    if (!tokenAda) {
      setSedangMemuat(false);
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Sesi login Portal Orang Tua belum aktif. Silakan masuk melalui halaman Login menggunakan akun orang tua/siswa.',
      });
      return;
    }

    setSedangMemuat(true);
    try {
      const [resProfil, resRingkasan, resTagihan, resTransaksi, resLaporan, resTabungan] =
        await Promise.all([
          ambilProfilSiswaApi(nomorRegistrasiAktif),
          ambilRingkasanDasborSiswaApi(nomorRegistrasiAktif),
          ambilDaftarTagihanSiswaApi(nomorRegistrasiAktif, filterTagihan),
          ambilRiwayatTransaksiSiswaApi(nomorRegistrasiAktif, filterTransaksi),
          ambilLaporanPembayaranSiswaApi(nomorRegistrasiAktif, 2026),
          ambilDataTabunganSiswaApi(nomorRegistrasiAktif),
        ]);

      if (resProfil.sukses && resProfil.data) {
        setDataProfil(resProfil.data.siswa);
        setDaftarAnak(resProfil.data.daftar_anak || []);
        setFormProfil({
          nama_orang_tua_wali: resProfil.data.siswa.nama_orang_tua_wali || '',
          nama_ayah: resProfil.data.siswa.nama_ayah || '',
          pekerjaan_ayah: resProfil.data.siswa.pekerjaan_ayah || '',
          nama_ibu: resProfil.data.siswa.nama_ibu || '',
          pekerjaan_ibu: resProfil.data.siswa.pekerjaan_ibu || '',
          nomor_whatsapp: resProfil.data.siswa.nomor_whatsapp || '',
          alamat_domisili: resProfil.data.siswa.alamat_domisili || '',
        });
      }

      if (resRingkasan.sukses) {
        const payloadRingkasan = resRingkasan.data || resRingkasan;
        setDataRingkasan(payloadRingkasan);
        if (payloadRingkasan?.tahun_ajaran_tersedia) {
          setTahunAjaranTersedia(payloadRingkasan.tahun_ajaran_tersedia);
        }
      }
      if (resTagihan.sukses) {
        setDaftarTagihan(resTagihan.data || []);
        if (resTagihan.tahun_ajaran_tersedia) {
          setTahunAjaranTersedia(resTagihan.tahun_ajaran_tersedia);
        }
        if (resTagihan.kategori_tersedia) {
          setKategoriTagihanTersedia(resTagihan.kategori_tersedia);
        }
      } else if (resTagihan.pesan) {
        setPesanNotifikasi({
          tipe: 'error',
          pesan: resTagihan.pesan,
        });
      }
      if (resTransaksi.sukses) setDaftarTransaksi(resTransaksi.data || []);
      if (resLaporan.sukses) setDataLaporan(resLaporan.data);
      if (resTabungan.sukses) setDataTabungan(resTabungan.data);
    } catch (galat) {
      console.error('Kendala saat memuat data portal siswa:', galat);
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    muatSemuaData();
  }, [nomorRegistrasiAktif]);

  // Sinkronkan nomorRegistrasiAktif jika sesi pengguna berubah (mis. baru login)
  useEffect(() => {
    if (sesiPengguna?.nomor_registrasi && sesiPengguna.nomor_registrasi !== nomorRegistrasiAktif) {
      setNomorRegistrasiAktif(sesiPengguna.nomor_registrasi);
    }
  }, [sesiPengguna?.nomor_registrasi]);

  // Auto-sync: muat ulang otomatis saat tab difokuskan kembali atau ada update tagihan dari admin
  useEffect(() => {
    const segarkanOtomatis = async () => {
      try {
        const [resRingkasan, resTagihan] = await Promise.all([
          ambilRingkasanDasborSiswaApi(nomorRegistrasiAktif, filterTagihan.tahun_ajaran),
          ambilDaftarTagihanSiswaApi(nomorRegistrasiAktif, filterTagihan),
        ]);
        if (resRingkasan.sukses) {
          const payloadRingkasan = resRingkasan.data || resRingkasan;
          setDataRingkasan(payloadRingkasan);
          if (payloadRingkasan?.tahun_ajaran_tersedia) {
            setTahunAjaranTersedia(payloadRingkasan.tahun_ajaran_tersedia);
          }
        }
        if (resTagihan.sukses) {
          setDaftarTagihan(resTagihan.data || []);
          if (resTagihan.tahun_ajaran_tersedia) setTahunAjaranTersedia(resTagihan.tahun_ajaran_tersedia);
          if (resTagihan.kategori_tersedia) setKategoriTagihanTersedia(resTagihan.kategori_tersedia);
        }
      } catch (e) {
        // Abaikan error polling latar belakang
      }
    };

    const tanganiFokus = () => {
      if (document.visibilityState === 'visible') {
        segarkanOtomatis();
      }
    };

    window.addEventListener('focus', segarkanOtomatis);
    document.addEventListener('visibilitychange', tanganiFokus);
    const intervalSync = setInterval(segarkanOtomatis, 15000);

    return () => {
      window.removeEventListener('focus', segarkanOtomatis);
      document.removeEventListener('visibilitychange', tanganiFokus);
      clearInterval(intervalSync);
    };
  }, [nomorRegistrasiAktif, filterTagihan]);

  // Muat ulang tagihan saat filter berubah
  useEffect(() => {
    const muatTagihanFilter = async () => {
      const res = await ambilDaftarTagihanSiswaApi(nomorRegistrasiAktif, filterTagihan);
      if (res.sukses) {
        setDaftarTagihan(res.data || []);
        if (res.tahun_ajaran_tersedia) setTahunAjaranTersedia(res.tahun_ajaran_tersedia);
        if (res.kategori_tersedia) setKategoriTagihanTersedia(res.kategori_tersedia);
      }
    };
    muatTagihanFilter();
  }, [filterTagihan, nomorRegistrasiAktif]);

  // Muat ulang transaksi saat filter berubah
  useEffect(() => {
    const muatTransaksiFilter = async () => {
      const res = await ambilRiwayatTransaksiSiswaApi(nomorRegistrasiAktif, filterTransaksi);
      if (res.sukses) setDaftarTransaksi(res.data || []);
    };
    muatTransaksiFilter();
  }, [filterTransaksi, nomorRegistrasiAktif]);

  // SINKRONISASI REAL-TIME: Auto-Deteksi Pelunasan Pembayaran Midtrans Otomatis
  useEffect(() => {
    if (!dataInstruksiMidtrans?.nomor_transaksi) return;
    if (dataInstruksiMidtrans.status_transaksi === 'Berhasil') return;

    let socket;
    try {
      socket = io({
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
      });

      socket.on('pembayaran-tagihan-sukses', (data) => {
        if (
          data.nomor_transaksi === dataInstruksiMidtrans.nomor_transaksi ||
          data.nomor_tagihan === dataInstruksiMidtrans.nomor_tagihan
        ) {
          setDataInstruksiMidtrans((prev) => ({ ...prev, status_transaksi: 'Berhasil' }));
          setPesanNotifikasi({
            tipe: 'sukses',
            pesan: 'Pembayaran tagihan Anda berhasil diverifikasi otomatis!',
          });
          muatSemuaData();
        }
      });
    } catch (errSocket) {
      console.warn('Socket real-time listener fallback:', errSocket);
    }

    // Auto-polling cerdas ke server setiap 2.5 detik untuk mengecek status pembayaran otomatis
    const intervalPolling = setInterval(async () => {
      try {
        const respon = await cekStatusPembayaranTagihanApi(dataInstruksiMidtrans.nomor_transaksi);
        if (respon.sukses && respon.data?.lunas) {
          setDataInstruksiMidtrans((prev) => ({ ...prev, status_transaksi: 'Berhasil' }));
          setPesanNotifikasi({
            tipe: 'sukses',
            pesan: 'Pembayaran tagihan berhasil terverifikasi otomatis. Status tagihan kini LUNAS!',
          });
          muatSemuaData();
        }
      } catch (e) {
        // Abaikan galat jaringan sementara saat polling
      }
    }, 2500);

    return () => {
      if (socket) socket.disconnect();
      clearInterval(intervalPolling);
    };
  }, [dataInstruksiMidtrans?.nomor_transaksi, dataInstruksiMidtrans?.status_transaksi]);

  // Real-time listener & Auto-polling verifikasi Top-Up Tabungan via Midtrans
  useEffect(() => {
    if (!dataInstruksiTopupMidtrans || dataInstruksiTopupMidtrans.status_transaksi === 'Berhasil') {
      return;
    }

    let socket;
    try {
      socket = io({
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
      });

      socket.on('topup-tabungan-sukses', (data) => {
        if (
          data.nomor_transaksi === dataInstruksiTopupMidtrans.nomor_transaksi ||
          data.nomor_registrasi === nomorRegistrasiAktif
        ) {
          setDataInstruksiTopupMidtrans((prev) => ({ ...prev, status_transaksi: 'Berhasil' }));
          setPesanNotifikasi({
            tipe: 'sukses',
            pesan: 'Top-up saldo tabungan berhasil diverifikasi otomatis!',
          });
          muatSemuaData();
        }
      });
    } catch (errSocket) {
      console.warn('Socket topup listener fallback:', errSocket);
    }

    // Auto-polling cerdas ke server setiap 2.5 detik untuk mengecek status topup otomatis
    const intervalPolling = setInterval(async () => {
      try {
        const respon = await cekStatusTopupTabunganMidtransApi(dataInstruksiTopupMidtrans.nomor_transaksi);
        if (respon.sukses && respon.data?.lunas) {
          setDataInstruksiTopupMidtrans((prev) => ({ ...prev, status_transaksi: 'Berhasil' }));
          setPesanNotifikasi({
            tipe: 'sukses',
            pesan: 'Top-up saldo tabungan berhasil diverifikasi otomatis. Saldo telah bertambah!',
          });
          muatSemuaData();
        }
      } catch (e) {
        // Abaikan galat jaringan sementara saat polling
      }
    }, 2500);

    return () => {
      if (socket) socket.disconnect();
      clearInterval(intervalPolling);
    };
  }, [dataInstruksiTopupMidtrans?.nomor_transaksi, dataInstruksiTopupMidtrans?.status_transaksi, nomorRegistrasiAktif]);

  // Handler Buka Modal Topup Tabungan (Midtrans Core API)
  const bukaModalTopup = () => {
    setDataInstruksiTopupMidtrans(null);
    setNominalTopup(100000);
    setMetodeTopupPilihan('va');
    setBankVaTopupPilihan('bca');
    setModalTopupBuka(true);
  };

  // Handler Logout
  const tanganiLogout = () => {
    if (onLogout) onLogout();
    navigasi('/login');
  };

  // Handler Ganti Anak
  const gantiSiswaAktif = (noReg) => {
    setNomorRegistrasiAktif(noReg);
    setPesanNotifikasi({
      tipe: 'sukses',
      pesan: `Profil aktif siswa diperbarui.`,
    });
    setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 2500);
  };

  // Handler Buka Modal Rincian Tagihan
  const bukaModalRincian = (tagihan) => {
    setTagihanRincian(tagihan);
    setModalRincianBuka(true);
  };

  // Handler Buka Modal Bayar (Sesuai Alur PPDB Midtrans yang Disesuaikan)
  const bukaModalBayar = (tagihan) => {
    setTagihanDipilih(tagihan);
    setMetodePembayaranPilihan('va');
    setBankVaPilihan('bca');
    setDataInstruksiMidtrans(null);
    setTeksDisalin('');
    setModalBayarBuka(true);
  };

  // Handler Salin ke Clipboard
  const salinKePapanKlip = (teks, label) => {
    if (!teks) return;
    navigator.clipboard.writeText(String(teks));
    setTeksDisalin(label);
    setTimeout(() => setTeksDisalin(''), 2500);
  };

  // Handler Proses Pembayaran Tagihan
  const prosesPembayaran = async () => {
    if (!tagihanDipilih) return;
    setSedangMemprosesBayar(true);

    try {
      if (metodePembayaranPilihan === 'tabungan') {
        const respon = await bayarTagihanDenganTabunganApi(
          tagihanDipilih.nomor_tagihan,
          nomorRegistrasiAktif
        );
        if (respon.sukses) {
          setPesanNotifikasi({
            tipe: 'sukses',
            pesan: respon.pesan || 'Tagihan berhasil dibayar dengan tabungan.',
          });
          setModalBayarBuka(false);
          await muatSemuaData();
        } else {
          setPesanNotifikasi({
            tipe: 'error',
            pesan: respon.pesan || 'Gagal memproses pembayaran.',
          });
        }
      } else {
        // Tentukan channel Midtrans yang dipilih (mirip alur pendaftaran PPDB)
        let channelDipilih = 'bca';
        if (metodePembayaranPilihan === 'va') {
          channelDipilih = bankVaPilihan || 'bca';
        } else if (metodePembayaranPilihan === 'qris') {
          channelDipilih = 'qris';
        } else {
          channelDipilih = metodePembayaranPilihan || 'bca';
        }

        const respon = await buatTransaksiPembayaranTagihanApi(
          tagihanDipilih.nomor_tagihan,
          nomorRegistrasiAktif,
          'Midtrans',
          channelDipilih
        );

        if (respon.sukses && respon.data) {
          setDataInstruksiMidtrans(respon.data);
          setPesanNotifikasi({
            tipe: 'sukses',
            pesan: 'Instruksi pembayaran Midtrans berhasil dibuat.',
          });
          await muatSemuaData();
        } else {
          setPesanNotifikasi({
            tipe: 'error',
            pesan: respon.pesan || 'Gagal membuat transaksi pembayaran Midtrans.',
          });
        }
      }
    } catch (err) {
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Terjadi kendala saat menghubungi gateway pembayaran Midtrans.',
      });
    } finally {
      setSedangMemprosesBayar(false);
      setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 4000);
    }
  };

  // Handler Simulasi Pelunasan Midtrans (Sandbox Test Instan)
  const prosesSimulasiPelunasan = async () => {
    if (!dataInstruksiMidtrans?.nomor_transaksi) return;
    setSedangSimulasiBayar(true);

    try {
      const respon = await simulasiBayarTagihanApi(dataInstruksiMidtrans.nomor_transaksi);
      if (respon.sukses) {
        setPesanNotifikasi({
          tipe: 'sukses',
          pesan: 'Pembayaran tagihan berhasil diverifikasi dan status telah LUNAS!',
        });
        setDataInstruksiMidtrans((prev) => ({
          ...prev,
          status_transaksi: 'Berhasil',
        }));
        await muatSemuaData();
      } else {
        setPesanNotifikasi({
          tipe: 'error',
          pesan: respon.pesan || 'Gagal memverifikasi simulasi pembayaran.',
        });
      }
    } catch (err) {
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Gagal memproses simulasi pembayaran.',
      });
    } finally {
      setSedangSimulasiBayar(false);
      setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 4000);
    }
  };

  // Handler Cek Status Pembayaran
  const prosesCekStatusMidtrans = async () => {
    if (!dataInstruksiMidtrans?.nomor_transaksi) return;
    try {
      const respon = await cekStatusPembayaranTagihanApi(dataInstruksiMidtrans.nomor_transaksi);
      if (respon.sukses && respon.data?.lunas) {
        setDataInstruksiMidtrans((prev) => ({
          ...prev,
          status_transaksi: 'Berhasil',
        }));
        setPesanNotifikasi({
          tipe: 'sukses',
          pesan: 'Status pembayaran telah terkonfirmasi LUNAS!',
        });
        await muatSemuaData();
      } else {
        setPesanNotifikasi({
          tipe: 'sukses',
          pesan: 'Status saat ini: Menunggu Pembayaran dari bank.',
        });
      }
    } catch (err) {
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Kendala saat mengecek status pembayaran.',
      });
    } finally {
      setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 3500);
    }
  };

  // Handler Tambah Saldo Tabungan via Midtrans (Core API VA / QRIS)
  const prosesTopupTabungan = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (nominalTopup < 10000) {
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Minimal setoran top-up tabungan adalah Rp 10.000.',
      });
      setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 3500);
      return;
    }
    setSedangMemprosesTopup(true);

    try {
      let channelDipilih = 'bca';
      if (metodeTopupPilihan === 'va') {
        channelDipilih = bankVaTopupPilihan || 'bca';
      } else if (metodeTopupPilihan === 'qris') {
        channelDipilih = 'qris';
      }

      const respon = await buatTopupTabunganMidtransApi(
        nomorRegistrasiAktif,
        nominalTopup,
        channelDipilih
      );

      if (respon.sukses && respon.data) {
        setDataInstruksiTopupMidtrans({
          nomor_transaksi: respon.data.nomor_transaksi,
          nominal: respon.data.nominal,
          channel: respon.data.channel,
          metode_label: respon.data.metode_label,
          va_number: respon.data.va_number,
          qr_url: respon.data.qr_url,
          status_transaksi: respon.data.status_transaksi || 'Menunggu Verifikasi',
        });
      } else {
        setPesanNotifikasi({
          tipe: 'error',
          pesan: respon.pesan || 'Gagal membuat sesi top-up Midtrans.',
        });
        setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 4000);
      }
    } catch (err) {
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Terjadi kendala jaringan saat memproses top-up Midtrans.',
      });
      setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 4000);
    } finally {
      setSedangMemprosesTopup(false);
    }
  };

  // Handler Simpan Profil Orang Tua
  const simpanPerubahanProfil = async (e) => {
    e.preventDefault();
    setSedangSimpanProfil(true);

    try {
      const respon = await perbaruiProfilOrangTuaApi(nomorRegistrasiAktif, formProfil);
      if (respon.sukses) {
        setPesanNotifikasi({
          tipe: 'sukses',
          pesan: 'Profil orang tua berhasil diperbarui.',
        });
        await muatSemuaData();
      } else {
        setPesanNotifikasi({
          tipe: 'error',
          pesan: respon.pesan || 'Gagal memperbarui profil.',
        });
      }
    } catch (err) {
      setPesanNotifikasi({
        tipe: 'error',
        pesan: 'Terjadi kendala saat menyimpan profil.',
      });
    } finally {
      setSedangSimpanProfil(false);
      setTimeout(() => setPesanNotifikasi({ tipe: '', pesan: '' }), 4000);
    }
  };

  // Helper Terbilang Angka ke Kata Bahasa Indonesia
  const angkaKeTerbilang = (nilai) => {
    const angka = Math.abs(Math.round(Number(nilai) || 0));
    const huruf = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    if (angka === 0) return 'Nol';
    if (angka < 12) return huruf[angka];
    if (angka < 20) return `${angkaKeTerbilang(angka - 10)} Belas`;
    if (angka < 100) return `${angkaKeTerbilang(Math.floor(angka / 10))} Puluh ${angka % 10 !== 0 ? angkaKeTerbilang(angka % 10) : ''}`.trim();
    if (angka < 200) return `Seratus ${angka % 100 !== 0 ? angkaKeTerbilang(angka - 100) : ''}`.trim();
    if (angka < 1000) return `${angkaKeTerbilang(Math.floor(angka / 100))} Ratus ${angka % 100 !== 0 ? angkaKeTerbilang(angka % 100) : ''}`.trim();
    if (angka < 2000) return `Seribu ${angka % 1000 !== 0 ? angkaKeTerbilang(angka - 1000) : ''}`.trim();
    if (angka < 1000000) return `${angkaKeTerbilang(Math.floor(angka / 1000))} Ribu ${angka % 1000 !== 0 ? angkaKeTerbilang(angka % 1000) : ''}`.trim();
    if (angka < 1000000000) return `${angkaKeTerbilang(Math.floor(angka / 1000000))} Juta ${angka % 1000000 !== 0 ? angkaKeTerbilang(angka % 1000000) : ''}`.trim();
    if (angka < 1000000000000) return `${angkaKeTerbilang(Math.floor(angka / 1000000000))} Miliar ${angka % 1000000000 !== 0 ? angkaKeTerbilang(angka % 1000000000) : ''}`.trim();
    return `${angka}`;
  };

  const bukaKuitansi = (trx) => {
    setTransaksiKuitansi(trx);
    setModalKuitansiBuka(true);
  };

  // Cetak Dokumen Resmi Kuitansi (Bebas dari kendala print blank halaman portal)
  const tanganiCetakKuitansi = () => {
    if (!transaksiKuitansi) return;

    const nominalAngka = Number(transaksiKuitansi.nominal || transaksiKuitansi.jumlah_bayar || 0);
    const teksTerbilang = angkaKeTerbilang(nominalAngka);
    const waktuTeks = transaksiKuitansi.dibayar_pada
      ? new Date(transaksiKuitansi.dibayar_pada).toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }) + ' WIB'
      : `${tanggalHariIni}`;

    const kontenKuitansiHtml = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Kuitansi-${transaksiKuitansi.nomor_transaksi || 'SD-Qita'}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 8mm 12mm 8mm 12mm;
          }
          * {
            box-sizing: border-box;
            font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            margin: 0;
            padding: 10px;
            color: #202B25;
            background: #FFFFFF;
            font-size: 10.5pt;
            line-height: 1.4;
          }
          .kuitansi-wadah {
            width: 100%;
            max-width: 680px;
            margin: 0 auto;
            border: 1.5px solid #CBD5E1;
            border-radius: 8px;
            padding: 22px 26px;
            background: #FFFFFF;
          }
          .kop-surat {
            display: flex;
            align-items: center;
            gap: 16px;
            padding-bottom: 10px;
          }
          .logo-kop {
            width: 64px;
            height: 64px;
            object-fit: contain;
          }
          .kop-teks {
            flex: 1;
            text-align: center;
          }
          .kop-nama-sekolah {
            font-size: 14pt;
            font-weight: 800;
            color: #16834A;
            margin: 0 0 2px 0;
            letter-spacing: 0.5px;
          }
          .kop-tagline {
            font-size: 8pt;
            font-weight: 700;
            color: #334155;
            letter-spacing: 1px;
            margin-bottom: 2px;
          }
          .kop-alamat {
            font-size: 7.8pt;
            color: #64748B;
            line-height: 1.35;
          }
          .garis-ganda {
            border: none;
            border-top: 3px double #16834A;
            margin: 0 0 14px 0;
          }
          .judul-area {
            text-align: center;
            margin-bottom: 12px;
          }
          .judul-kuitansi {
            font-size: 12pt;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #202B25;
            margin: 0 0 4px 0;
          }
          .nomor-transaksi {
            font-size: 9pt;
            color: #64748B;
            font-family: monospace;
          }
          .lencana-lunas {
            display: inline-block;
            background: #F0FDF4;
            border: 1.5px solid #16834A;
            color: #166534;
            padding: 3px 14px;
            border-radius: 9999px;
            font-size: 8pt;
            font-weight: 800;
            letter-spacing: 0.5px;
            margin-bottom: 14px;
          }
          table.rincian-tabel {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
            font-size: 9.5pt;
          }
          table.rincian-tabel td {
            padding: 4px 2px;
            vertical-align: top;
          }
          .kolom-label {
            width: 175px;
            color: #64748B;
          }
          .kolom-pemisah {
            width: 15px;
            color: #94A3B8;
            text-align: center;
          }
          .kolom-nilai {
            color: #202B25;
            font-weight: 500;
          }
          .kotak-total {
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 6px;
            padding: 10px 14px;
            margin: 12px 0;
          }
          .baris-total {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .label-total {
            font-size: 9pt;
            font-weight: 700;
            color: #334155;
            letter-spacing: 0.5px;
          }
          .nilai-total {
            font-size: 13pt;
            font-weight: 800;
            color: #16834A;
          }
          .teks-terbilang {
            font-size: 8.2pt;
            font-style: italic;
            color: #64748B;
            margin-top: 4px;
            border-top: 1px dashed #CBD5E1;
            padding-top: 4px;
          }
          .catatan-resmi {
            font-size: 7.5pt;
            color: #64748B;
            line-height: 1.35;
            margin-bottom: 20px;
            padding: 6px 10px;
            background: #FAFAFA;
            border-left: 3px solid #16834A;
          }
          .area-ttd {
            display: flex;
            justify-content: space-between;
            margin-top: 16px;
          }
          .kolom-ttd {
            width: 220px;
            text-align: center;
            font-size: 8.5pt;
          }
          .ruang-ttd {
            height: 55px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .stempel-digital {
            border: 2px solid #16834A;
            color: #16834A;
            font-weight: 800;
            font-size: 7.8pt;
            letter-spacing: 1px;
            padding: 3px 8px;
            border-radius: 4px;
            transform: rotate(-6deg);
            opacity: 0.85;
          }
          .nama-ttd {
            border-top: 1px solid #202B25;
            padding-top: 4px;
            font-weight: 700;
            color: #202B25;
            display: block;
          }
        </style>
      </head>
      <body>
        <div class="kuitansi-wadah">
          <div class="kop-surat">
            <img src="/aset/logo_sd_qita.png" alt="Logo SD Qita" class="logo-kop" onerror="this.style.display='none'">
            <div class="kop-teks">
              <h1 class="kop-nama-sekolah">SD QARYAH THAYYIBAH (SD QITA)</h1>
              <div class="kop-tagline">SEKOLAH RAMAH ANAK • ISLAMI • MANDIRI • BERKARAKTER</div>
              <div class="kop-alamat">
                Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152<br>
                WhatsApp: 083131555501 • Email: sdqita@gmail.com
              </div>
            </div>
          </div>

          <div class="garis-ganda"></div>

          <div class="judul-area">
            <div class="judul-kuitansi">Kuitansi Pembayaran Resmi</div>
            <div class="nomor-transaksi">No. Transaksi: ${transaksiKuitansi.nomor_transaksi || '-'}</div>
          </div>

          <div style="text-align: center;">
            <div class="lencana-lunas">
              ✓ STATUS: PEMBAYARAN LUNAS (TERVERIFIKASI)
            </div>
          </div>

          <table class="rincian-tabel">
            <tbody>
              <tr>
                <td class="kolom-label">Nama Lengkap Siswa</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai"><strong>${namaSiswa}</strong></td>
              </tr>
              <tr>
                <td class="kolom-label">Nomor Registrasi</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai">${nomorRegistrasiAktif}</td>
              </tr>
              <tr>
                <td class="kolom-label">Program Pendidikan</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai">${programSiswa}</td>
              </tr>
              <tr>
                <td class="kolom-label">Nama Orang Tua / Wali</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai">${namaWali}</td>
              </tr>
              <tr>
                <td class="kolom-label">Uraian Pembayaran</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai"><strong>${transaksiKuitansi.judul_tagihan || transaksiKuitansi.keterangan || 'Pembayaran Tagihan Pendidikan'}</strong></td>
              </tr>
              ${
                transaksiKuitansi.periode_bulan
                  ? `<tr>
                      <td class="kolom-label">Periode Tagihan</td>
                      <td class="kolom-pemisah">:</td>
                      <td class="kolom-nilai">Bulan ${transaksiKuitansi.periode_bulan} / Tahun ${transaksiKuitansi.periode_tahun || 2026}</td>
                    </tr>`
                  : ''
              }
              <tr>
                <td class="kolom-label">Metode Pembayaran</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai">${ringkasMetode(transaksiKuitansi.metode_pembayaran)}</td>
              </tr>
              <tr>
                <td class="kolom-label">Waktu Pembayaran</td>
                <td class="kolom-pemisah">:</td>
                <td class="kolom-nilai">${waktuTeks}</td>
              </tr>
            </tbody>
          </table>

          <div class="kotak-total">
            <div class="baris-total">
              <span class="label-total">TOTAL DIBAYAR</span>
              <span class="nilai-total">${formatRupiah(nominalAngka)}</span>
            </div>
            <div class="teks-terbilang">
              Terbilang: <strong>${teksTerbilang ? `${teksTerbilang} Rupiah` : '-'}</strong>
            </div>
          </div>

          <div class="catatan-resmi">
            Dokumen ini merupakan tanda bukti pembayaran yang sah yang diterbitkan secara elektronik oleh Sistem Administrasi Keuangan SD Qaryah Thayyibah (SD Qita). Bukti ini tidak memerlukan tanda tangan basah dan diakui sepenuhnya oleh pihak sekolah.
          </div>

          <div class="area-ttd">
            <div class="kolom-ttd">
              <div>Orang Tua / Wali Siswa,</div>
              <div class="ruang-ttd"></div>
              <span class="nama-ttd">${namaWali}</span>
            </div>
            <div class="kolom-ttd">
              <div>Purwokerto, ${tanggalHariIni}</div>
              <div>Bagian Keuangan & Administrasi,</div>
              <div class="ruang-ttd">
                <div class="stempel-digital">SD QITA • LUNAS</div>
              </div>
              <span class="nama-ttd">Tata Usaha SD Qita</span>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Buka jendela cetak mandiri (clean popup) yang langsung memuat kuitansi resmi
    const jendelaCetak = window.open('', '_blank', 'width=800,height=920,menubar=no,toolbar=no,location=no,status=no');
    if (jendelaCetak) {
      jendelaCetak.document.open();
      jendelaCetak.document.write(kontenKuitansiHtml);
      jendelaCetak.document.close();
      jendelaCetak.focus();
      setTimeout(() => {
        try {
          jendelaCetak.print();
        } catch (e) {
          console.warn('Gagal memanggil print jendela popup:', e);
        }
      }, 400);
    } else {
      // Fallback jika popup diblokir peramban: gunakan iframe dengan dimensi nyata (mencegah blank di Chrome)
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '720px';
      iframe.style.height = '1000px';
      iframe.style.border = 'none';
      iframe.style.opacity = '0.01';
      iframe.style.zIndex = '-1';
      document.body.appendChild(iframe);

      const targetDoc = iframe.contentWindow.document;
      targetDoc.open();
      targetDoc.write(kontenKuitansiHtml);
      targetDoc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        } catch (e) {
          window.print();
        } finally {
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 2000);
        }
      }, 400);
    }
  };

  const namaWali =
    dataProfil?.nama_orang_tua_wali || sesiPengguna?.nama_orang_tua || 'Orang Tua / Wali';
  const namaSiswa =
    dataProfil?.nama_lengkap_anak || dataProfil?.nama_lengkap || sesiPengguna?.nama_lengkap || 'Siswa SD Qita';
  const programSiswa = dataProfil?.pilihan_program || dataProfil?.program || 'Reguler Bilingual Berkarakter';
  const tahunAjaranAktifBadge =
    (filterTagihan.tahun_ajaran && filterTagihan.tahun_ajaran !== 'semua'
      ? filterTagihan.tahun_ajaran
      : dataRingkasan?.tahun_ajaran_aktif || dataProfil?.tahun_ajaran || '2026/2027');

  // Ringkasan Tagihan yang konsisten 100% dengan daftarTagihan yang sedang ditampilkan
  const ringkasanTagihanTampil = useMemo(() => {
    const totalKewajiban = daftarTagihan.reduce((acc, item) => acc + Number(item.nominal || 0), 0);
    const sudahDibayar = daftarTagihan.reduce(
      (acc, item) => acc + Math.min(Number(item.nominal || 0), Number(item.nominal_terbayar || 0)),
      0
    );
    const sisaTagihan = Math.max(0, totalKewajiban - sudahDibayar);
    const persen = totalKewajiban > 0 ? Math.round((sudahDibayar / totalKewajiban) * 100) : 0;
    return {
      totalKewajiban,
      sudahDibayar,
      sisaTagihan,
      persen,
      jumlahSemua: daftarTagihan.length,
      jumlahBelumLunas: daftarTagihan.filter((t) => t.status === 'Belum Lunas').length,
      jumlahCicilan: daftarTagihan.filter((t) => t.status === 'Cicilan').length,
      jumlahLunas: daftarTagihan.filter((t) => t.status === 'Lunas').length,
      jumlahPerluDilunasi: daftarTagihan.filter((t) => t.status !== 'Lunas').length,
    };
  }, [daftarTagihan]);

  const saldoTabunganSekarang = dataTabungan?.saldo || dataRingkasan?.kartu_metrik?.saldo_tabungan || 0;
  const persenTerbayar = dataRingkasan?.kartu_metrik?.total_tagihan
    ? Math.round(
        ((dataRingkasan?.kartu_metrik?.sudah_dibayar || 0) /
          dataRingkasan.kartu_metrik.total_tagihan) *
          100
      )
    : 0;

  const namaTabAktif = useMemo(() => {
    switch (tabAktif) {
      case 'dashboard': return 'Dashboard';
      case 'tagihan': return 'Tagihan';
      case 'riwayat': return 'Riwayat Pembayaran';
      case 'laporan': return 'Laporan';
      case 'tabungan': return 'Tabungan';
      case 'profil': return 'Profil Orang Tua';
      default: return 'Dashboard';
    }
  }, [tabAktif]);

  return (
    <div className="sd-portal-container">
      {/* =========================================================================
          1. SIDEBAR (RAMPING, MINIMALIS, 240px)
          ========================================================================= */}
      <aside className={`sd-portal-sidebar ${sidebarTerbuka ? 'open' : ''}`}>
        <div className="sd-portal-brand">
          <div className="sd-portal-brand-logo">
            <img src="/aset/logo_sd_qita.png" alt="SD Qita" />
          </div>
          <div className="sd-portal-brand-info">
            <span className="sd-portal-brand-name">SD Qita</span>
            <span className="sd-portal-brand-role">Portal Orang Tua</span>
          </div>
        </div>

        <nav className="sd-portal-nav">
          <ul className="sd-portal-nav-list">
            <li>
              <button
                type="button"
                onClick={() => pindahTab('dashboard')}
                className={`sd-portal-nav-item ${tabAktif === 'dashboard' ? 'aktif' : ''}`}
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => pindahTab('tagihan')}
                className={`sd-portal-nav-item ${tabAktif === 'tagihan' ? 'aktif' : ''}`}
              >
                <Receipt size={16} />
                <span>Tagihan</span>
                {dataRingkasan?.status_pembayaran_overview?.tagihan_belum_lunas > 0 && (
                  <span className="sd-portal-nav-badge">
                    {dataRingkasan.status_pembayaran_overview.tagihan_belum_lunas}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => pindahTab('riwayat')}
                className={`sd-portal-nav-item ${tabAktif === 'riwayat' ? 'aktif' : ''}`}
              >
                <History size={16} />
                <span>Riwayat Pembayaran</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => pindahTab('laporan')}
                className={`sd-portal-nav-item ${tabAktif === 'laporan' ? 'aktif' : ''}`}
              >
                <BarChart3 size={16} />
                <span>Laporan</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => pindahTab('tabungan')}
                className={`sd-portal-nav-item ${tabAktif === 'tabungan' ? 'aktif' : ''}`}
              >
                <Wallet size={16} />
                <span>Tabungan</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => pindahTab('profil')}
                className={`sd-portal-nav-item ${tabAktif === 'profil' ? 'aktif' : ''}`}
              >
                <UserCheck size={16} />
                <span>Profil Orang Tua</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="sd-portal-sidebar-footer">
          <button type="button" onClick={tanganiLogout} className="sd-portal-logout-btn">
            <LogOut size={15} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* BACKDROP MOBILE */}
      {sidebarTerbuka && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 35 }}
          onClick={() => setSidebarTerbuka(false)}
        />
      )}

      {/* =========================================================================
          2. MAIN AREA
          ========================================================================= */}
      <div className="sd-portal-main">
        {/* TOPBAR */}
        <header className="sd-portal-topbar">
          <div className="sd-portal-topbar-left">
            <button
              type="button"
              className="sd-portal-mobile-toggle"
              onClick={() => setSidebarTerbuka(!sidebarTerbuka)}
              title="Menu Navigasi"
            >
              <Menu size={18} />
            </button>
            <div className="sd-portal-breadcrumb">
              <span className="root" onClick={() => pindahTab('dashboard')} style={{ cursor: 'pointer' }}>Portal</span>
              <span className="separator">/</span>
              <span className="current">{namaTabAktif}</span>
            </div>
          </div>

          <div className="sd-portal-topbar-right">
            <span className="sd-portal-ta-badge">T.A. {tahunAjaranAktifBadge}</span>

            {daftarAnak && daftarAnak.length > 1 && (
              <select
                value={nomorRegistrasiAktif}
                onChange={(e) => gantiSiswaAktif(e.target.value)}
                className="sd-portal-child-select"
                title="Pilih Siswa"
              >
                {daftarAnak.map((anak) => (
                  <option key={anak.nomor_registrasi} value={anak.nomor_registrasi}>
                    {anak.nama_lengkap_anak || anak.nama_lengkap}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={muatSemuaData}
              className="sd-portal-refresh-btn"
              title="Segarkan Data"
            >
              <RefreshCw size={13} className={sedangMemuat ? 'sd-portal-spin' : ''} />
            </button>

            <div className="sd-portal-user-badge" title={`Siswa: ${namaSiswa}`}>
              <div className="sd-portal-user-avatar">
                {namaSiswa ? namaSiswa.charAt(0).toUpperCase() : 'S'}
              </div>
              <span className="sd-portal-user-name">{namaSiswa}</span>
            </div>
          </div>
        </header>

        {/* CONTENT BODY */}
        <main className="sd-portal-content">
          {/* Notifikasi Ringkas */}
          {pesanNotifikasi.pesan && (
            <div className={`sd-portal-alert ${pesanNotifikasi.tipe}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {pesanNotifikasi.tipe === 'sukses' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{pesanNotifikasi.pesan}</span>
              </div>
              {pesanNotifikasi.tipe === 'error' && !localStorage.getItem('sd_qita_token') && (
                <button
                  type="button"
                  onClick={() => navigasi('/login')}
                  className="sd-btn-pay"
                  style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                >
                  Login Portal Orang Tua
                </button>
              )}
            </div>
          )}

          {sedangMemuat && !dataRingkasan ? (
            <div className="sd-portal-loading">
              <RefreshCw size={18} className="spinner" />
              <span>Memuat data portal...</span>
            </div>
          ) : (
            <>
              {/* =================================================================
                  TAB 1: DASHBOARD
                  ================================================================= */}
              {tabAktif === 'dashboard' && (
                <div>
                  {/* A. Identitas Siswa */}
                  <section className="sd-identity-card">
                    <div className="sd-identity-header">
                      <h2 className="sd-identity-greeting">{namaSiswa}</h2>
                      <span className="sd-identity-status-pill">
                        <span className="dot"></span>
                        Siswa Aktif
                      </span>
                    </div>
                    <div className="sd-identity-grid">
                      <div className="sd-identity-meta-item">
                        <span className="sd-identity-meta-label">Nama Siswa</span>
                        <span className="sd-identity-meta-value">{namaSiswa}</span>
                      </div>
                      <div className="sd-identity-meta-item">
                        <span className="sd-identity-meta-label">No. Registrasi</span>
                        <span className="sd-identity-meta-value">{nomorRegistrasiAktif}</span>
                      </div>
                      <div className="sd-identity-meta-item">
                        <span className="sd-identity-meta-label">Kelas / Program</span>
                        <span className="sd-identity-meta-value">{programSiswa}</span>
                      </div>
                      <div className="sd-identity-meta-item">
                        <span className="sd-identity-meta-label">Tahun Ajaran</span>
                        <span className="sd-identity-meta-value">{tahunAjaranAktifBadge}</span>
                      </div>
                    </div>
                  </section>

                  {/* B. Ringkasan Keuangan (Statistik Sederhana) */}
                  <section className="sd-metrics-row">
                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Total Tagihan</span>
                      <div className="sd-metric-value">
                        {formatRupiah(dataRingkasan?.kartu_metrik?.total_tagihan ?? 0)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>T.A. {dataRingkasan?.tahun_ajaran_aktif || tahunAjaranAktifBadge}</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Total Pembayaran</span>
                      <div className="sd-metric-value primary">
                        {formatRupiah(dataRingkasan?.kartu_metrik?.sudah_dibayar)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>{persenTerbayar}% Terbayar</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Sisa Tagihan</span>
                      <div className="sd-metric-value">
                        {formatRupiah(dataRingkasan?.kartu_metrik?.belum_dibayar)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>{dataRingkasan?.status_pembayaran_overview?.tagihan_belum_lunas || 0} Belum Lunas</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Saldo Tabungan</span>
                      <div className="sd-metric-value">
                        {formatRupiah(saldoTabunganSekarang)}
                      </div>
                      <div className="sd-metric-footer">
                        <button
                          type="button"
                          onClick={bukaModalTopup}
                          className="sd-metric-action-btn"
                        >
                          + Top Up Saldo
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* C & D. Dua Kolom: Tagihan Perlu Dibayar & Transaksi Terbaru */}
                  <div className="sd-dashboard-grid">
                    {/* C. Tagihan Perlu Dibayar */}
                    <div className="sd-panel">
                      <div className="sd-panel-header">
                        <div className="sd-panel-title-wrap">
                          <h3 className="sd-panel-title">Tagihan Perlu Dibayar</h3>
                          {dataRingkasan?.tagihan_terbaru && dataRingkasan.tagihan_terbaru.length > 0 && (
                            <span className="sd-panel-count-badge">
                              {dataRingkasan.tagihan_terbaru.length}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setTabAktif('tagihan')}
                          className="sd-panel-link-btn"
                        >
                          <span>Lihat Semua</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>

                      {dataRingkasan?.tagihan_terbaru && dataRingkasan.tagihan_terbaru.length > 0 ? (
                        <div className="sd-panel-list">
                          {dataRingkasan.tagihan_terbaru.map((tagihan) => (
                            <div key={tagihan.id} className="sd-panel-list-item">
                              <div className="sd-item-main">
                                <div className="sd-item-title-row">
                                  <span className="sd-item-title">
                                    {ringkasNamaTagihan(tagihan.judul_tagihan, tagihan.kategori)}
                                  </span>
                                  <span
                                    className={`sd-badge-status ${
                                      tagihan.status === 'Cicilan' ? 'cicilan' : 'belum-lunas'
                                    }`}
                                  >
                                    {tagihan.status}
                                  </span>
                                </div>
                                <span className="sd-item-meta">
                                  Periode: {tagihan.periode_bulan}/{tagihan.periode_tahun}
                                  {tagihan.jatuh_tempo && ` • Jatuh Tempo: ${String(tagihan.jatuh_tempo).substring(0, 10)}`}
                                </span>
                              </div>

                              <div className="sd-item-action-wrap">
                                <span className="sd-item-amount">
                                  {formatRupiah(tagihan.sisa_bayar || tagihan.nominal)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => bukaModalBayar(tagihan)}
                                  className="sd-btn-pay"
                                >
                                  Bayar
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="sd-empty-state">
                          Semua tagihan saat ini sudah lunas.
                        </div>
                      )}
                    </div>

                    {/* D. Transaksi Terbaru */}
                    <div className="sd-panel">
                      <div className="sd-panel-header">
                        <h3 className="sd-panel-title">Transaksi Terbaru</h3>
                        <button
                          type="button"
                          onClick={() => setTabAktif('riwayat')}
                          className="sd-panel-link-btn"
                        >
                          <span>Lihat Semua</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>

                      {dataRingkasan?.transaksi_terbaru && dataRingkasan.transaksi_terbaru.length > 0 ? (
                        <div className="sd-panel-list">
                          {dataRingkasan.transaksi_terbaru.map((trx) => (
                            <div key={trx.id} className="sd-panel-list-item">
                              <div className="sd-item-main">
                                <span className="sd-item-title">
                                  {ringkasNamaTagihan(trx.judul_tagihan || trx.keterangan)}
                                </span>
                                <span className="sd-item-meta">
                                  {String(trx.dibuat_pada || '').substring(0, 10)} • {ringkasMetode(trx.metode_pembayaran)}
                                </span>
                              </div>

                              <div className="sd-item-action-wrap">
                                <span className="sd-item-amount">
                                  {formatRupiah(trx.nominal)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => bukaKuitansi(trx)}
                                  className="sd-btn-receipt"
                                  title="Lihat Kuitansi"
                                >
                                  Bukti
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="sd-empty-state">
                          Belum ada riwayat transaksi pembayaran.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* =================================================================
                  TAB 2: HALAMAN TAGIHAN (BILLING CENTER)
                  ================================================================= */}
              {tabAktif === 'tagihan' && (
                <div>
                  <div className="sd-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 className="sd-page-title">Tagihan Pendidikan Siswa</h2>
                      <p className="sd-page-desc">
                        Kelola seluruh kewajiban administrasi, SPP, sarpras, dan rincian pembayaran untuk <strong>{namaSiswa}</strong> ({nomorRegistrasiAktif}).
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="sd-portal-ta-badge" style={{ background: '#F0FDF4', color: '#166534', border: '1px solid #BBF7D0', padding: '5px 10px', borderRadius: '6px', fontWeight: 600 }}>
                        {namaSiswa}
                      </span>
                      <span className="sd-portal-ta-badge" style={{ padding: '5px 10px', borderRadius: '6px' }}>
                        {filterTagihan.tahun_ajaran === 'semua'
                          ? 'Semua Tahun Ajaran'
                          : `Tahun Ajaran ${filterTagihan.tahun_ajaran}`}
                      </span>
                    </div>
                  </div>

                  {/* 3 Metric Cards for Tagihan (konsisten 100% dengan daftarTagihan) */}
                  <div className="sd-metrics-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Total Kewajiban</span>
                      <div className="sd-metric-value">
                        {formatRupiah(ringkasanTagihanTampil.totalKewajiban)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>
                          {filterTagihan.tahun_ajaran === 'semua'
                            ? 'Semua Tahun Ajaran'
                            : `Tahun Ajaran ${filterTagihan.tahun_ajaran}`}
                        </span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Sisa Belum Dibayar</span>
                      <div className="sd-metric-value" style={{ color: '#B45309' }}>
                        {formatRupiah(ringkasanTagihanTampil.sisaTagihan)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>{ringkasanTagihanTampil.jumlahPerluDilunasi} Pos Perlu Dilunasi</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Sudah Dibayar</span>
                      <div className="sd-metric-value primary">
                        {formatRupiah(ringkasanTagihanTampil.sudahDibayar)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>{ringkasanTagihanTampil.persen}% Terverifikasi Lunas</span>
                      </div>
                    </div>
                  </div>

                  {/* Filter & Segmented Tabs Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                    <div className="sd-segmented-tabs" style={{ marginBottom: 0 }}>
                      <button
                        type="button"
                        onClick={() => setSubFilterTagihan('semua')}
                        className={`sd-segmented-btn ${subFilterTagihan === 'semua' ? 'aktif' : ''}`}
                      >
                        <span>Semua</span>
                        <span className="sd-segmented-count">{ringkasanTagihanTampil.jumlahSemua}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubFilterTagihan('belum_lunas')}
                        className={`sd-segmented-btn ${subFilterTagihan === 'belum_lunas' ? 'aktif' : ''}`}
                      >
                        <span>Belum Lunas</span>
                        <span className="sd-segmented-count">
                          {ringkasanTagihanTampil.jumlahBelumLunas}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubFilterTagihan('cicilan')}
                        className={`sd-segmented-btn ${subFilterTagihan === 'cicilan' ? 'aktif' : ''}`}
                      >
                        <span>Cicilan</span>
                        <span className="sd-segmented-count">
                          {ringkasanTagihanTampil.jumlahCicilan}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubFilterTagihan('lunas')}
                        className={`sd-segmented-btn ${subFilterTagihan === 'lunas' ? 'aktif' : ''}`}
                      >
                        <span>Lunas</span>
                        <span className="sd-segmented-count">
                          {ringkasanTagihanTampil.jumlahLunas}
                        </span>
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <select
                        value={filterTagihan.tahun_ajaran}
                        onChange={(e) =>
                          setFilterTagihan({ ...filterTagihan, tahun_ajaran: e.target.value })
                        }
                        className="sd-filter-select"
                        aria-label="Filter Tahun Ajaran"
                      >
                        <option value="semua">Semua Tahun Ajaran</option>
                        {Array.from(new Set([...(tahunAjaranTersedia || []), '2027/2028', '2026/2027']))
                          .sort()
                          .reverse()
                          .map((ta) => (
                            <option key={ta} value={ta}>
                              T.A. {ta}
                            </option>
                          ))}
                      </select>

                      <select
                        value={filterTagihan.kategori}
                        onChange={(e) =>
                          setFilterTagihan({ ...filterTagihan, kategori: e.target.value })
                        }
                        className="sd-filter-select"
                        aria-label="Filter Kategori Tagihan"
                      >
                        <option value="semua">Semua Kategori</option>
                        {Array.from(
                          new Set([
                            ...(kategoriTagihanTersedia || []),
                            'SPP',
                            'Sarana dan Prasarana',
                            'Operasional Pembelajaran',
                            'Aktivitas Penunjang',
                            'Seragam',
                            'Uang Gedung',
                            'Registrasi Ulang',
                            'Ekstrakurikuler',
                          ])
                        ).map((kat) => (
                          <option key={kat} value={kat}>
                            {kat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* KARTU GRID TAGIHAN (SLICING MODERN) */}
                  {daftarTagihan.length > 0 ? (
                    <div className="sd-bills-grid">
                      {daftarTagihan
                        .filter((item) => {
                          if (subFilterTagihan === 'belum_lunas' && item.status !== 'Belum Lunas') return false;
                          if (subFilterTagihan === 'cicilan' && item.status !== 'Cicilan') return false;
                          if (subFilterTagihan === 'lunas' && item.status !== 'Lunas') return false;
                          if (filterTagihan.kategori !== 'semua' && item.kategori !== filterTagihan.kategori) return false;
                          return true;
                        })
                        .map((item) => {
                          const sisa = Math.max(0, Number(item.nominal || 0) - Number(item.nominal_terbayar || 0));
                          const persenLunas = Math.round((Number(item.nominal_terbayar || 0) / Number(item.nominal || 1)) * 100);
                          const isLunas = item.status === 'Lunas';
                          const isCicilan = item.status === 'Cicilan';

                          let catClass = 'spp';
                          if (item.kategori?.toLowerCase().includes('gedung') || item.kategori?.toLowerCase().includes('sarana')) catClass = 'gedung';
                          if (item.kategori?.toLowerCase().includes('ekskul') || item.kategori?.toLowerCase().includes('aktivitas') || item.kategori?.toLowerCase().includes('robotika')) catClass = 'ekskul';

                          const taItem = item.tahun_ajaran || item.tahun_ajaran_efektif || '';
                          const periodeTeks =
                            item.periode_bulan && item.periode_tahun
                              ? `Periode: Bulan ${item.periode_bulan}/${item.periode_tahun}${taItem ? ` • T.A. ${taItem}` : ''}`
                              : `T.A. ${taItem || '-'}${item.tanggal_penerbitan ? ` • Terbit: ${String(item.tanggal_penerbitan).substring(0, 10)}` : ''}`;

                          return (
                            <div key={item.id} className="sd-bill-card">
                              <div>
                                <div className="sd-bill-card-top">
                                  <span className={`sd-bill-cat-badge ${catClass}`}>
                                    {item.kategori || 'Pendidikan'}
                                  </span>
                                  <span
                                    className={`sd-badge-status ${
                                      isLunas ? 'lunas' : isCicilan ? 'cicilan' : 'belum-lunas'
                                    }`}
                                  >
                                    {item.status}
                                  </span>
                                </div>

                                <h3 className="sd-bill-title">
                                  {ringkasNamaTagihan(item.judul_tagihan, item.kategori, item.komponen_biaya)}
                                </h3>
                                <div className="sd-bill-meta">
                                  {periodeTeks}
                                  {item.tanggal_jatuh_tempo
                                    ? ` • Jatuh Tempo: ${String(item.tanggal_jatuh_tempo).substring(0, 10)}`
                                    : ' • Jatuh Tempo: -'}
                                </div>

                                <div className="sd-bill-progress-wrap">
                                  <div className="sd-bill-progress-nums">
                                    <span style={{ color: '#718078' }}>
                                      {isLunas ? 'Lunas 100%' : `Terbayar: ${formatRupiah(item.nominal_terbayar)}`}
                                    </span>
                                    <strong style={{ color: '#202B25' }}>
                                      Total: {formatRupiah(item.nominal)}
                                    </strong>
                                  </div>
                                  <div className="sd-progress-track">
                                    <div
                                      className="sd-progress-fill"
                                      style={{
                                        width: `${isLunas ? 100 : Math.max(4, persenLunas)}%`,
                                        background: isLunas ? '#16834A' : isCicilan ? '#2563EB' : '#F59E0B',
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="sd-bill-card-footer">
                                <div>
                                  <span style={{ fontSize: '0.68rem', color: '#718078', display: 'block' }}>
                                    {isLunas ? 'Status Tagihan' : 'Sisa Pembayaran'}
                                  </span>
                                  <strong style={{ fontSize: '0.96rem', color: isLunas ? '#16834A' : '#202B25' }}>
                                    {isLunas ? 'LUNAS' : formatRupiah(sisa)}
                                  </strong>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <button
                                    type="button"
                                    onClick={() => bukaModalRincian(item)}
                                    className="sd-btn-receipt"
                                    style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                                  >
                                    Rincian
                                  </button>

                                  {!isLunas ? (
                                    <button
                                      type="button"
                                      onClick={() => bukaModalBayar(item)}
                                      className="sd-btn-pay"
                                      style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                                    >
                                      Bayar Sekarang
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: '0.78rem', color: '#16834A', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      <CheckCircle2 size={14} /> Terverifikasi
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="sd-empty-state">
                      Tidak ada tagihan yang sesuai dengan filter yang dipilih.
                    </div>
                  )}
                </div>
              )}

              {/* =================================================================
                  TAB 3: HALAMAN RIWAYAT PEMBAYARAN (TRANSACTION CENTER)
                  ================================================================= */}
              {tabAktif === 'riwayat' && (
                <div>
                  <div className="sd-page-header">
                    <div>
                      <h2 className="sd-page-title">Riwayat Pembayaran &amp; Transaksi</h2>
                      <p className="sd-page-desc">
                        Rekapitulasi seluruh transaksi pelunasan yang telah tercatat dan diverifikasi sistem.
                      </p>
                    </div>
                  </div>

                  {/* 3 Summary Stats */}
                  <div className="sd-metrics-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Total Pelunasan</span>
                      <div className="sd-metric-value primary">
                        {formatRupiah(dataRingkasan?.kartu_metrik?.sudah_dibayar ?? 0)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>Tercatat Resmi di Sistem</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Jumlah Transaksi</span>
                      <div className="sd-metric-value">
                        {daftarTransaksi.length} Transaksi
                      </div>
                      <div className="sd-metric-footer">
                        <span>Semua Periode</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Status Gateway</span>
                      <div className="sd-metric-value" style={{ fontSize: '1.05rem', color: '#16834A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={18} /> Midtrans &amp; Tabungan
                      </div>
                      <div className="sd-metric-footer">
                        <span>Verifikasi Otomatis Aktif</span>
                      </div>
                    </div>
                  </div>

                  {/* Search & Filter Bar */}
                  <div className="sd-filter-bar">
                    <div className="sd-filter-search">
                      <Search size={14} color="#718078" />
                      <input
                        type="text"
                        placeholder="Cari berdasarkan nomor transaksi atau nama tagihan..."
                        value={filterTransaksi.cari}
                        onChange={(e) =>
                          setFilterTransaksi({ ...filterTransaksi, cari: e.target.value })
                        }
                      />
                    </div>

                    <select
                      value={filterTransaksi.status}
                      onChange={(e) =>
                        setFilterTransaksi({ ...filterTransaksi, status: e.target.value })
                      }
                      className="sd-filter-select"
                    >
                      <option value="semua">Semua Status</option>
                      <option value="Berhasil">Berhasil</option>
                      <option value="Menunggu Pembayaran">Menunggu</option>
                    </select>
                  </div>

                  {/* DAFTAR TRANSAKSI MODERN FEED */}
                  {daftarTransaksi.length > 0 ? (
                    <div className="sd-trx-feed">
                      {daftarTransaksi
                        .filter((trx) => {
                          if (filterTransaksi.cari && filterTransaksi.cari.trim()) {
                            const q = filterTransaksi.cari.toLowerCase();
                            const no = (trx.nomor_transaksi || '').toLowerCase();
                            const judul = (trx.judul_tagihan || trx.keterangan || '').toLowerCase();
                            if (!no.includes(q) && !judul.includes(q)) return false;
                          }
                          if (filterTransaksi.status !== 'semua' && trx.status_transaksi !== filterTransaksi.status) {
                            return false;
                          }
                          return true;
                        })
                        .map((trx) => {
                          const isTabungan = trx.metode_pembayaran?.toLowerCase().includes('tabungan');
                          const isQris = trx.metode_pembayaran?.toLowerCase().includes('qris');

                          return (
                            <div key={trx.id} className="sd-trx-row">
                              <div className="sd-trx-left">
                                <div className="sd-trx-icon">
                                  {isTabungan ? (
                                    <Wallet size={18} />
                                  ) : isQris ? (
                                    <QrCode size={18} />
                                  ) : (
                                    <Building size={18} />
                                  )}
                                </div>
                                <div className="sd-trx-info">
                                  <span className="sd-trx-title">
                                    {ringkasNamaTagihan(trx.judul_tagihan || trx.keterangan)}
                                  </span>
                                  <div className="sd-trx-meta">
                                    <span className="sd-code-pill">{trx.nomor_transaksi}</span>
                                    <span>•</span>
                                    <span>{String(trx.dibayar_pada || trx.dibuat_pada || '').substring(0, 10)}</span>
                                    <span>•</span>
                                    <span style={{ fontWeight: 600 }}>{ringkasMetode(trx.metode_pembayaran)}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="sd-trx-right">
                                <div style={{ textAlign: 'right' }}>
                                  <div className="sd-trx-amount">
                                    {formatRupiah(trx.nominal)}
                                  </div>
                                  <span
                                    className={`sd-badge-status ${
                                      trx.status_transaksi === 'Berhasil' ? 'lunas' : 'cicilan'
                                    }`}
                                  >
                                    {trx.status_transaksi}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => bukaKuitansi(trx)}
                                  className="sd-btn-secondary"
                                  style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                                  title="Lihat & Cetak Bukti Kuitansi Resmi"
                                >
                                  <Receipt size={14} />
                                  <span>Kuitansi</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="sd-empty-state">
                      Tidak ada riwayat transaksi yang ditemukan.
                    </div>
                  )}
                </div>
              )}

              {/* =================================================================
                  TAB 4: HALAMAN LAPORAN PEMBAYARAN (FINANCIAL REPORT)
                  ================================================================= */}
              {tabAktif === 'laporan' && (
                <div>
                  <div className="sd-page-header">
                    <div>
                      <h2 className="sd-page-title">Laporan Pembayaran Siswa</h2>
                      <p className="sd-page-desc">
                        Rekapitulasi resmi keuangan administrasi pendidikan Tahun Ajaran 2026/2027.
                      </p>
                    </div>
                    <div className="sd-page-actions">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="sd-btn-primary"
                      >
                        <Printer size={14} />
                        <span>Cetak Lembar Laporan (PDF)</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Statistik Laporan */}
                  <div className="sd-metrics-row">
                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Total Kewajiban</span>
                      <div className="sd-metric-value">
                        {formatRupiah(dataLaporan?.ringkasan?.total_tagihan ?? 0)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>Tahun Buku 2026</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Total Terbayar</span>
                      <div className="sd-metric-value primary">
                        {formatRupiah(dataLaporan?.ringkasan?.total_pembayaran ?? 0)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>Tercatat Masuk</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Sisa Tunggakan</span>
                      <div className="sd-metric-value">
                        {formatRupiah(dataLaporan?.ringkasan?.sisa_belum_dibayar ?? 0)}
                      </div>
                      <div className="sd-metric-footer">
                        <span>Belum Dilunasi</span>
                      </div>
                    </div>

                    <div className="sd-metric-card">
                      <span className="sd-metric-label">Persentase Lunas</span>
                      <div className="sd-metric-value primary">
                        {persenTerbayar}%
                      </div>
                      <div className="sd-metric-footer">
                        <span>{dataLaporan?.ringkasan?.jumlah_lunas ?? 0} Pos Selesai</span>
                      </div>
                    </div>
                  </div>

                  {/* Grafik Bulanan Sederhana */}
                  <div className="sd-report-chart-card">
                    <h3 className="sd-chart-title">Visualisasi Pembayaran Bulanan (T.A. 2026)</h3>
                    <div className="sd-chart-bars-wrap">
                      {dataLaporan?.grafik_bulanan &&
                        dataLaporan.grafik_bulanan.map((item) => {
                          const maxVal = 1000000;
                          const persenTagihan = Math.min(100, (item.tagihan / maxVal) * 100);
                          const persenBayar = Math.min(100, (item.terbayar / maxVal) * 100);
                          return (
                            <div key={item.bulan_angka} className="sd-chart-col">
                              <div className="sd-chart-bar-slot">
                                {item.tagihan > 0 && (
                                  <div
                                    className="sd-chart-bar-bill"
                                    style={{ height: `${Math.max(6, persenTagihan)}%` }}
                                    title={`Tagihan: ${formatRupiah(item.tagihan)}`}
                                  />
                                )}
                                {item.terbayar > 0 && (
                                  <div
                                    className="sd-chart-bar-paid"
                                    style={{ height: `${Math.max(6, persenBayar)}%` }}
                                    title={`Terbayar: ${formatRupiah(item.terbayar)}`}
                                  />
                                )}
                              </div>
                              <span className="sd-chart-col-label">{item.label}</span>
                            </div>
                          );
                        })}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '0.74rem', color: '#718078' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: 8, height: 8, background: '#16834A', borderRadius: 2 }} />
                        Pembayaran Selesai
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: 8, height: 8, background: '#E6EBE8', borderRadius: 2 }} />
                        Total Tagihan Ditagihkan
                      </span>
                    </div>
                  </div>

                  {/* Progress Per Kategori */}
                  <h3 style={{ fontSize: '0.92rem', fontWeight: 600, color: '#202B25', margin: '0 0 12px' }}>
                    Realisasi Pembayaran Berdasarkan Pos
                  </h3>
                  <div className="sd-categories-grid">
                    {dataLaporan?.per_kategori &&
                      dataLaporan.per_kategori.map((kat) => (
                        <div key={kat.kategori} className="sd-category-card">
                          <div className="sd-category-header">
                            <strong style={{ color: '#202B25' }}>{kat.kategori}</strong>
                            <span style={{ color: '#718078' }}>
                              {formatRupiah(kat.total_terbayar)} / {formatRupiah(kat.total_nominal)}
                            </span>
                          </div>
                          <div className="sd-progress-track">
                            <div
                              className="sd-progress-fill"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (Number(kat.total_terbayar) / (Number(kat.total_nominal) || 1)) * 100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* =================================================================
                  TAB 5: HALAMAN TABUNGAN (DIGITAL POCKET & MUTASI)
                  ================================================================= */}
              {tabAktif === 'tabungan' && (
                <div>
                  <div className="sd-page-header">
                    <div>
                      <h2 className="sd-page-title">Tabungan Siswa SD Qita</h2>
                      <p className="sd-page-desc">
                        Simpanan pendidikan digital untuk kemudahan pembayaran SPP, infaq, dan administrasi siswa.
                      </p>
                    </div>
                    <div className="sd-page-actions">
                      <button
                        type="button"
                        onClick={bukaModalTopup}
                        className="sd-btn-primary"
                      >
                        <Plus size={14} />
                        <span>Tambah Saldo</span>
                      </button>
                    </div>
                  </div>

                  {/* 2-Column Pocket & Stats Hero */}
                  <div className="sd-pocket-grid">
                    {/* Kartu Tabungan Digital */}
                    <div className="sd-pocket-card">
                      <div>
                        <div className="sd-pocket-top">
                          <div>
                            <span className="sd-pocket-title">Tabungan Digital Siswa</span>
                            <div className="sd-pocket-acc">No. Rek: TAB-{nomorRegistrasiAktif.replace('REG-', '')}</div>
                          </div>
                          <img src="/aset/logo_sd_qita.png" alt="SD Qita" style={{ width: '32px', height: '32px', filter: 'brightness(0) invert(1)' }} onError={(e) => { e.target.style.display = 'none'; }} />
                        </div>

                        <span className="sd-pocket-balance-label">Saldo Aktif Tersedia</span>
                        <h3 className="sd-pocket-balance">
                          {formatRupiah(dataTabungan?.saldo || 0)}
                        </h3>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.9)' }}>
                          Atas Nama: <strong>{namaSiswa}</strong>
                        </div>
                      </div>

                      <div className="sd-pocket-actions">
                        <button
                          type="button"
                          onClick={bukaModalTopup}
                          className="sd-pocket-btn-white"
                        >
                          <Plus size={14} /> Top Up Saldo
                        </button>
                        <button
                          type="button"
                          onClick={() => pindahTab('tagihan')}
                          className="sd-pocket-btn-ghost"
                        >
                          Bayar Tagihan
                        </button>
                      </div>
                    </div>

                    {/* 2 Cash Flow Cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', justifyContent: 'space-between' }}>
                      <div className="sd-metric-card" style={{ flex: 1, justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F0FDF4', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ArrowDownLeft size={20} />
                          </div>
                          <div>
                            <span className="sd-metric-label">Total Setoran Masuk</span>
                            <div className="sd-metric-value" style={{ color: '#16834A', fontSize: '1.25rem' }}>
                              +{formatRupiah(
                                dataTabungan?.riwayat
                                  ?.filter((m) => m.tipe_transaksi === 'Setoran')
                                  .reduce((acc, m) => acc + Number(m.nominal || 0), 0) || 1200000
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="sd-metric-card" style={{ flex: 1, justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ArrowUpRight size={20} />
                          </div>
                          <div>
                            <span className="sd-metric-label">Total Penggunaan Saldo</span>
                            <div className="sd-metric-value" style={{ color: '#D97706', fontSize: '1.25rem' }}>
                              -{formatRupiah(
                                dataTabungan?.riwayat
                                  ?.filter((m) => m.tipe_transaksi !== 'Setoran')
                                  .reduce((acc, m) => acc + Number(m.nominal || 0), 0) || 150000
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mutasi Tabungan Feed */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 600, color: '#202B25', margin: 0 }}>
                      Riwayat Mutasi Saldo
                    </h3>
                    <div className="sd-segmented-tabs" style={{ marginBottom: 0 }}>
                      <button
                        type="button"
                        onClick={() => setFilterTipeMutasi('semua')}
                        className={`sd-segmented-btn ${filterTipeMutasi === 'semua' ? 'aktif' : ''}`}
                      >
                        Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setFilterTipeMutasi('Setoran')}
                        className={`sd-segmented-btn ${filterTipeMutasi === 'Setoran' ? 'aktif' : ''}`}
                      >
                        Setoran
                      </button>
                      <button
                        type="button"
                        onClick={() => setFilterTipeMutasi('Penarikan')}
                        className={`sd-segmented-btn ${filterTipeMutasi === 'Penarikan' ? 'aktif' : ''}`}
                      >
                        Penggunaan
                      </button>
                    </div>
                  </div>

                  {dataTabungan?.riwayat && dataTabungan.riwayat.length > 0 ? (
                    <div className="sd-trx-feed">
                      {dataTabungan.riwayat
                        .filter((m) => {
                          if (filterTipeMutasi === 'semua') return true;
                          if (filterTipeMutasi === 'Setoran') return m.tipe_transaksi === 'Setoran';
                          return m.tipe_transaksi !== 'Setoran';
                        })
                        .map((mutasi) => {
                          const isMasuk = mutasi.tipe_transaksi === 'Setoran';
                          return (
                            <div key={mutasi.id} className="sd-mutasi-item">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div className={`sd-mutasi-icon ${isMasuk ? 'masuk' : 'keluar'}`}>
                                  {isMasuk ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                                </div>
                                <div>
                                  <strong style={{ fontSize: '0.84rem', color: '#202B25', display: 'block' }}>
                                    {mutasi.keterangan || (isMasuk ? 'Setoran Tabungan Siswa' : 'Pembayaran Tagihan')}
                                  </strong>
                                  <span style={{ fontSize: '0.72rem', color: '#718078' }}>
                                    {String(mutasi.dibuat_pada || '').substring(0, 10)} • Ref: {mutasi.nomor_transaksi}
                                  </span>
                                </div>
                              </div>

                              <div style={{ textAlign: 'right' }}>
                                <strong style={{ fontSize: '0.92rem', color: isMasuk ? '#16834A' : '#D97706', display: 'block' }}>
                                  {isMasuk ? '+' : '-'}{formatRupiah(mutasi.nominal)}
                                </strong>
                                <span style={{ fontSize: '0.7rem', color: '#718078' }}>
                                  Saldo: {formatRupiah(mutasi.saldo_sesudah)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="sd-empty-state">
                      Belum ada catatan mutasi tabungan.
                    </div>
                  )}
                </div>
              )}

              {/* =================================================================
                  TAB 6: HALAMAN PROFIL ORANG TUA / WALI (PROFILE HUB)
                  ================================================================= */}
              {tabAktif === 'profil' && (
                <div>
                  <div className="sd-page-header">
                    <div>
                      <h2 className="sd-page-title">Profil Orang Tua &amp; Data Siswa</h2>
                      <p className="sd-page-desc">
                        Kelola data kontak wali murid, pantau identitas kesiswaan, dan integrasi multi-anak di SD Qita.
                      </p>
                    </div>
                  </div>

                  <div className="sd-profile-grid">
                    {/* Form Edit Profil */}
                    <div className="sd-form-card">
                      <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#202B25', margin: '0 0 16px', paddingBottom: '10px', borderBottom: '1px solid #E6EBE8' }}>
                        Pembaruan Data Kontak Wali
                      </h3>

                      <form onSubmit={simpanPerubahanProfil}>
                        <div className="sd-form-group">
                          <label className="sd-form-label">Nama Orang Tua / Wali Siswa</label>
                          <input
                            type="text"
                            required
                            value={formProfil.nama_orang_tua_wali}
                            onChange={(e) =>
                              setFormProfil({
                                ...formProfil,
                                nama_orang_tua_wali: e.target.value,
                              })
                            }
                            className="sd-form-input"
                          />
                        </div>

                        <div className="sd-form-row">
                          <div className="sd-form-group">
                            <label className="sd-form-label">Nama Ayah</label>
                            <input
                              type="text"
                              value={formProfil.nama_ayah}
                              onChange={(e) =>
                                setFormProfil({ ...formProfil, nama_ayah: e.target.value })
                              }
                              className="sd-form-input"
                            />
                          </div>
                          <div className="sd-form-group">
                            <label className="sd-form-label">Nama Ibu</label>
                            <input
                              type="text"
                              value={formProfil.nama_ibu}
                              onChange={(e) =>
                                setFormProfil({ ...formProfil, nama_ibu: e.target.value })
                              }
                              className="sd-form-input"
                            />
                          </div>
                        </div>

                        <div className="sd-form-group">
                          <label className="sd-form-label">Nomor WhatsApp Aktif</label>
                          <input
                            type="text"
                            required
                            value={formProfil.nomor_whatsapp}
                            onChange={(e) =>
                              setFormProfil({ ...formProfil, nomor_whatsapp: e.target.value })
                            }
                            className="sd-form-input"
                          />
                        </div>

                        <div className="sd-form-group">
                          <label className="sd-form-label">Alamat Domisili</label>
                          <textarea
                            rows={3}
                            value={formProfil.alamat_domisili}
                            onChange={(e) =>
                              setFormProfil({ ...formProfil, alamat_domisili: e.target.value })
                            }
                            className="sd-form-textarea"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={sedangSimpanProfil}
                          className="sd-btn-primary"
                          style={{ marginTop: '8px' }}
                        >
                          {sedangSimpanProfil ? 'Menyimpan...' : 'Simpan Perubahan Data'}
                        </button>
                      </form>
                    </div>

                    {/* Info Ananda & Siswa Terhubung Card */}
                    <div className="sd-profile-identity-card">
                      <div className="sd-profile-avatar-row">
                        <div className="sd-profile-avatar">
                          {namaSiswa.charAt(0)}
                        </div>
                        <div>
                          <strong style={{ fontSize: '0.96rem', color: '#202B25', display: 'block' }}>
                            {namaSiswa}
                          </strong>
                          <span style={{ fontSize: '0.74rem', color: '#718078' }}>
                            {nomorRegistrasiAktif} • {programSiswa}
                          </span>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid #E6EBE8', paddingTop: '14px' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#718078', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '8px' }}>
                          Status Siswa
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#16834A' }} />
                          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#16834A' }}>
                            Siswa Aktif SD Qita • T.A. 2026/2027
                          </span>
                        </div>
                      </div>

                      {/* Multi-Anak Switcher Card */}
                      {daftarAnak && daftarAnak.length > 1 && (
                        <div style={{ borderTop: '1px solid #E6EBE8', paddingTop: '14px' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#718078', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '4px' }}>
                            Pilih Siswa Terhubung ({daftarAnak.length} Anak)
                          </span>
                          {daftarAnak.map((anak) => (
                            <button
                              key={anak.nomor_registrasi}
                              type="button"
                              onClick={() => gantiSiswaAktif(anak.nomor_registrasi)}
                              className={`sd-child-card-btn ${
                                anak.nomor_registrasi === nomorRegistrasiAktif ? 'aktif' : ''
                              }`}
                            >
                              <span>{anak.nama_lengkap_anak}</span>
                              <span style={{ fontSize: '0.7rem' }}>{anak.nomor_registrasi}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div style={{ borderTop: '1px solid #E6EBE8', paddingTop: '14px' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#718078', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '6px' }}>
                          Akses Portal
                        </span>
                        <span style={{ fontSize: '0.78rem', color: '#718078' }}>
                          Akun Terverifikasi Wali Murid SD Qaryah Thayyibah.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* =========================================================================
          MODAL 1: PEMBAYARAN TAGIHAN (MIDTRANS & TABUNGAN SISWA)
          ========================================================================= */}
      {modalBayarBuka && tagihanDipilih && (
        <div className="sd-modal-backdrop" onClick={() => setModalBayarBuka(false)}>
          <div
            className="sd-modal-surface"
            style={{ maxWidth: dataInstruksiMidtrans ? '540px' : '480px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sd-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 className="sd-modal-title">
                  {dataInstruksiMidtrans ? 'Instruksi Pembayaran Midtrans' : 'Pilih Metode Pembayaran'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalBayarBuka(false)}
                className="sd-modal-close-btn"
              >
                <X size={16} />
              </button>
            </div>

            <div className="sd-modal-body">
              {/* TAMPILAN 1: INSTRUKSI PEMBAYARAN MIDTRANS AKTIF (SETELAH KLIK BAYAR) */}
              {dataInstruksiMidtrans ? (
                dataInstruksiMidtrans.status_transaksi === 'Berhasil' ? (
                  /* TAMPILAN SUKSES OTOMATIS REAL-TIME */
                  <div style={{ padding: '24px 8px 16px', textAlign: 'center' }}>
                    <div
                      style={{
                        width: '60px',
                        height: '60px',
                        background: '#DCFCE7',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px',
                        color: '#16834A',
                        boxShadow: '0 4px 12px rgba(22, 131, 74, 0.15)',
                      }}
                    >
                      <CheckCircle2 size={36} />
                    </div>
                    <h4 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#202B25', margin: '0 0 6px' }}>
                      Pembayaran Berhasil!
                    </h4>
                    <p style={{ fontSize: '0.84rem', color: '#718078', margin: '0 auto 20px', maxWidth: '380px', lineHeight: 1.5 }}>
                      Transaksi telah terverifikasi secara otomatis oleh sistem. Status tagihan siswa kini telah menjadi <strong style={{ color: '#16834A' }}>LUNAS</strong>.
                    </p>

                    <div
                      style={{
                        background: '#F7F9F8',
                        border: '1px solid #E6EBE8',
                        borderRadius: '10px',
                        padding: '16px',
                        textAlign: 'left',
                        fontSize: '0.8rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#718078' }}>
                        <span>Nomor Transaksi</span>
                        <strong style={{ color: '#202B25' }}>{dataInstruksiMidtrans.nomor_transaksi}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#718078' }}>
                        <span>Tagihan</span>
                        <span style={{ color: '#202B25', fontWeight: 600 }}>{tagihanDipilih?.judul_tagihan}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#718078' }}>
                        <span>Metode Pembayaran</span>
                        <span style={{ color: '#202B25' }}>{dataInstruksiMidtrans.metode_label || 'Midtrans'}</span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          borderTop: '1px dashed #CBD5E1',
                          paddingTop: '10px',
                          marginTop: '2px',
                        }}
                      >
                        <span style={{ fontWeight: 600, color: '#202B25' }}>Total Dibayar</span>
                        <strong style={{ fontSize: '1.05rem', color: '#16834A' }}>
                          {formatRupiah(dataInstruksiMidtrans.nominal)}
                        </strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* TAMPILAN MENUNGGU TRANSFER (VA / QRIS) */
                  <div>
                    {/* Status Banner */}
                    <div
                      style={{
                        background: '#F0FDF4',
                        border: '1px solid #DCFCE7',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '16px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="sd-live-pulse-dot" style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#16834A' }}></span>
                        <span
                          style={{
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#166534',
                          }}
                        >
                          Menunggu Pembayaran
                        </span>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#718078' }}>
                        Batas: 24 Jam
                      </span>
                    </div>

                    {/* Ringkasan Nominal & Tagihan */}
                    <div className="sd-modal-amount-box" style={{ marginBottom: '14px' }}>
                      <span className="sd-modal-amount-label">
                        {tagihanDipilih.judul_tagihan} • No. Trx: {dataInstruksiMidtrans.nomor_transaksi}
                      </span>
                      <div className="sd-modal-amount-num">
                        {formatRupiah(dataInstruksiMidtrans.nominal)}
                      </div>
                    </div>

                    {/* KOTAK VIRTUAL ACCOUNT */}
                    {dataInstruksiMidtrans.va_number && (
                      <div className="sd-va-display-box">
                        <div>
                          <span style={{ fontSize: '0.74rem', color: '#64748B', display: 'block' }}>
                            Nomor {dataInstruksiMidtrans.metode_label}:
                          </span>
                          <div className="sd-va-number">
                            {dataInstruksiMidtrans.va_number}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => salinKePapanKlip(dataInstruksiMidtrans.va_number, 'va')}
                          className={`sd-copy-btn ${teksDisalin === 'va' ? 'copied' : ''}`}
                        >
                          {teksDisalin === 'va' ? <Check size={14} /> : <Copy size={14} />}
                          <span>{teksDisalin === 'va' ? 'Tersalin' : 'Salin'}</span>
                        </button>
                      </div>
                    )}

                    {/* KOTAK QRIS */}
                    {dataInstruksiMidtrans.channel === 'qris' && (
                      <div className="sd-qris-display-box">
                        <span style={{ fontSize: '0.8rem', color: '#475569', display: 'block', marginBottom: '8px' }}>
                          Pindai kode QRIS di bawah ini dengan GoPay, ShopeePay, BCA, atau M-Banking Anda:
                        </span>
                        {dataInstruksiMidtrans.qr_url ? (
                          <img
                            src={dataInstruksiMidtrans.qr_url}
                            alt="QRIS Midtrans SD Qita"
                            className="sd-qris-qr-image"
                          />
                        ) : (
                          <div
                            style={{
                              width: '180px',
                              height: '180px',
                              margin: '0 auto 10px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              borderRadius: '8px',
                            }}
                          >
                            <QrCode size={56} style={{ color: '#16834A', marginBottom: '6px' }} />
                            <span style={{ fontSize: '0.72rem', color: '#64748B' }}>QRIS Midtrans Siap</span>
                          </div>
                        )}
                        <span style={{ fontSize: '0.72rem', color: '#718078' }}>
                          Mendukung semua aplikasi e-wallet & mobile banking berstandar QRIS nasional
                        </span>
                      </div>
                    )}

                    {/* PANDUAN CARA PEMBAYARAN */}
                    <div className="sd-guide-card">
                      <div className="sd-guide-tabs">
                        <button
                          type="button"
                          onClick={() => setTabPanduanMidtrans('mbanking')}
                          className={`sd-guide-tab-btn ${tabPanduanMidtrans === 'mbanking' ? 'aktif' : ''}`}
                        >
                          m-Banking
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabPanduanMidtrans('atm')}
                          className={`sd-guide-tab-btn ${tabPanduanMidtrans === 'atm' ? 'aktif' : ''}`}
                        >
                          ATM
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabPanduanMidtrans('ibanking')}
                          className={`sd-guide-tab-btn ${tabPanduanMidtrans === 'ibanking' ? 'aktif' : ''}`}
                        >
                          Internet Banking
                        </button>
                      </div>

                      {tabPanduanMidtrans === 'mbanking' && (
                        <ol className="sd-guide-steps">
                          <li>Buka aplikasi mobile banking bank Anda.</li>
                          <li>Pilih menu <strong>Transfer</strong> &gt; <strong>Virtual Account</strong> (atau Bayar Tagihan).</li>
                          <li>Masukkan nomor Virtual Account: <strong>{dataInstruksiMidtrans.va_number || 'Sesuai di atas'}</strong>.</li>
                          <li>Periksa rincian: nama siswa &amp; nominal <strong>{formatRupiah(dataInstruksiMidtrans.nominal)}</strong>.</li>
                          <li>Masukkan PIN transaksi Anda untuk menyelesaikan pembayaran.</li>
                        </ol>
                      )}

                      {tabPanduanMidtrans === 'atm' && (
                        <ol className="sd-guide-steps">
                          <li>Masukkan kartu ATM dan PIN Anda di mesin ATM.</li>
                          <li>Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer / Pembayaran</strong>.</li>
                          <li>Pilih <strong>Ke Rekening Virtual Account</strong>.</li>
                          <li>Masukkan kode nomor Virtual Account Anda.</li>
                          <li>Pastikan jumlah tagihan sesuai dan konfirmasi transfer.</li>
                        </ol>
                      )}

                      {tabPanduanMidtrans === 'ibanking' && (
                        <ol className="sd-guide-steps">
                          <li>Login ke portal internet banking resmi bank Anda.</li>
                          <li>Pilih menu <strong>Pembayaran Tagihan / Virtual Account</strong>.</li>
                          <li>Masukkan nomor Virtual Account dan periksa nominal tagihan.</li>
                          <li>Otorisasi transaksi menggunakan token bank Anda.</li>
                        </ol>
                      )}
                    </div>
                  </div>
                )
              ) : (
                /* TAMPILAN 0: PILIH METODE PEMBAYARAN (RINGKAS & RAMPING) */
                <div>
                  <div className="sd-modal-amount-box">
                    <div className="sd-modal-amount-label">
                      <span>{ringkasNamaTagihan(tagihanDipilih.judul_tagihan, tagihanDipilih.kategori)}</span>
                      <span style={{ fontSize: '0.7rem', color: '#166534', opacity: 0.85 }}>
                        Periode: {tagihanDipilih.periode_bulan}/{tagihanDipilih.periode_tahun}
                      </span>
                    </div>
                    <div className="sd-modal-amount-num">
                      {formatRupiah(tagihanDipilih.sisa_bayar || tagihanDipilih.nominal)}
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        color: '#64748B',
                        display: 'block',
                        marginBottom: '8px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                      }}
                    >
                      Pilih Metode Pembayaran
                    </span>

                    {/* 1. Opsi Virtual Account Bank (Midtrans) */}
                    <div
                      className={`sd-modal-radio-option ${
                        metodePembayaranPilihan === 'va' ? 'selected' : ''
                      }`}
                      onClick={() => setMetodePembayaranPilihan('va')}
                    >
                      <input
                        type="radio"
                        name="metode_pembayaran"
                        value="va"
                        checked={metodePembayaranPilihan === 'va'}
                        onChange={() => setMetodePembayaranPilihan('va')}
                        style={{ marginTop: '2px', accentColor: '#16834A' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#202B25' }}>
                            Virtual Account Bank (Midtrans)
                          </strong>
                          <span style={{ fontSize: '0.68rem', background: '#F0FDF4', color: '#166534', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, border: '1px solid #DCFCE7' }}>
                            Otomatis Real-time
                          </span>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#718078', display: 'block', marginTop: '1px' }}>
                          BCA, BRI, BNI, Mandiri, Permata, atau CIMB Niaga
                        </span>

                        {metodePembayaranPilihan === 'va' && (
                          <div className="sd-bank-grid" onClick={(e) => e.stopPropagation()}>
                            {[
                              { kode: 'bca', label: 'BCA VA' },
                              { kode: 'bri', label: 'BRI VA' },
                              { kode: 'bni', label: 'BNI VA' },
                              { kode: 'mandiri', label: 'Mandiri Bill' },
                              { kode: 'permata', label: 'Permata VA' },
                              { kode: 'cimb', label: 'CIMB Niaga' },
                            ].map((b) => (
                              <button
                                key={b.kode}
                                type="button"
                                onClick={() => setBankVaPilihan(b.kode)}
                                className={`sd-bank-pill ${bankVaPilihan === b.kode ? 'selected' : ''}`}
                              >
                                {b.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. Opsi QRIS (Midtrans) */}
                    <div
                      className={`sd-modal-radio-option ${
                        metodePembayaranPilihan === 'qris' ? 'selected' : ''
                      }`}
                      onClick={() => setMetodePembayaranPilihan('qris')}
                    >
                      <input
                        type="radio"
                        name="metode_pembayaran"
                        value="qris"
                        checked={metodePembayaranPilihan === 'qris'}
                        onChange={() => setMetodePembayaranPilihan('qris')}
                        style={{ marginTop: '2px', accentColor: '#16834A' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#202B25' }}>
                            QRIS (Semua E-Wallet &amp; M-Banking)
                          </strong>
                          <span style={{ fontSize: '0.68rem', background: '#F8FAFC', color: '#475569', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, border: '1px solid #E2E8F0' }}>
                            Pindai Cepat
                          </span>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#718078', display: 'block', marginTop: '1px' }}>
                          GoPay, ShopeePay, DANA, OVO, LinkAja, &amp; Mobile Banking
                        </span>
                      </div>
                    </div>

                    {/* 3. Opsi Tabungan Siswa (Khas Portal Siswa) */}
                    <div
                      className={`sd-modal-radio-option ${
                        metodePembayaranPilihan === 'tabungan' ? 'selected' : ''
                      }`}
                      onClick={() => setMetodePembayaranPilihan('tabungan')}
                    >
                      <input
                        type="radio"
                        name="metode_pembayaran"
                        value="tabungan"
                        checked={metodePembayaranPilihan === 'tabungan'}
                        onChange={() => setMetodePembayaranPilihan('tabungan')}
                        style={{ marginTop: '2px', accentColor: '#16834A' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#202B25' }}>
                            Potong Saldo Tabungan Siswa
                          </strong>
                          {saldoTabunganSekarang >= (tagihanDipilih.sisa_bayar || tagihanDipilih.nominal) ? (
                            <span style={{ fontSize: '0.68rem', background: '#F0FDF4', color: '#166534', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, border: '1px solid #DCFCE7' }}>
                              Saldo Cukup
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.68rem', background: '#FEF2F2', color: '#DC2626', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, border: '1px solid #FEE2E2' }}>
                              Kurang {formatRupiah((tagihanDipilih.sisa_bayar || tagihanDipilih.nominal) - saldoTabunganSekarang)}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#718078', display: 'block', marginTop: '1px' }}>
                          Saldo saat ini: {formatRupiah(saldoTabunganSekarang)} (Instan tanpa biaya transfer)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="sd-modal-footer">
              {dataInstruksiMidtrans ? (
                dataInstruksiMidtrans.status_transaksi === 'Berhasil' ? (
                  <div style={{ display: 'flex', gap: '8px', width: '100%', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const trxBaru = daftarTransaksi.find(
                          (t) => t.nomor_transaksi === dataInstruksiMidtrans.nomor_transaksi
                        ) || {
                          nomor_transaksi: dataInstruksiMidtrans.nomor_transaksi,
                          judul_tagihan: tagihanDipilih?.judul_tagihan || 'Tagihan Pendidikan',
                          jumlah_bayar: dataInstruksiMidtrans.nominal,
                          metode_pembayaran: dataInstruksiMidtrans.metode_label || 'Midtrans',
                          tanggal_pembayaran: new Date().toISOString(),
                          status_transaksi: 'Berhasil',
                        };
                        setModalBayarBuka(false);
                        setDataInstruksiMidtrans(null);
                        bukaKuitansi(trxBaru);
                      }}
                      className="sd-btn-secondary"
                    >
                      <Receipt size={14} />
                      <span>Lihat Kuitansi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModalBayarBuka(false);
                        setDataInstruksiMidtrans(null);
                      }}
                      className="sd-btn-primary"
                    >
                      Selesai
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="sd-live-pulse-dot" style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#16834A' }}></span>
                      <span style={{ fontSize: '0.78rem', color: '#718078' }}>
                        Menunggu verifikasi pembayaran otomatis...
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setModalBayarBuka(false);
                        setDataInstruksiMidtrans(null);
                      }}
                      className="sd-btn-secondary"
                    >
                      Tutup
                    </button>
                  </div>
                )
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setModalBayarBuka(false)}
                    className="sd-btn-secondary"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={
                      sedangMemprosesBayar ||
                      (metodePembayaranPilihan === 'tabungan' &&
                        saldoTabunganSekarang < (tagihanDipilih.sisa_bayar || tagihanDipilih.nominal))
                    }
                    onClick={prosesPembayaran}
                    className="sd-btn-primary"
                  >
                    {sedangMemprosesBayar ? 'Memproses...' : 'Lanjut Bayar'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: TOP-UP SALDO TABUNGAN (MIDTRANS CORE API - SAMA PERSIS SISTEM TAGIHAN)
          ========================================================================= */}
      {modalTopupBuka && (
        <div
          className="sd-modal-backdrop"
          onClick={() => {
            setModalTopupBuka(false);
            setDataInstruksiTopupMidtrans(null);
          }}
        >
          <div className="sd-modal-surface" onClick={(e) => e.stopPropagation()}>
            <div className="sd-modal-header">
              <h3 className="sd-modal-title">
                {dataInstruksiTopupMidtrans
                  ? dataInstruksiTopupMidtrans.status_transaksi === 'Berhasil'
                    ? 'Top-Up Berhasil'
                    : 'Instruksi Pembayaran Top-Up'
                  : 'Top-Up Saldo Tabungan'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setModalTopupBuka(false);
                  setDataInstruksiTopupMidtrans(null);
                }}
                className="sd-modal-close-btn"
              >
                <X size={16} />
              </button>
            </div>

            <div className="sd-modal-body">
              {dataInstruksiTopupMidtrans ? (
                dataInstruksiTopupMidtrans.status_transaksi === 'Berhasil' ? (
                  /* TAMPILAN 1: SUKSES TOP-UP TABUNGAN */
                  <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        background: '#DCFCE7',
                        color: '#16834A',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px',
                      }}
                    >
                      <CheckCircle2 size={36} />
                    </div>

                    <h4
                      style={{
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        color: '#166534',
                        margin: '0 0 6px',
                      }}
                    >
                      Top-Up Saldo Berhasil!
                    </h4>
                    <p style={{ fontSize: '0.82rem', color: '#718078', margin: '0 0 16px' }}>
                      Pembayaran Anda telah diverifikasi otomatis oleh Midtrans. Saldo tabungan telah ditambahkan secara real-time.
                    </p>

                    <div
                      style={{
                        background: '#F0FDF4',
                        border: '1px solid #DCFCE7',
                        borderRadius: '8px',
                        padding: '14px',
                        marginBottom: '16px',
                        textAlign: 'left',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: '8px',
                          fontSize: '0.82rem',
                          color: '#475569',
                        }}
                      >
                        <span>Nominal Top-Up:</span>
                        <strong style={{ color: '#16834A', fontSize: '0.95rem' }}>
                          +{formatRupiah(dataInstruksiTopupMidtrans.nominal)}
                        </strong>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: '8px',
                          fontSize: '0.82rem',
                          color: '#475569',
                        }}
                      >
                        <span>No. Transaksi:</span>
                        <strong style={{ color: '#202B25' }}>{dataInstruksiTopupMidtrans.nomor_transaksi}</strong>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.82rem',
                          color: '#475569',
                          paddingTop: '8px',
                          borderTop: '1px dashed #BBF7D0',
                        }}
                      >
                        <span>Saldo Tabungan Terkini:</span>
                        <strong style={{ color: '#166534', fontSize: '1rem' }}>
                          {formatRupiah(dataTabungan?.saldo || 0)}
                        </strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* TAMPILAN 2: MENUNGGU TRANSFER TOP-UP (VA / QRIS) */
                  <div>
                    {/* Status Banner */}
                    <div
                      style={{
                        background: '#F0FDF4',
                        border: '1px solid #DCFCE7',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '16px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="sd-live-pulse-dot" style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#16834A' }}></span>
                        <span
                          style={{
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#166534',
                          }}
                        >
                          Menunggu Pembayaran Midtrans
                        </span>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#718078' }}>
                        Batas: 24 Jam
                      </span>
                    </div>

                    {/* Ringkasan Nominal & No Trx */}
                    <div className="sd-modal-amount-box" style={{ marginBottom: '14px' }}>
                      <span className="sd-modal-amount-label">
                        Top-Up Saldo Tabungan • No. Trx: {dataInstruksiTopupMidtrans.nomor_transaksi}
                      </span>
                      <div className="sd-modal-amount-num">
                        {formatRupiah(dataInstruksiTopupMidtrans.nominal)}
                      </div>
                    </div>

                    {/* KOTAK VIRTUAL ACCOUNT */}
                    {dataInstruksiTopupMidtrans.va_number && (
                      <div className="sd-va-display-box">
                        <div>
                          <span style={{ fontSize: '0.74rem', color: '#64748B', display: 'block' }}>
                            Nomor {dataInstruksiTopupMidtrans.metode_label}:
                          </span>
                          <div className="sd-va-number">
                            {dataInstruksiTopupMidtrans.va_number}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => salinKePapanKlip(dataInstruksiTopupMidtrans.va_number, 'topup_va')}
                          className={`sd-copy-btn ${teksDisalin === 'topup_va' ? 'copied' : ''}`}
                        >
                          {teksDisalin === 'topup_va' ? <Check size={14} /> : <Copy size={14} />}
                          <span>{teksDisalin === 'topup_va' ? 'Tersalin' : 'Salin'}</span>
                        </button>
                      </div>
                    )}

                    {/* KOTAK QRIS */}
                    {dataInstruksiTopupMidtrans.channel === 'qris' && (
                      <div className="sd-qris-display-box">
                        <span style={{ fontSize: '0.8rem', color: '#475569', display: 'block', marginBottom: '8px' }}>
                          Pindai kode QRIS di bawah ini dengan GoPay, ShopeePay, BCA, atau M-Banking Anda:
                        </span>
                        {dataInstruksiTopupMidtrans.qr_url ? (
                          <img
                            src={dataInstruksiTopupMidtrans.qr_url}
                            alt="QRIS Top-Up Tabungan SD Qita"
                            className="sd-qris-qr-image"
                          />
                        ) : (
                          <div
                            style={{
                              width: '180px',
                              height: '180px',
                              margin: '0 auto 10px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              borderRadius: '8px',
                            }}
                          >
                            <QrCode size={56} style={{ color: '#16834A', marginBottom: '6px' }} />
                            <span style={{ fontSize: '0.72rem', color: '#64748B' }}>QRIS Midtrans Siap</span>
                          </div>
                        )}
                        <span style={{ fontSize: '0.72rem', color: '#718078' }}>
                          Mendukung semua aplikasi e-wallet &amp; mobile banking berstandar QRIS nasional
                        </span>
                      </div>
                    )}

                    {/* PANDUAN CARA PEMBAYARAN */}
                    <div className="sd-guide-card">
                      <div className="sd-guide-tabs">
                        <button
                          type="button"
                          onClick={() => setTabPanduanTopup('mbanking')}
                          className={`sd-guide-tab-btn ${tabPanduanTopup === 'mbanking' ? 'aktif' : ''}`}
                        >
                          m-Banking
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabPanduanTopup('atm')}
                          className={`sd-guide-tab-btn ${tabPanduanTopup === 'atm' ? 'aktif' : ''}`}
                        >
                          ATM
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabPanduanTopup('ibanking')}
                          className={`sd-guide-tab-btn ${tabPanduanTopup === 'ibanking' ? 'aktif' : ''}`}
                        >
                          Internet Banking
                        </button>
                      </div>

                      {tabPanduanTopup === 'mbanking' && (
                        <ol className="sd-guide-steps">
                          <li>Buka aplikasi mobile banking bank Anda.</li>
                          <li>Pilih menu <strong>Transfer</strong> &gt; <strong>Virtual Account</strong> (atau Bayar Tagihan).</li>
                          <li>Masukkan nomor Virtual Account: <strong>{dataInstruksiTopupMidtrans.va_number || 'Sesuai di atas'}</strong>.</li>
                          <li>Periksa rincian: nama siswa &amp; nominal <strong>{formatRupiah(dataInstruksiTopupMidtrans.nominal)}</strong>.</li>
                          <li>Masukkan PIN transaksi Anda untuk menyelesaikan pembayaran.</li>
                        </ol>
                      )}

                      {tabPanduanTopup === 'atm' && (
                        <ol className="sd-guide-steps">
                          <li>Masukkan kartu ATM dan PIN Anda di mesin ATM.</li>
                          <li>Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer / Pembayaran</strong>.</li>
                          <li>Pilih <strong>Ke Rekening Virtual Account</strong>.</li>
                          <li>Masukkan kode nomor Virtual Account Anda.</li>
                          <li>Pastikan jumlah transfer sesuai dan konfirmasi pengiriman.</li>
                        </ol>
                      )}

                      {tabPanduanTopup === 'ibanking' && (
                        <ol className="sd-guide-steps">
                          <li>Login ke portal internet banking resmi bank Anda.</li>
                          <li>Pilih menu <strong>Pembayaran Tagihan / Virtual Account</strong>.</li>
                          <li>Masukkan nomor Virtual Account dan periksa nominal top-up.</li>
                          <li>Otorisasi transaksi menggunakan token bank Anda.</li>
                        </ol>
                      )}
                    </div>
                  </div>
                )
              ) : (
                /* TAMPILAN 0: PILIH NOMINAL DAN CHANNEL (MIDTRANS) */
                <div>
                  <div style={{ marginBottom: '14px' }}>
                    <label className="sd-form-label">Pilih Nominal Top-Up</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '6px' }}>
                      {[50000, 100000, 250000, 500000].map((nom) => (
                        <button
                          key={nom}
                          type="button"
                          onClick={() => setNominalTopup(nom)}
                          className="sd-btn-secondary"
                          style={{
                            borderColor: nominalTopup === nom ? '#16834A' : '#E6EBE8',
                            background: nominalTopup === nom ? '#F0FDF4' : '#FFFFFF',
                            color: nominalTopup === nom ? '#16834A' : '#202B25',
                            fontWeight: nominalTopup === nom ? 700 : 500,
                            justifyContent: 'center',
                          }}
                        >
                          {formatRupiah(nom)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sd-form-group" style={{ marginBottom: '16px' }}>
                    <label className="sd-form-label">Nominal Kustom (Rp)</label>
                    <input
                      type="number"
                      min={10000}
                      step={10000}
                      value={nominalTopup}
                      onChange={(e) => setNominalTopup(Number(e.target.value))}
                      className="sd-form-input"
                      required
                    />
                    <span style={{ fontSize: '0.72rem', color: '#718078' }}>
                      Minimal setoran top-up tabungan Rp 10.000.
                    </span>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        color: '#64748B',
                        display: 'block',
                        marginBottom: '8px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                      }}
                    >
                      Pilih Channel Pembayaran Midtrans
                    </span>

                    {/* 1. Opsi Virtual Account Bank */}
                    <div
                      className={`sd-modal-radio-option ${metodeTopupPilihan === 'va' ? 'selected' : ''}`}
                      onClick={() => setMetodeTopupPilihan('va')}
                    >
                      <input
                        type="radio"
                        name="metode_topup"
                        value="va"
                        checked={metodeTopupPilihan === 'va'}
                        onChange={() => setMetodeTopupPilihan('va')}
                        style={{ marginTop: '2px', accentColor: '#16834A' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#202B25' }}>
                            Virtual Account Bank (Midtrans)
                          </strong>
                          <span style={{ fontSize: '0.68rem', background: '#F0FDF4', color: '#166534', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, border: '1px solid #DCFCE7' }}>
                            Otomatis Real-time
                          </span>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#718078', display: 'block', marginTop: '1px' }}>
                          BCA, BRI, BNI, Mandiri, Permata, atau CIMB Niaga
                        </span>

                        {metodeTopupPilihan === 'va' && (
                          <div className="sd-bank-grid" onClick={(e) => e.stopPropagation()}>
                            {[
                              { kode: 'bca', label: 'BCA VA' },
                              { kode: 'bri', label: 'BRI VA' },
                              { kode: 'bni', label: 'BNI VA' },
                              { kode: 'mandiri', label: 'Mandiri Bill' },
                              { kode: 'permata', label: 'Permata VA' },
                              { kode: 'cimb', label: 'CIMB Niaga' },
                            ].map((b) => (
                              <button
                                key={b.kode}
                                type="button"
                                onClick={() => setBankVaTopupPilihan(b.kode)}
                                className={`sd-bank-pill ${bankVaTopupPilihan === b.kode ? 'selected' : ''}`}
                              >
                                {b.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. Opsi QRIS */}
                    <div
                      className={`sd-modal-radio-option ${metodeTopupPilihan === 'qris' ? 'selected' : ''}`}
                      onClick={() => setMetodeTopupPilihan('qris')}
                    >
                      <input
                        type="radio"
                        name="metode_topup"
                        value="qris"
                        checked={metodeTopupPilihan === 'qris'}
                        onChange={() => setMetodeTopupPilihan('qris')}
                        style={{ marginTop: '2px', accentColor: '#16834A' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#202B25' }}>
                            QRIS (Semua E-Wallet &amp; M-Banking)
                          </strong>
                          <span style={{ fontSize: '0.68rem', background: '#F8FAFC', color: '#475569', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, border: '1px solid #E2E8F0' }}>
                            Pindai Cepat
                          </span>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#718078', display: 'block', marginTop: '1px' }}>
                          GoPay, ShopeePay, DANA, OVO, LinkAja, &amp; Mobile Banking
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="sd-modal-footer">
              {dataInstruksiTopupMidtrans ? (
                dataInstruksiTopupMidtrans.status_transaksi === 'Berhasil' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setModalTopupBuka(false);
                      setDataInstruksiTopupMidtrans(null);
                    }}
                    className="sd-btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    Selesai
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="sd-live-pulse-dot" style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#16834A' }}></span>
                      <span style={{ fontSize: '0.78rem', color: '#718078' }}>
                        Menunggu verifikasi pembayaran otomatis...
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setModalTopupBuka(false);
                        setDataInstruksiTopupMidtrans(null);
                      }}
                      className="sd-btn-secondary"
                    >
                      Tutup
                    </button>
                  </div>
                )
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setModalTopupBuka(false)}
                    className="sd-btn-secondary"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={sedangMemprosesTopup || nominalTopup < 10000}
                    onClick={prosesTopupTabungan}
                    className="sd-btn-primary"
                  >
                    {sedangMemprosesTopup ? 'Memproses...' : 'Lanjut Bayar'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: KUITANSI PEMBAYARAN RESMI
          ========================================================================= */}
      {modalKuitansiBuka && transaksiKuitansi && (
        <div className="sd-modal-backdrop sd-receipt-modal-backdrop" onClick={() => setModalKuitansiBuka(false)}>
          <div
            className="sd-modal-surface sd-receipt-modal-surface"
            style={{ maxWidth: '620px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sd-modal-header layar-saja">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Receipt size={17} style={{ color: '#16834A' }} />
                <h3 className="sd-modal-title">Kuitansi Bukti Pembayaran Resmi</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalKuitansiBuka(false)}
                className="sd-modal-close-btn"
              >
                <X size={16} />
              </button>
            </div>

            <div className="sd-modal-body sd-receipt-modal-body" style={{ maxHeight: '78vh', overflowY: 'auto' }}>
              <div className="sd-receipt-paper" id="area-kuitansi-cetak" data-print-target="kuitansi">
                {/* KOP SURAT RESMI SEKOLAH */}
                <div className="sd-receipt-kop">
                  <img
                    src="/aset/logo_sd_qita.png"
                    alt="Logo SD Qita"
                    className="sd-receipt-logo"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div className="sd-receipt-kop-info">
                    <h3 className="sd-receipt-school-name">SD QARYAH THAYYIBAH (SD QITA)</h3>
                    <div className="sd-receipt-school-tagline">
                      SEKOLAH RAMAH ANAK (WELCOMING SCHOOL) • ISLAMI • BERKARAKTER
                    </div>
                    <div className="sd-receipt-school-meta">
                      Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152<br />
                      WhatsApp: 083131555501 • Portal Administrasi Keuangan Siswa
                    </div>
                  </div>
                </div>

                <div className="sd-receipt-double-line"></div>

                {/* JUDUL DOKUMEN & NO TRANSAKSI */}
                <div className="sd-receipt-title-wrap">
                  <h4 className="sd-receipt-title">TANDA BUKTI PEMBAYARAN SAH</h4>
                  <div className="sd-receipt-num">
                    No. Transaksi: <strong>{transaksiKuitansi.nomor_transaksi || '-'}</strong>
                  </div>
                </div>

                {/* STATUS LUNAS BADGE */}
                <div className="sd-receipt-badge-wrap">
                  <div className="sd-receipt-badge-lunas">
                    <CheckCircle2 size={14} />
                    <span>STATUS: PEMBAYARAN LUNAS (TERVERIFIKASI)</span>
                  </div>
                </div>

                {/* TABEL RINCIAN PEMBAYARAN */}
                <table className="sd-receipt-table">
                  <tbody>
                    <tr>
                      <td className="sd-lbl">Nama Siswa</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val"><strong>{namaSiswa}</strong></td>
                    </tr>
                    <tr>
                      <td className="sd-lbl">No. Registrasi Siswa</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val">{nomorRegistrasiAktif}</td>
                    </tr>
                    <tr>
                      <td className="sd-lbl">Program Pendidikan</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val">{programSiswa}</td>
                    </tr>
                    <tr>
                      <td className="sd-lbl">Nama Orang Tua / Wali</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val">{namaWali}</td>
                    </tr>
                    <tr>
                      <td className="sd-lbl">Uraian Tagihan</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val">
                        <strong>
                          {transaksiKuitansi.judul_tagihan ||
                            transaksiKuitansi.keterangan ||
                            'Pembayaran Biaya Pendidikan'}
                        </strong>
                      </td>
                    </tr>
                    {transaksiKuitansi.periode_bulan && (
                      <tr>
                        <td className="sd-lbl">Periode Tagihan</td>
                        <td className="sd-sep">:</td>
                        <td className="sd-val">
                          Bulan {transaksiKuitansi.periode_bulan} / Tahun {transaksiKuitansi.periode_tahun || 2026}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td className="sd-lbl">Metode Pembayaran</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val">{ringkasMetode(transaksiKuitansi.metode_pembayaran)}</td>
                    </tr>
                    <tr>
                      <td className="sd-lbl">Waktu Pembayaran</td>
                      <td className="sd-sep">:</td>
                      <td className="sd-val">
                        {transaksiKuitansi.dibayar_pada
                          ? new Date(transaksiKuitansi.dibayar_pada).toLocaleDateString('id-ID', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            }) + ' WIB'
                          : String(transaksiKuitansi.dibuat_pada || tanggalHariIni).substring(0, 19)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* KOTAK TOTAL PEMBAYARAN */}
                <div className="sd-receipt-total-card">
                  <div className="sd-receipt-total-flex">
                    <span className="sd-receipt-total-label">TOTAL DIBAYAR</span>
                    <strong className="sd-receipt-total-num">
                      {formatRupiah(transaksiKuitansi.nominal || transaksiKuitansi.jumlah_bayar)}
                    </strong>
                  </div>
                  <div className="sd-receipt-terbilang">
                    Terbilang: <em>"{angkaKeTerbilang(transaksiKuitansi.nominal || transaksiKuitansi.jumlah_bayar)} Rupiah"</em>
                  </div>
                </div>

                {/* CATATAN LEGALITAS */}
                <div className="sd-receipt-legal-note">
                  * Dokumen ini merupakan tanda bukti pembayaran yang sah yang diterbitkan secara elektronik oleh Sistem Informasi Administrasi Keuangan SD Qita dan diakui secara resmi oleh pihak sekolah.
                </div>

                {/* AREA TANDA TANGAN */}
                <div className="sd-receipt-sign-row">
                  <div className="sd-receipt-sign-col">
                    <span className="sd-rc-title">Orang Tua / Wali Siswa,</span>
                    <div className="sd-rc-space"></div>
                    <strong className="sd-rc-name">( {namaWali} )</strong>
                  </div>

                  <div className="sd-receipt-sign-col">
                    <span className="sd-rc-title">Purwokerto, {tanggalHariIni}</span>
                    <span className="sd-rc-sub">Bagian Keuangan &amp; Administrasi,</span>
                    <div className="sd-rc-space">
                      <div className="sd-rc-stamp">SD QITA • LUNAS</div>
                    </div>
                    <strong className="sd-rc-name">( Tata Usaha SD Qita )</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="sd-modal-footer layar-saja">
              <button
                type="button"
                onClick={tanganiCetakKuitansi}
                className="sd-btn-primary"
              >
                <Printer size={15} />
                <span>Cetak / Simpan PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setModalKuitansiBuka(false)}
                className="sd-btn-secondary"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: RINCIAN TAGIHAN SISWA
          ========================================================================= */}
      {modalRincianBuka && tagihanRincian && (
        <div className="sd-modal-backdrop" onClick={() => setModalRincianBuka(false)}>
          <div
            className="sd-modal-surface"
            style={{ maxWidth: '520px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sd-modal-header">
              <h3 className="sd-modal-title">Rincian Tagihan</h3>
              <button
                type="button"
                onClick={() => setModalRincianBuka(false)}
                className="sd-modal-close-btn"
              >
                <X size={16} />
              </button>
            </div>

            <div className="sd-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#F7F9F8', borderRadius: '8px', border: '1px solid #E5EAE7' }}>
                <div>
                  <span style={{ fontSize: '0.72rem', color: '#718078', display: 'block' }}>Nama Siswa</span>
                  <strong style={{ fontSize: '0.94rem', color: '#202B25' }}>{namaSiswa}</strong>
                  <span style={{ fontSize: '0.74rem', color: '#718078', display: 'block' }}>{nomorRegistrasiAktif}</span>
                </div>
                <span className={`sd-badge-status ${tagihanRincian.status === 'Lunas' ? 'lunas' : tagihanRincian.status === 'Cicilan' ? 'cicilan' : 'belum-lunas'}`}>
                  {tagihanRincian.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Nomor Tagihan</span>
                  <strong style={{ color: '#202B25' }}>{tagihanRincian.nomor_tagihan}</strong>
                </div>
                <div>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Kategori Biaya</span>
                  <strong style={{ color: '#202B25' }}>{tagihanRincian.kategori || '-'}</strong>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Nama Komponen / Tagihan</span>
                  <strong style={{ color: '#202B25' }}>{tagihanRincian.judul_tagihan || '-'}</strong>
                </div>
                <div>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Tahun Ajaran</span>
                  <strong style={{ color: '#202B25' }}>{tagihanRincian.tahun_ajaran || tagihanRincian.tahun_ajaran_efektif || '-'}</strong>
                </div>
                <div>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Periode / Tanggal Terbit</span>
                  <strong style={{ color: '#202B25' }}>
                    {tagihanRincian.periode_bulan && tagihanRincian.periode_tahun
                      ? `Bulan ${tagihanRincian.periode_bulan}/${tagihanRincian.periode_tahun}`
                      : (tagihanRincian.tanggal_penerbitan ? String(tagihanRincian.tanggal_penerbitan).substring(0, 10) : '-')}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Jalur / Gelombang</span>
                  <strong style={{ color: '#202B25' }}>
                    {tagihanRincian.jalur_pendaftaran || dataProfil?.jalur_pendaftaran || 'Reguler'}
                    {tagihanRincian.gelombang_pendaftaran ? ` • ${tagihanRincian.gelombang_pendaftaran}` : ''}
                    {tagihanRincian.kategori_pendampingan ? ` • Kat. ${tagihanRincian.kategori_pendampingan}` : ''}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#718078', display: 'block', fontSize: '0.72rem' }}>Jatuh Tempo</span>
                  <strong style={{ color: '#202B25' }}>
                    {tagihanRincian.tanggal_jatuh_tempo ? String(tagihanRincian.tanggal_jatuh_tempo).substring(0, 10) : '-'}
                  </strong>
                </div>
              </div>

              <div style={{ padding: '12px', background: '#F7F9F8', borderRadius: '8px', border: '1px solid #E5EAE7', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.84rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#718078' }}>Nominal Tagihan</span>
                  <strong>{formatRupiah(tagihanRincian.nominal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#718078' }}>Sudah Dibayar (Terverifikasi)</span>
                  <strong style={{ color: '#16834A' }}>{formatRupiah(tagihanRincian.nominal_terbayar)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #CBD5E1', paddingTop: '6px', marginTop: '2px' }}>
                  <span style={{ color: '#202B25', fontWeight: 600 }}>Sisa Tagihan</span>
                  <strong style={{ color: '#B45309' }}>
                    {formatRupiah(Math.max(0, Number(tagihanRincian.nominal || 0) - Number(tagihanRincian.nominal_terbayar || 0)))}
                  </strong>
                </div>
              </div>

              {tagihanRincian.keterangan && (
                <div style={{ fontSize: '0.78rem', color: '#718078' }}>
                  Catatan: {tagihanRincian.keterangan}
                </div>
              )}
            </div>

            <div className="sd-modal-footer">
              {tagihanRincian.status !== 'Lunas' && (
                <button
                  type="button"
                  onClick={() => {
                    setModalRincianBuka(false);
                    bukaModalBayar(tagihanRincian);
                  }}
                  className="sd-btn-primary"
                >
                  Bayar Sekarang
                </button>
              )}
              <button
                type="button"
                onClick={() => setModalRincianBuka(false)}
                className="sd-btn-secondary"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
