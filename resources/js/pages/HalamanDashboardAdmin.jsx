// ==============================================================================
// DASHBOARD ADMINISTRASI SD QITA (PENGELOLA SISTEM INFORMASI & KEUANGAN)
// Desain Modern, Minimalis, Profesional (Biru Tua, Putih, Abu-abu Muda)
// Integrasi Penuh: React.js -> Express.js REST API -> MySQL & Midtrans
// ==============================================================================

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UserPlus,
  CalendarCheck,
  GraduationCap,
  Users,
  FileText,
  CreditCard,
  FileSpreadsheet,
  PiggyBank,
  Building2,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Printer,
  Download,
  Receipt,
  RefreshCw,
  Globe,
  Bell,
  Key,
  ShieldCheck,
  TrendingUp,
  ChevronDown,
  Phone,
  MapPin,
  Calendar,
  Award,
  Check,
  HelpCircle,
  Settings2,
} from 'lucide-react';

import '../dashboard-admin.css';
import ModulPengeluaranAdmin from '../components/ModulPengeluaranAdmin';

import {
  ambilStatistikDasborApi,
  ambilDaftarPendaftaranApi,
  tambahPendaftaranApi,
  perbaruiPendaftaranApi,
  perbaruiStatusPendaftaranApi,
  hapusPendaftaranApi,
  ambilBlobDokumenPendaftaranApi,
  ambilDaftarWawancaraApi,
  tambahJadwalWawancaraApi,
  perbaruiJadwalWawancaraApi,
  hapusJadwalWawancaraApi,
  ambilDaftarSiswaApi,
  tambahSiswaApi,
  perbaruiSiswaApi,
  hapusSiswaApi,
  ambilDaftarPenggunaApi,
  tambahPenggunaApi,
  perbaruiKataSandiPenggunaApi,
  ubahStatusPenggunaApi,
  hapusPenggunaApi,
  ambilDaftarTagihanApi,
  tambahTagihanApi,
  perbaruiTagihanApi,
  hapusTagihanApi,
  ambilDaftarTransaksiApi,
  ambilLaporanAdministrasiApi,
  ambilDataTabunganApi,
  ambilProfilSekolahAdminApi,
  perbaruiProfilSekolahAdminApi,
  ambilMasterTarifApi,
  simpanMasterTarifApi,
  resolusiTarifSiswaApi,
  tetapkanKategoriInklusiApi,
  ambilNotifikasiAdminApi,
  tandaiNotifikasiAdminDibacaApi,
  tandaiSemuaNotifikasiAdminDibacaApi,
} from '../services/layananAdmin';
export default function HalamanDashboardAdmin({ pengguna, onLogout }) {
  const navigasi = useNavigate();
  const { halaman } = useParams();

  // Validasi sesi aktif pengguna (Prioritaskan props atau localStorage)
  const sesiAktif = useMemo(() => {
    if (pengguna && (pengguna.peran === 'admin' || pengguna.nama_pengguna === 'admin')) {
      return pengguna;
    }
    try {
      const tersimpan = localStorage.getItem('sd_qita_pengguna');
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (parsed && (parsed.peran === 'admin' || parsed.nama_pengguna === 'admin')) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Gagal membaca sesi pengguna tersimpan:', e);
    }
    return null;
  }, [pengguna]);

  // Pemeriksaan Hak Akses (Role-Based Access Control)
  useEffect(() => {
    if (!sesiAktif) {
      // Jika belum login, redirect ke /login
      navigasi('/login', { replace: true });
    } else if (sesiAktif.peran !== 'admin') {
      // Jika pengguna adalah siswa/wali, alihkan ke Portal Siswa
      navigasi('/siswa/dashboard', { replace: true });
    }
  }, [sesiAktif, navigasi]);

  // Sinkronisasi Tab dengan Rute URL (/admin/:halaman)
  const tabAktif = useMemo(() => {
    const listTabValid = [
      'dashboard',
      'pendaftaran',
      'wawancara',
      'siswa',
      'pengguna',
      'tagihan',
      'master-tarif',
      'transaksi',
      'pengeluaran',
      'laporan',
      'tabungan',
      'profil-sekolah',
    ];
    if (halaman && listTabValid.includes(halaman)) {
      return halaman;
    }
    return 'dashboard';
  }, [halaman]);

  const pindahMenu = (targetMenu) => {
    if (targetMenu === 'dashboard') {
      navigasi('/admin/dashboard');
    } else {
      navigasi(`/admin/${targetMenu}`);
    }
    setMobileMenuOpen(false);
  };

  // State UI & Navigasi
  const [sidebarMinimized, setSidebarMinimized] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownAkunBuka, setDropdownAkunBuka] = useState(false);
  const [notifBuka, setNotifBuka] = useState(false);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanNotif, setPesanNotif] = useState({ tipe: '', pesan: '' });

  // State Data Tiap Modul
  const [dataDasbor, setDataDasbor] = useState(null);
  const [daftarPendaftaran, setDaftarPendaftaran] = useState([]);
  const [daftarWawancara, setDaftarWawancara] = useState([]);
  const [daftarSiswa, setDaftarSiswa] = useState([]);
  const [daftarPengguna, setDaftarPengguna] = useState([]);
  const [daftarTagihan, setDaftarTagihan] = useState([]);
  const [daftarTransaksi, setDaftarTransaksi] = useState([]);
  const [dataLaporan, setDataLaporan] = useState({ ringkasan: {}, rincian: [] });
  const [dataTabungan, setDataTabungan] = useState({ ringkasan: {}, daftar_siswa: [], riwayat_mutasi: [] });
  const [dataProfilSekolah, setDataProfilSekolah] = useState({
    nama_sekolah: 'SD Qaryah Thayyibah Purwokerto',
    npsn: '20260101',
    akreditasi: 'A (Unggul)',
    visi: '',
    misi: '',
    sejarah_singkat: '',
    alamat_lengkap: '',
    nomor_telepon: '',
    email_resmi: '',
    nama_kepala_sekolah: '',
    sambutan_kepala_sekolah: '',
    foto_kepala_sekolah: '',
  });

  // State Pencarian & Filter Tiap Modul
  const [filterPendaftaran, setFilterPendaftaran] = useState({ cari: '', status: '', program: '' });
  const [filterWawancara, setFilterWawancara] = useState({ cari: '', status: '', hasil: '', tanggal: '' });
  const [ringkasanWawancara, setRingkasanWawancara] = useState({
    total: 0,
    menunggu_jadwal: 0,
    dijadwalkan: 0,
    selesai: 0,
    dibatalkan: 0,
    lolos: 0,
    pertimbangan: 0,
    tidak_lolos: 0,
  });
  const [menungguJadwalList, setMenungguJadwalList] = useState([]);
  const [daftarPendaftarWawancara, setDaftarPendaftarWawancara] = useState([]);
  const [tampilanSubWawancara, setTampilanSubWawancara] = useState('semua'); // 'semua' | 'menunggu'
  const [filterSiswa, setFilterSiswa] = useState({ cari: '', kelas: '', status: '' });
  const [filterPengguna, setFilterPengguna] = useState({ cari: '', peran: '' });
  const [ringkasanPengguna, setRingkasanPengguna] = useState({ total: 0, admin: 0, siswa: 0, belum_dibuat: 0, diterima: 0 });
  const [daftarBelumPunyaAkun, setDaftarBelumPunyaAkun] = useState([]);
  const [filterTagihan, setFilterTagihan] = useState({
    cari: '',
    kategori: '',
    status: '',
    tahun: 2026,
    tanggal_mulai: '',
    tanggal_akhir: '',
    tipe_tanggal: 'jatuh_tempo',
  });
  const [filterTransaksi, setFilterTransaksi] = useState({ cari: '', status: '', metode: '' });
  const [filterLaporan, setFilterLaporan] = useState({
    tipe_periode: 'tahunan',
    tanggal: new Date().toISOString().slice(0, 10),
    bulan: '',
    tahun: new Date().getFullYear(),
    tanggal_mulai: '',
    tanggal_akhir: '',
    jenis_tagihan: '',
    status: '',
  });
  const [bulanBandingHover, setBulanBandingHover] = useState(null);
  const [cariTabungan, setCariTabungan] = useState('');
  const [subTabTabungan, setSubTabTabungan] = useState('saldo'); // 'saldo' | 'mutasi'
  const [daftarNotifikasiAdmin, setDaftarNotifikasiAdmin] = useState([]);
  const [jumlahNotifBelumDibaca, setJumlahNotifBelumDibaca] = useState(0);

  // State Modal Form & Aksi
  const [modalBuka, setModalBuka] = useState(null); // 'tambah_pendaftaran', 'edit_pendaftaran', 'status_pendaftaran', etc.
  const [dataForm, setDataForm] = useState({});
  const [modalHapus, setModalHapus] = useState({ buka: false, tipe: '', id: null, judul: '' });
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [pratinjauDokPpdb, setPratinjauDokPpdb] = useState(null);
  const latestTabReqRef = useRef(0);

  const bukaDokumenPpdb = async (idPendaftar, jenis, judul) => {
    setPratinjauDokPpdb({ judul, loading: true, url: null, mime: '' });
    const res = await ambilBlobDokumenPendaftaranApi(idPendaftar, jenis);
    if (res.sukses) {
      setPratinjauDokPpdb({ judul, loading: false, url: res.url, mime: res.mime });
    } else {
      setPratinjauDokPpdb(null);
      tampilkanNotif('error', res.pesan || 'Dokumen tidak tersedia.');
    }
  };

  const tutupDokumenPpdb = () => {
    if (pratinjauDokPpdb?.url) {
      URL.revokeObjectURL(pratinjauDokPpdb.url);
    }
    setPratinjauDokPpdb(null);
  };

  // State Master Tarif & Tarif Siswa (untuk modal Terbitkan Tagihan)
  const [masterTarifList, setMasterTarifList] = useState([]);
  const [resolusiTarif, setResolusiTarif] = useState(null); // null | { ditemukan, siap_terbit, siswa, master_tarif, komponen_tersedia, alasan_blokir }
  const [sedangResolusiTarif, setSedangResolusiTarif] = useState(false);
  const [komponenDipilih, setKomponenDipilih] = useState('');
  const [cariSiswaTagihan, setCariSiswaTagihan] = useState('');
  const [dropdownSiswaBuka, setDropdownSiswaBuka] = useState(false);
  const [filterMasterTarif, setFilterMasterTarif] = useState({ tahun_ajaran: '2027/2028', gelombang_pendaftaran: '' });
  const [tarifPilihan, setTarifPilihan] = useState({
    tahun_ajaran: '2027/2028',
    jalur_pendaftaran: 'Reguler',
    gelombang_pendaftaran: 'Gelombang 1',
    kategori_pendampingan: 'A',
  });
  const [tarifForm, setTarifForm] = useState({
    spp_bulanan: '',
    pilihan_skema_a: '',
    pilihan_skema_b: '',
    pilihan_skema_c: '',
    pengembangan_sarpras: '',
    operasional_pembelajaran_sdm: '',
    kegiatan_penunjang: '',
    seragam_putra: '',
    seragam_putri: '',
    catatan: '',
    status_konfigurasi: 'Belum Dikonfigurasi',
  });
  const [sedangSimpanTarif, setSedangSimpanTarif] = useState(false);

  // Memuat notifikasi admin dari MySQL
  const muatNotifikasiAdmin = async () => {
    try {
      const res = await ambilNotifikasiAdminApi();
      if (res.sukses) {
        setDaftarNotifikasiAdmin(res.data || []);
        setJumlahNotifBelumDibaca(Number(res.unread_count || 0));
      }
    } catch (e) {
      // Abaikan error jaringan latar belakang
    }
  };

  const tanganiBacaNotifikasi = async (notif) => {
    if (!notif.sudah_dibaca) {
      const res = await tandaiNotifikasiAdminDibacaApi(notif.id);
      if (res.sukses) {
        setDaftarNotifikasiAdmin((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, sudah_dibaca: true } : n))
        );
        setJumlahNotifBelumDibaca(Number(res.unread_count ?? 0));
      }
    }
  };

  const tanganiBacaSemuaNotifikasi = async () => {
    const res = await tandaiSemuaNotifikasiAdminDibacaApi();
    if (res.sukses) {
      setDaftarNotifikasiAdmin((prev) => prev.map((n) => ({ ...n, sudah_dibaca: true })));
      setJumlahNotifBelumDibaca(0);
    }
  };

  // Auto-polling notifikasi & sinkronisasi tab aktif setiap 15 detik + saat fokus
  useEffect(() => {
    muatNotifikasiAdmin();
    const segarkanLatar = () => {
      muatNotifikasiAdmin();
      if (tabAktif === 'dashboard') {
        ambilStatistikDasborApi().then((r) => r.sukses && setDataDasbor(r.data));
      } else if (tabAktif === 'transaksi') {
        ambilDaftarTransaksiApi(filterTransaksi).then((r) => r.sukses && setDaftarTransaksi(r.data || []));
      } else if (tabAktif === 'tabungan') {
        ambilDataTabunganApi({ cari: cariTabungan }).then((r) => r.sukses && setDataTabungan(r.data || { ringkasan: {}, daftar_siswa: [], riwayat_mutasi: [] }));
      } else if (tabAktif === 'laporan') {
        ambilLaporanAdministrasiApi(filterLaporan).then((r) => r.sukses && setDataLaporan(r.data || { ringkasan: {}, rincian: [] }));
      }
    };
    const onFokus = () => {
      if (document.visibilityState === 'visible') segarkanLatar();
    };
    window.addEventListener('focus', segarkanLatar);
    document.addEventListener('visibilitychange', onFokus);
    const timer = setInterval(segarkanLatar, 15000);
    return () => {
      window.removeEventListener('focus', segarkanLatar);
      document.removeEventListener('visibilitychange', onFokus);
      clearInterval(timer);
    };
  }, [tabAktif, filterTransaksi, filterLaporan, cariTabungan]);

  // Helper Notifikasi Toast
  const tampilkanNotif = (tipe, pesan) => {
    setPesanNotif({ tipe, pesan });
    setTimeout(() => setPesanNotif({ tipe: '', pesan: '' }), 4000);
  };

  // Helper Format Rupiah
  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(Number(angka || 0));
  };

  // Helper Tanggal Indonesia
  const formatTanggalIndo = (tanggalString) => {
    if (!tanggalString) return '-';
    try {
      const d = new Date(tanggalString);
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(d);
    } catch (e) {
      return String(tanggalString);
    }
  };

  // =========================================================================
  // PEMUATAN DATA UTAMA BERDASARKAN TAB AKTIF
  // =========================================================================
  const muatDataTab = async () => {
    const reqId = ++latestTabReqRef.current;
    setSedangMemuat(true);
    try {
      if (tabAktif === 'dashboard') {
        const res = await ambilStatistikDasborApi();
        if (reqId !== latestTabReqRef.current) return;
        if (res.sukses) setDataDasbor(res.data);
      } else if (tabAktif === 'pendaftaran') {
        const res = await ambilDaftarPendaftaranApi(filterPendaftaran);
        if (reqId !== latestTabReqRef.current) return;
        if (res.sukses) {
          setDaftarPendaftaran(res.data || []);
          setDaftarPendaftarWawancara(res.data || []);
        }
      } else if (tabAktif === 'wawancara') {
        const res = await ambilDaftarWawancaraApi(filterWawancara);
        if (reqId !== latestTabReqRef.current) return;
        if (res.sukses) {
          setDaftarWawancara(res.data || []);
          if (res.ringkasan_status) {
            setRingkasanWawancara(res.ringkasan_status);
          }
          if (res.menunggu_jadwal) {
            setMenungguJadwalList(res.menunggu_jadwal || []);
          }
          if (res.daftar_pendaftar) {
            setDaftarPendaftarWawancara(res.daftar_pendaftar || []);
          }
        }
      } else if (tabAktif === 'siswa') {
        const res = await ambilDaftarSiswaApi(filterSiswa);
        if (reqId !== latestTabReqRef.current) return;
        if (res.sukses) setDaftarSiswa(res.data || []);
      } else if (tabAktif === 'pengguna') {
        const res = await ambilDaftarPenggunaApi(filterPengguna);
        if (reqId !== latestTabReqRef.current) return;
        if (res.sukses) {
          setDaftarPengguna(res.data || []);
          if (res.ringkasan) setRingkasanPengguna(res.ringkasan);
          if (res.daftar_belum_punya_akun) setDaftarBelumPunyaAkun(res.daftar_belum_punya_akun);
        }
      } else if (tabAktif === 'tagihan') {
        const [res, resSiswa] = await Promise.all([
          ambilDaftarTagihanApi(filterTagihan),
          ambilDaftarSiswaApi({}),
        ]);
        if (res.sukses) setDaftarTagihan(res.data || []);
        if (resSiswa.sukses) setDaftarSiswa(resSiswa.data || []);
      } else if (tabAktif === 'transaksi') {
        const res = await ambilDaftarTransaksiApi(filterTransaksi);
        if (res.sukses) setDaftarTransaksi(res.data || []);
      } else if (tabAktif === 'laporan') {
        const res = await ambilLaporanAdministrasiApi(filterLaporan);
        if (res.sukses) setDataLaporan(res.data || { ringkasan: {}, rincian: [] });
      } else if (tabAktif === 'tabungan') {
        const res = await ambilDataTabunganApi({ cari: cariTabungan });
        if (res.sukses) setDataTabungan(res.data || { ringkasan: {}, daftar_siswa: [], riwayat_mutasi: [] });
      } else if (tabAktif === 'profil-sekolah') {
        const res = await ambilProfilSekolahAdminApi();
        if (res.sukses && res.data) setDataProfilSekolah(res.data);
      } else if (tabAktif === 'master-tarif') {
        const resTarif = await ambilMasterTarifApi({});
        if (resTarif.sukses) setMasterTarifList(resTarif.data || []);
      }
    } catch (err) {
      console.error('Kendala saat memuat data modul:', err);
      tampilkanNotif('error', 'Gagal memuat data dari server.');
    } finally {
      if (reqId === latestTabReqRef.current) {
        setSedangMemuat(false);
      }
    }
  };

  // Sinkronkan form input satu per satu setiap kali masterTarifList atau pilihan kombinasi berubah
  useEffect(() => {
    const cocok = masterTarifList.find(
      (r) =>
        r.tahun_ajaran === tarifPilihan.tahun_ajaran &&
        r.jalur_pendaftaran === tarifPilihan.jalur_pendaftaran &&
        r.gelombang_pendaftaran === tarifPilihan.gelombang_pendaftaran &&
        (tarifPilihan.jalur_pendaftaran === 'Reguler'
          ? !r.kategori_pendampingan
          : r.kategori_pendampingan === tarifPilihan.kategori_pendampingan)
    );
    setTarifForm({
      spp_bulanan: cocok?.spp_bulanan ?? '',
      pilihan_skema_a: cocok?.pilihan_skema_a ?? '',
      pilihan_skema_b: cocok?.pilihan_skema_b ?? '',
      pilihan_skema_c: cocok?.pilihan_skema_c ?? '',
      pengembangan_sarpras: cocok?.pengembangan_sarpras ?? '',
      operasional_pembelajaran_sdm: cocok?.operasional_pembelajaran_sdm ?? '',
      kegiatan_penunjang: cocok?.kegiatan_penunjang ?? '',
      seragam_putra: cocok?.seragam_putra ?? '',
      seragam_putri: cocok?.seragam_putri ?? '',
      catatan: cocok?.catatan || '',
      status_konfigurasi: cocok?.status_konfigurasi || 'Belum Dikonfigurasi',
      diperbarui_oleh: cocok?.diperbarui_oleh || '',
    });
  }, [masterTarifList, tarifPilihan]);

  useEffect(() => {
    const timer = setTimeout(() => {
      muatDataTab();
    }, 120);
    return () => clearTimeout(timer);
  }, [
    tabAktif,
    filterPendaftaran,
    filterWawancara,
    filterSiswa,
    filterPengguna,
    filterTagihan,
    filterTransaksi,
    filterLaporan,
    cariTabungan,
    filterMasterTarif,
    tarifPilihan.tahun_ajaran,
  ]);

  // Handler Logout
  const tanganiLogout = () => {
    localStorage.removeItem('sd_qita_token');
    localStorage.removeItem('sd_qita_pengguna');
    if (onLogout) onLogout();
    navigasi('/login', { replace: true });
  };

  // =========================================================================
  // HANDLER AKSI CRUD (MODUL ADMINISTRASI)
  // =========================================================================

  // 1. Pendaftaran
  const simpanPendaftaran = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      let res;
      if (modalBuka === 'edit_pendaftaran') {
        res = await perbaruiPendaftaranApi(dataForm.id, dataForm);
      } else if (modalBuka === 'status_pendaftaran') {
        res = await perbaruiStatusPendaftaranApi(dataForm.id, dataForm.status_pendaftaran, dataForm.catatan_admin);
      } else {
        res = await tambahPendaftaranApi(dataForm);
      }
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan);
        setModalBuka(null);
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan data.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kesalahan jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // 2. Wawancara
  const simpanWawancara = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      let res;
      if (modalBuka === 'edit_wawancara' || modalBuka === 'hasil_wawancara') {
        res = await perbaruiJadwalWawancaraApi(dataForm.id, dataForm);
      } else {
        res = await tambahJadwalWawancaraApi(dataForm);
      }
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan);
        setModalBuka(null);
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan data wawancara.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // 3. Siswa
  const simpanSiswa = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      let res;
      if (modalBuka === 'edit_siswa') {
        res = await perbaruiSiswaApi(dataForm.id, dataForm);
      } else {
        res = await tambahSiswaApi(dataForm);
      }
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan);
        setModalBuka(null);
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan data siswa.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // 4. Pengguna
  const tanganiUbahStatusPengguna = async (item) => {
    const statusBaru = item.status_aktif ? 0 : 1;
    setSedangSimpan(true);
    try {
      const res = await ubahStatusPenggunaApi(item.id, statusBaru);
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Status pengguna berhasil diperbarui.');
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal mengubah status pengguna.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  const simpanPengguna = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      let res;
      if (modalBuka === 'sandi_pengguna') {
        res = await perbaruiKataSandiPenggunaApi(dataForm.id, dataForm.kata_sandi_baru, dataForm.peran);
      } else {
        res = await tambahPenggunaApi(dataForm);
      }
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan);
        setModalBuka(null);
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan akun pengguna.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // 5. Tagihan
  const cekTarifSiswa = async (noRegOverride = null, tahunOverride = null) => {
    const noReg = (noRegOverride ?? dataForm.nomor_registrasi ?? '').trim();
    const ta = tahunOverride ?? dataForm.tahun_ajaran ?? '2027/2028';
    if (!noReg) {
      tampilkanNotif('error', 'Pilih siswa atau masukkan No. Registrasi terlebih dahulu.');
      return;
    }
    setSedangResolusiTarif(true);
    setResolusiTarif(null);
    setKomponenDipilih('');
    try {
      const res = await resolusiTarifSiswaApi(noReg, ta);
      setResolusiTarif(res);
    } catch (e) {
      tampilkanNotif('error', 'Gagal mengambil data tarif siswa.');
    } finally {
      setSedangResolusiTarif(false);
    }
  };

  const simpanTagihan = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      let res;
      if (modalBuka === 'edit_tagihan') {
        res = await perbaruiTagihanApi(dataForm.id, dataForm);
      } else {
        // Pastikan komponen_biaya & tahun_ajaran ikut dikirim
        const payload = {
          ...dataForm,
          komponen_biaya: komponenDipilih,
          tahun_ajaran: dataForm.tahun_ajaran || '2027/2028',
        };
        res = await tambahTagihanApi(payload);
      }
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan);
        setModalBuka(null);
        setResolusiTarif(null);
        setKomponenDipilih('');
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan tagihan.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // 5b. Master Tarif & Kategori Inklusi
  const simpanMasterTarifLangsung = async (e) => {
    e.preventDefault();
    setSedangSimpanTarif(true);
    try {
      const payload = {
        ...tarifPilihan,
        ...tarifForm,
        kategori_pendampingan: tarifPilihan.jalur_pendaftaran === 'Inklusi' ? tarifPilihan.kategori_pendampingan : null,
      };
      const res = await simpanMasterTarifApi(payload);
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Master tarif berhasil disimpan ke database.');
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan master tarif.');
      }
    } catch (err) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpanTarif(false);
    }
  };

  const simpanMasterTarif = async (e) => {
    e.preventDefault();
    setSedangSimpanTarif(true);
    try {
      const payload = {
        ...dataForm,
        tahun_ajaran: String(dataForm.tahun_ajaran || '').trim(),
        kategori_pendampingan: dataForm.jalur_pendaftaran === 'Inklusi' ? (dataForm.kategori_pendampingan || 'A') : null,
      };
      const res = await simpanMasterTarifApi(payload);
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Master tarif berhasil disimpan ke database.');
        setTarifPilihan({
          tahun_ajaran: payload.tahun_ajaran,
          jalur_pendaftaran: payload.jalur_pendaftaran,
          gelombang_pendaftaran: payload.gelombang_pendaftaran,
          kategori_pendampingan: payload.kategori_pendampingan || 'A',
        });
        setModalBuka(null);
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan master tarif.');
      }
    } catch (err) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpanTarif(false);
    }
  };

  const simpanKategoriInklusi = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      const res = await tetapkanKategoriInklusiApi(dataForm);
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Kategori pendampingan Inklusi berhasil ditetapkan.');
        setModalBuka(null);
        muatDataTab();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menetapkan kategori Inklusi.');
      }
    } catch (err) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // 6. Profil Sekolah
  const simpanProfilSekolah = async (e) => {
    e.preventDefault();
    setSedangSimpan(true);
    try {
      const res = await perbaruiProfilSekolahAdminApi(dataProfilSekolah);
      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Profil sekolah berhasil disimpan.');
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan profil sekolah.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // Handler Konfirmasi Eksekusi Hapus Data
  const eksekusiHapus = async () => {
    if (!modalHapus.id) return;
    setSedangSimpan(true);
    try {
      let res;
      if (modalHapus.tipe === 'pendaftaran') res = await hapusPendaftaranApi(modalHapus.id);
      else if (modalHapus.tipe === 'wawancara') res = await hapusJadwalWawancaraApi(modalHapus.id);
      else if (modalHapus.tipe === 'siswa') res = await hapusSiswaApi(modalHapus.id);
      else if (modalHapus.tipe === 'pengguna') res = await hapusPenggunaApi(modalHapus.id, modalHapus.peran);
      else if (modalHapus.tipe === 'tagihan') res = await hapusTagihanApi(modalHapus.id);

      if (res && res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Data berhasil dihapus.');
        setModalHapus({ buka: false, tipe: '', id: null, judul: '' });
        muatDataTab();
      } else {
        tampilkanNotif('error', res?.pesan || 'Gagal menghapus data.');
      }
    } catch (e) {
      tampilkanNotif('error', 'Terjadi kendala jaringan saat menghapus.');
    } finally {
      setSedangSimpan(false);
    }
  };

  // Handler Ekspor Laporan ke Format CSV
  const eksporLaporanCsv = () => {
    if (!dataLaporan.rincian || dataLaporan.rincian.length === 0) {
      tampilkanNotif('error', 'Tidak ada data laporan untuk diekspor.');
      return;
    }
    const header = ['No', 'No Transaksi', 'No Tagihan', 'Nama Siswa', 'Kelas', 'Kategori', 'Nominal', 'Metode', 'Status', 'Tanggal'];
    const baris = dataLaporan.rincian.map((item, index) => [
      index + 1,
      `"${item.nomor_transaksi || ''}"`,
      `"${item.nomor_tagihan || ''}"`,
      `"${item.nama_siswa || ''}"`,
      `"${item.kelas || ''}"`,
      `"${item.kategori_tagihan || ''}"`,
      item.nominal || 0,
      `"${item.metode_pembayaran || ''}"`,
      `"${item.status_transaksi || ''}"`,
      `"${formatTanggalIndo(item.dibuat_pada)}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [header.join(','), ...baris.map((b) => b.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Pembayaran_SD_Qita_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    tampilkanNotif('sukses', 'Berkas CSV laporan berhasil diunduh.');
  };

  // Handler Cetak / Unduh PDF Laporan Keuangan Terpadu
  const cetakLaporanKeuanganPdf = () => {
    const rk = dataLaporan?.ringkasan_keuangan;
    if (!rk) {
      window.print();
      return;
    }
    const w = window.open('', '_blank', 'width=960,height=720');
    if (!w) {
      tampilkanNotif('error', 'Popup diblokir browser. Izinkan popup untuk mencetak PDF.');
      return;
    }

    const barisSumber = (rk.rincian_sumber_pemasukan || [])
      .map(
        (s) => `
      <tr>
        <td>${s.sumber}</td>
        <td style="text-align:center">${s.jumlah_transaksi}</td>
        <td style="text-align:right;font-weight:600;color:#16A34A">${formatRupiah(s.total_nominal)}</td>
      </tr>`
      )
      .join('');

    const barisKat = (rk.rekap_kategori_pengeluaran || [])
      .map(
        (k) => `
      <tr>
        <td>${k.nama_kategori}</td>
        <td style="text-align:center">${k.jumlah_transaksi}</td>
        <td style="text-align:center">${k.persentase}%</td>
        <td style="text-align:right;font-weight:600;color:#DC2626">${formatRupiah(k.total_nominal)}</td>
      </tr>`
      )
      .join('');

    w.document.write(`<!doctype html>
<html>
<head>
  <title>Laporan Keuangan Sekolah - SD Qita Purwokerto</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0F172A; margin: 28px; font-size: 12px; }
    .header { border-bottom: 2px solid #166534; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { margin: 0; font-size: 18px; color: #166534; }
    h2 { margin: 4px 0 0; font-size: 14px; color: #1E293B; }
    .meta { font-size: 11px; color: #475569; text-align: right; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
    .card { border: 1px solid #CBD5E1; border-radius: 6px; padding: 10px 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 16px; }
    th, td { border: 1px solid #CBD5E1; padding: 7px 8px; text-align: left; }
    th { background: #F0FDF4; color: #166534; font-weight: 700; }
    .note { font-size: 11px; color: #64748B; font-style: italic; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>SD QITA PURWOKERTO</h1>
      <h2>Laporan Keuangan Sekolah (Pemasukan & Pengeluaran)</h2>
    </div>
    <div class="meta">
      <div><strong>Periode:</strong> ${rk.periode_label}</div>
      <div><strong>Tanggal Pembuatan:</strong> ${rk.tanggal_pembuatan}</div>
    </div>
  </div>
  <div class="grid">
    <div class="card"><div>Total Pemasukan</div><strong style="font-size:15px;color:#16A34A">${formatRupiah(rk.total_pemasukan)}</strong></div>
    <div class="card"><div>Total Pengeluaran</div><strong style="font-size:15px;color:#DC2626">${formatRupiah(rk.total_pengeluaran)}</strong></div>
    <div class="card"><div>Selisih Pemasukan & Pengeluaran</div><strong style="font-size:15px;color:${rk.selisih >= 0 ? '#166534' : '#DC2626'}">${formatRupiah(rk.selisih)}</strong></div>
  </div>
  <strong>Rincian Pemasukan Berdasarkan Sumber</strong>
  <table>
    <thead><tr><th>Sumber Pemasukan</th><th style="text-align:center">Jumlah Transaksi</th><th style="text-align:right">Total Nominal</th></tr></thead>
    <tbody>${barisSumber}</tbody>
  </table>
  <strong>Rincian Pengeluaran Berdasarkan Kategori</strong>
  <table>
    <thead><tr><th>Kategori Pengeluaran</th><th style="text-align:center">Jumlah Transaksi</th><th style="text-align:center">Porsi</th><th style="text-align:right">Total Nominal</th></tr></thead>
    <tbody>${barisKat || '<tr><td colspan="4" style="text-align:center">Tidak ada pengeluaran pada periode ini.</td></tr>'}</tbody>
  </table>
  <div class="note">Catatan: Selisih merupakan hasil rekap transaksi tercatat dan bukan saldo kas atau rekening bank yang telah direkonsiliasi.</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    w.document.close();
  };

  // Handler Ekspor Excel Laporan Keuangan Terpadu
  const eksporLaporanKeuanganExcel = () => {
    const rk = dataLaporan?.ringkasan_keuangan;
    if (!rk) {
      eksporLaporanCsv();
      return;
    }
    const barisSumber = (rk.rincian_sumber_pemasukan || [])
      .map((s) => `<tr><td>${s.sumber}</td><td>${s.jumlah_transaksi}</td><td>${s.total_nominal}</td></tr>`)
      .join('');
    const barisKat = (rk.rekap_kategori_pengeluaran || [])
      .map((k) => `<tr><td>${k.nama_kategori}</td><td>${k.jumlah_transaksi} (${k.persentase}%)</td><td>${k.total_nominal}</td></tr>`)
      .join('');

    const htmlExcel = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <tr><th colspan="3" style="font-size:14pt;background:#166534;color:#FFFFFF">SD QITA PURWOKERTO - LAPORAN KEUANGAN SEKOLAH</th></tr>
          <tr><td><strong>Periode:</strong> ${rk.periode_label}</td><td colspan="2"><strong>Tanggal Pembuatan:</strong> ${rk.tanggal_pembuatan}</td></tr>
          <tr><th>Total Pemasukan</th><th>Total Pengeluaran</th><th>Selisih (Pemasukan - Pengeluaran)</th></tr>
          <tr><td>${rk.total_pemasukan}</td><td>${rk.total_pengeluaran}</td><td>${rk.selisih}</td></tr>
          <tr><td colspan="3"></td></tr>
          <tr><th colspan="3" style="background:#F0FDF4">RINCIAN PEMASUKAN BERDASARKAN SUMBER</th></tr>
          <tr><th>Sumber</th><th>Jumlah Transaksi</th><th>Total (Rp)</th></tr>
          ${barisSumber}
          <tr><td colspan="3"></td></tr>
          <tr><th colspan="3" style="background:#FEF2F2">RINCIAN PENGELUARAN BERDASARKAN KATEGORI</th></tr>
          <tr><th>Kategori</th><th>Jumlah Transaksi</th><th>Total (Rp)</th></tr>
          ${barisKat}
        </table>
      </body>
      </html>`;

    const blob = new Blob([htmlExcel], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Keuangan_SD_Qita_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    tampilkanNotif('sukses', 'File Excel laporan keuangan berhasil diunduh.');
  };

  // =========================================================================
  // DEFINISI MENU SIDEBAR ADMIN (11 MENU LENGKAP)
  // =========================================================================
  const daftarMenuSidebar = [
    { id: 'dashboard', label: 'Dashboard', ikon: LayoutDashboard },
    { id: 'pendaftaran', label: 'Pendaftaran Siswa Baru', ikon: UserPlus, badge: dataDasbor?.kartu_statistik?.total_pendaftar?.jumlah },
    { id: 'wawancara', label: 'Wawancara', ikon: CalendarCheck },
    { id: 'siswa', label: 'Data Siswa', ikon: GraduationCap },
    { id: 'pengguna', label: 'Pengguna', ikon: Users },
    { id: 'tagihan', label: 'Tagihan', ikon: FileText, badge: dataDasbor?.kartu_statistik?.tagihan_aktif?.jumlah },
    { id: 'master-tarif', label: 'Master Tarif', ikon: Settings2 },
    { id: 'transaksi', label: 'Transaksi Pembayaran', ikon: CreditCard },
    { id: 'pengeluaran', label: 'Pengeluaran', ikon: Receipt },
    { id: 'laporan', label: 'Laporan Admin', ikon: FileSpreadsheet },
    { id: 'tabungan', label: 'Tabungan', ikon: PiggyBank },
    { id: 'profil-sekolah', label: 'Profil Sekolah', ikon: Building2 },
  ];

  if (!sesiAktif || sesiAktif.peran !== 'admin') {
    return null;
  }

  return (
    <div className="sd-admin-layout">
      {/* =========================================================================
          TOAST NOTIFIKASI SISTEM
          ========================================================================= */}
      {pesanNotif.pesan && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '24px',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 18px',
            borderRadius: '10px',
            background: pesanNotif.tipe === 'sukses' ? '#166534' : '#991B1B',
            color: '#FFFFFF',
            fontSize: '0.85rem',
            fontWeight: 600,
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            animation: 'adminModalIn 0.25s ease-out',
          }}
        >
          {pesanNotif.tipe === 'sukses' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{pesanNotif.pesan}</span>
          <button
            type="button"
            onClick={() => setPesanNotif({ tipe: '', pesan: '' })}
            style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', marginLeft: '6px' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* =========================================================================
          1. SIDEBAR NAVIGASI ADMIN
          ========================================================================= */}
      <aside className={`sd-admin-sidebar ${sidebarMinimized ? 'minimized' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sd-admin-brand">
          <Link to="/admin/dashboard" className="sd-admin-logo-link">
            <div className="sd-admin-logo-box">Q</div>
            {!sidebarMinimized && (
              <div className="sd-admin-brand-info">
                <span className="sd-admin-brand-title">SD Qita Purwokerto</span>
                <span className="sd-admin-brand-badge">Admin Portal</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarMinimized(!sidebarMinimized)}
            className="sd-admin-toggle-sidebar-btn"
            title={sidebarMinimized ? 'Perbesar Sidebar' : 'Perkecil Sidebar'}
          >
            {sidebarMinimized ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Menu Items List */}
        <div className="sd-admin-menu">
          {!sidebarMinimized && <div className="sd-admin-menu-label">Menu Administrasi</div>}
          {daftarMenuSidebar.map((menu) => {
            const Ikon = menu.ikon;
            const aktif = tabAktif === menu.id;
            return (
              <button
                key={menu.id}
                type="button"
                onClick={() => pindahMenu(menu.id)}
                className={`sd-admin-nav-item ${aktif ? 'active' : ''}`}
                title={sidebarMinimized ? menu.label : ''}
              >
                <Ikon className="menu-icon" />
                {!sidebarMinimized && (
                  <>
                    <span>{menu.label}</span>
                    {menu.badge > 0 && <span className="menu-badge">{menu.badge}</span>}
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer (Logout Menu 11) */}
        <div className="sd-admin-sidebar-footer">
          <button type="button" onClick={tanganiLogout} className="sd-admin-logout-btn" title="Keluar dari sesi Admin">
            <LogOut size={16} />
            {!sidebarMinimized && <span>Keluar (Logout)</span>}
          </button>
        </div>
      </aside>

      {/* Backdrop Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.5)',
            zIndex: 999,
          }}
        />
      )}

      {/* =========================================================================
          2. WRAPPER UTAMA KONTEN & TOPBAR
          ========================================================================= */}
      <div className={`sd-admin-main-wrap ${sidebarMinimized ? 'sidebar-minimized' : ''}`}>
        {/* TOPBAR ADMIN */}
        <header className="sd-admin-topbar">
          <div className="sd-admin-topbar-left">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sd-admin-topbar-mobile-btn"
            >
              <Menu size={20} />
            </button>

            <div className="sd-admin-page-breadcrumb">
              <span>Admin</span>
              <span>/</span>
              <strong>
                {daftarMenuSidebar.find((m) => m.id === tabAktif)?.label || 'Dashboard Utama'}
              </strong>
            </div>
          </div>

          <div className="sd-admin-topbar-right">
            {/* Informasi Tanggal */}
            <div className="sd-admin-date-box sd-no-print">
              <Calendar size={14} />
              <span>
                {new Intl.DateTimeFormat('id-ID', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                }).format(new Date())}
              </span>
            </div>

            {/* Tombol Notifikasi */}
            <div style={{ position: 'relative' }} className="sd-no-print">
              <button
                type="button"
                onClick={() => {
                  const next = !notifBuka;
                  setNotifBuka(next);
                  if (next) muatNotifikasiAdmin();
                }}
                className="sd-admin-notif-btn"
                title="Notifikasi Sistem"
              >
                <Bell size={17} />
                {jumlahNotifBelumDibaca > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      minWidth: '18px',
                      height: '18px',
                      padding: '0 4px',
                      borderRadius: '999px',
                      background: '#DC2626',
                      color: '#FFFFFF',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #FFFFFF',
                    }}
                  >
                    {jumlahNotifBelumDibaca > 99 ? '99+' : jumlahNotifBelumDibaca}
                  </span>
                )}
              </button>

              {notifBuka && (
                <div className="sd-admin-dropdown" style={{ width: '340px', padding: '12px', maxHeight: '420px', overflowY: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>
                      Notifikasi Pembayaran {jumlahNotifBelumDibaca > 0 ? `(${jumlahNotifBelumDibaca})` : ''}
                    </span>
                    {jumlahNotifBelumDibaca > 0 && (
                      <button
                        type="button"
                        onClick={tanganiBacaSemuaNotifikasi}
                        style={{ background: 'none', border: 'none', color: '#16834A', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Tandai semua dibaca
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {daftarNotifikasiAdmin.length > 0 ? (
                      daftarNotifikasiAdmin.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => tanganiBacaNotifikasi(n)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            background: n.sudah_dibaca ? '#FFFFFF' : '#F0FDF4',
                            border: n.sudah_dibaca ? '1px solid #F1F5F9' : '1px solid #BBF7D0',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                            <strong style={{ color: n.tipe === 'pembayaran_gagal' ? '#DC2626' : '#0F172A', fontSize: '0.77rem' }}>
                              {n.judul}
                            </strong>
                            {!n.sudah_dibaca && (
                              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#16A34A', flexShrink: 0 }} />
                            )}
                          </div>
                          <div style={{ color: '#334155', marginTop: '2px', fontWeight: 500 }}>
                            {n.nama_siswa || n.nomor_registrasi} • {formatRupiah(n.nominal)}
                          </div>
                          <div style={{ color: '#64748B', marginTop: '2px' }}>{n.pesan}</div>
                          <div style={{ color: '#94A3B8', fontSize: '0.68rem', marginTop: '4px' }}>
                            {String(n.dibuat_pada || '').replace('T', ' ').substring(0, 16)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', padding: '18px 8px', color: '#94A3B8' }}>
                        Belum ada notifikasi transaksi terbaru.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Akun Pengguna Dropdown */}
            <div style={{ position: 'relative' }} className="sd-no-print">
              <div className="sd-admin-user-pill" onClick={() => setDropdownAkunBuka(!dropdownAkunBuka)}>
                <div className="sd-admin-avatar">
                  {sesiAktif?.nama_lengkap ? sesiAktif.nama_lengkap.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="sd-admin-user-meta">
                  <span className="sd-admin-user-name">
                    {sesiAktif?.nama_lengkap || 'Administrator'}
                  </span>
                  <span className="sd-admin-user-role">Super Admin</span>
                </div>
                <ChevronDown size={14} style={{ color: '#94A3B8', marginRight: '4px' }} />
              </div>

              {dropdownAkunBuka && (
                <div className="sd-admin-dropdown">
                  <button
                    type="button"
                    onClick={() => {
                      pindahMenu('pengguna');
                      setDropdownAkunBuka(false);
                    }}
                    className="sd-admin-dropdown-item"
                  >
                    <Key size={14} />
                    <span>Kelola Akun & Sandi</span>
                  </button>
                  <Link
                    to="/"
                    target="_blank"
                    className="sd-admin-dropdown-item"
                    onClick={() => setDropdownAkunBuka(false)}
                  >
                    <Globe size={14} />
                    <span>Lihat Halaman Publik</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownAkunBuka(false);
                      tanganiLogout();
                    }}
                    className="sd-admin-dropdown-item danger"
                  >
                    <LogOut size={14} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* KONTEN AKTIF TIAP MODUL */}
        <main className="sd-admin-content">
          {/* =====================================================================
              MODUL 1: HALAMAN UTAMA DASHBOARD ADMIN
              ===================================================================== */}
          {tabAktif === 'dashboard' && (
            <div>
              {/* Welcome Hero Banner */}
              <div className="sd-admin-welcome-hero">
                <div>
                  <h2 className="sd-admin-welcome-title">
                    Selamat Datang, {sesiAktif?.nama_lengkap || 'Administrator Utama'}!
                  </h2>
                  <p className="sd-admin-welcome-sub">
                    Sistem Informasi Pendaftaran Siswa Baru dan Administrasi SD Qaryah Thayyibah Purwokerto.
                  </p>
                </div>
                <div className="sd-admin-quick-actions sd-no-print">
                  <button
                    type="button"
                    onClick={() => {
                      setDataForm({
                        jenis_kelamin: 'Laki-laki',
                        pilihan_program: 'Reguler Bilingual Berkarakter',
                        status_pendaftaran: 'Menunggu Verifikasi',
                      });
                      setModalBuka('tambah_pendaftaran');
                    }}
                    className="sd-btn sd-btn-secondary"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.25)' }}
                  >
                    <UserPlus size={15} />
                    <span>Daftarkan Siswa</span>
                  </button>
                </div>
              </div>

              {/* 4 Kartu Statistik Utama */}
              <div className="sd-admin-stat-grid">
                {/* 1. Total Pendaftar */}
                <div className="sd-admin-stat-card">
                  <div className="sd-admin-stat-top">
                    <span className="sd-admin-stat-label">Total Pendaftar</span>
                    <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-blue">
                      <UserPlus size={22} />
                    </div>
                  </div>
                  <div className="sd-admin-stat-value">
                    {dataDasbor?.kartu_statistik?.total_pendaftar?.jumlah ?? daftarPendaftaran.length}
                  </div>
                  <div className="sd-admin-stat-desc">
                    {dataDasbor?.kartu_statistik?.total_pendaftar?.keterangan || 'Calon siswa telah mendaftar PPDB'}
                  </div>
                </div>

                {/* 2. Total Siswa */}
                <div className="sd-admin-stat-card">
                  <div className="sd-admin-stat-top">
                    <span className="sd-admin-stat-label">Total Siswa Aktif</span>
                    <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-emerald">
                      <GraduationCap size={22} />
                    </div>
                  </div>
                  <div className="sd-admin-stat-value">
                    {dataDasbor?.kartu_statistik?.total_siswa?.jumlah ?? 0}
                  </div>
                  <div className="sd-admin-stat-desc">
                    {dataDasbor?.kartu_statistik?.total_siswa?.keterangan || 'Siswa aktif terdaftar di seluruh kelas'}
                  </div>
                </div>

                {/* 3. Tagihan Aktif */}
                <div className="sd-admin-stat-card">
                  <div className="sd-admin-stat-top">
                    <span className="sd-admin-stat-label">Tagihan Aktif</span>
                    <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-amber">
                      <FileText size={22} />
                    </div>
                  </div>
                  <div className="sd-admin-stat-value">
                    {dataDasbor?.kartu_statistik?.tagihan_aktif?.jumlah ?? 0}
                  </div>
                  <div className="sd-admin-stat-desc">
                    Nominal: {formatRupiah(dataDasbor?.kartu_statistik?.tagihan_aktif?.nominal || 0)}
                  </div>
                </div>

                {/* 4. Transaksi Pembayaran */}
                <div className="sd-admin-stat-card">
                  <div className="sd-admin-stat-top">
                    <span className="sd-admin-stat-label">Transaksi Berhasil</span>
                    <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-indigo">
                      <CreditCard size={22} />
                    </div>
                  </div>
                  <div className="sd-admin-stat-value">
                    {dataDasbor?.kartu_statistik?.transaksi_pembayaran?.jumlah ?? 0}
                  </div>
                  <div className="sd-admin-stat-desc">
                    Volume: {formatRupiah(dataDasbor?.kartu_statistik?.transaksi_pembayaran?.nominal || 0)}
                  </div>
                </div>
              </div>

              {/* Grafik & Visualisasi Data */}
              <div className="sd-admin-charts-grid">
                {/* Grafik 1: Perkembangan Pendaftaran Siswa per Bulan (Diagram Batang) */}
                <div className="sd-admin-card">
                  <div className="sd-admin-card-header">
                    <div>
                      <h3 className="sd-admin-card-title">
                        Grafik Perkembangan Pendaftaran Siswa ({dataDasbor?.grafik?.pendaftaran_bulanan?.tahun || new Date().getFullYear()})
                      </h3>
                      <p className="sd-admin-card-subtitle">Jumlah pendaftar per bulan berjalan</p>
                    </div>
                    <span className="sd-badge sd-badge-info">Update Real-time</span>
                  </div>

                  {(() => {
                    const labels = dataDasbor?.grafik?.pendaftaran_bulanan?.label || ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                    const values = dataDasbor?.grafik?.pendaftaran_bulanan?.data || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
                    const maxVal = Math.max(...values, 1);
                    const bulanSekarangIdx = new Date().getMonth();
                    return (
                      <div style={{ height: '220px', display: 'flex', alignItems: 'flex-end', gap: '10px', paddingTop: '24px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                        {labels.map((bln, idx) => {
                          const nilai = Number(values[idx] || 0);
                          const tinggiPersen = nilai > 0 ? Math.max((nilai / maxVal) * 100, 12) : 6;
                          const aktif = idx === bulanSekarangIdx || nilai > 0;
                          return (
                            <div
                              key={bln}
                              style={{
                                flex: 1,
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'flex-end',
                                gap: '6px',
                              }}
                            >
                              <div
                                style={{
                                  flex: 1,
                                  width: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'flex-end',
                                  gap: '4px',
                                }}
                              >
                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: nilai > 0 ? '#166534' : '#94A3B8' }}>
                                  {nilai > 0 ? nilai : ''}
                                </span>
                                <div
                                  style={{
                                    width: '72%',
                                    maxWidth: '34px',
                                    height: `${tinggiPersen}%`,
                                    background: idx === bulanSekarangIdx ? '#166534' : aktif ? '#22C55E' : '#E2E8F0',
                                    borderRadius: '6px 6px 0 0',
                                    transition: 'height 0.4s ease',
                                  }}
                                  title={`${bln}: ${nilai} pendaftar`}
                                />
                              </div>
                              <span style={{ fontSize: '0.68rem', color: idx === bulanSekarangIdx ? '#166534' : '#64748B', fontWeight: idx === bulanSekarangIdx ? 700 : 500 }}>
                                {bln}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Grafik 2: Status Pembayaran (Breakdown Visual Real-time) */}
                <div className="sd-admin-card">
                  <div className="sd-admin-card-header">
                    <div>
                      <h3 className="sd-admin-card-title">Status Transaksi Pembayaran</h3>
                      <p className="sd-admin-card-subtitle">Perbandingan status pembayaran</p>
                    </div>
                  </div>

                  {(() => {
                    const sp = dataDasbor?.grafik?.status_pembayaran || {};
                    const items = [
                      { label: 'Berhasil / Settled', count: Number(sp.berhasil ?? 0), color: '#16A34A' },
                      { label: 'Menunggu Pembayaran', count: Number(sp.menunggu ?? 0), color: '#D97706' },
                      { label: 'Kedaluwarsa / Expired', count: Number(sp.kedaluwarsa ?? 0), color: '#DC2626' },
                      { label: 'Gagal / Cancelled', count: Number(sp.gagal ?? 0), color: '#64748B' },
                    ];
                    const totalSemua = Math.max(items.reduce((acc, it) => acc + it.count, 0), 1);
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                        {items.map((stat) => (
                          <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                              <span style={{ color: '#475569', fontWeight: 500 }}>{stat.label}</span>
                              <strong style={{ color: '#0F172A' }}>{stat.count} Transaksi</strong>
                            </div>
                            <div style={{ width: '100%', height: '8px', background: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ width: `${Math.min((stat.count / totalSemua) * 100, 100)}%`, height: '100%', background: stat.color, borderRadius: '4px', transition: 'width 0.4s ease' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  <div style={{ marginTop: '18px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.74rem', color: '#64748B' }}>
                    <ShieldCheck size={14} style={{ color: '#16A34A', display: 'inline', marginRight: '6px' }} />
                    Notifikasi Webhook sinkron otomatis.
                  </div>
                </div>
              </div>

              {/* 2 Tabel Informasi Terbaru */}
              <div className="sd-admin-tables-grid">
                {/* Tabel A: Data Pendaftar Terbaru */}
                <div className="sd-admin-card">
                  <div className="sd-admin-card-header">
                    <div>
                      <h3 className="sd-admin-card-title">Pendaftar PPDB Terbaru</h3>
                      <p className="sd-admin-card-subtitle">Berkas calon siswa yang baru masuk</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => pindahMenu('pendaftaran')}
                      className="sd-btn sd-btn-secondary sd-btn-sm"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  <div className="sd-admin-table-container">
                    <table className="sd-admin-table">
                      <thead>
                        <tr>
                          <th>No</th>
                          <th>Calon Siswa</th>
                          <th>Orang Tua / Wali</th>
                          <th>Status</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(dataDasbor?.tabel_terbaru?.pendaftar || []).length > 0 ? (
                          dataDasbor.tabel_terbaru.pendaftar.map((p, idx) => (
                            <tr key={p.id}>
                              <td>{idx + 1}</td>
                              <td>
                                <strong style={{ display: 'block', color: '#0F172A' }}>{p.nama_lengkap_anak}</strong>
                                <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{p.nomor_registrasi}</span>
                              </td>
                              <td>{p.nama_orang_tua_wali}</td>
                              <td>
                                <span
                                  className={`sd-badge ${p.status_pendaftaran === 'Diterima'
                                    ? 'sd-badge-success'
                                    : p.status_pendaftaran === 'Ditolak'
                                      ? 'sd-badge-danger'
                                      : 'sd-badge-warning'
                                    }`}
                                >
                                  {p.status_pendaftaran}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDataForm(p);
                                    setModalBuka('edit_pendaftaran');
                                  }}
                                  className="sd-btn sd-btn-secondary sd-btn-sm"
                                  title="Detail & Verifikasi"
                                >
                                  <Eye size={13} />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', color: '#94A3B8', padding: '24px' }}>
                              Belum ada pendaftar baru
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tabel B: Transaksi Pembayaran Terbaru */}
                <div className="sd-admin-card">
                  <div className="sd-admin-card-header">
                    <div>
                      <h3 className="sd-admin-card-title">Transaksi Pembayaran Terbaru</h3>
                      <p className="sd-admin-card-subtitle">Pembayaran tagihan secara real-time</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => pindahMenu('transaksi')}
                      className="sd-btn sd-btn-secondary sd-btn-sm"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  <div className="sd-admin-table-container">
                    <table className="sd-admin-table">
                      <thead>
                        <tr>
                          <th>No</th>
                          <th>ID Transaksi</th>
                          <th>Nama Siswa</th>
                          <th>Nominal</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(dataDasbor?.tabel_terbaru?.transaksi || []).length > 0 ? (
                          dataDasbor.tabel_terbaru.transaksi.map((t, idx) => (
                            <tr key={t.id}>
                              <td>{idx + 1}</td>
                              <td>
                                <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>
                                  {t.nomor_transaksi}
                                </span>
                              </td>
                              <td>{t.nama_siswa}</td>
                              <td>
                                <strong>{formatRupiah(t.nominal)}</strong>
                              </td>
                              <td>
                                <span
                                  className={`sd-badge ${t.status_transaksi === 'Berhasil'
                                    ? 'sd-badge-success'
                                    : t.status_transaksi === 'Menunggu Pembayaran'
                                      ? 'sd-badge-warning'
                                      : 'sd-badge-danger'
                                    }`}
                                >
                                  {t.status_transaksi}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', color: '#94A3B8', padding: '24px' }}>
                              Belum ada transaksi pembayaran
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Ringkasan Pengeluaran Operasional Sekolah */}
              <div className="sd-admin-card">
                <div className="sd-admin-card-header">
                  <div>
                    <h3 className="sd-admin-card-title">Ringkasan Pengeluaran Bulan Berjalan</h3>
                    <p className="sd-admin-card-subtitle">
                      Total pengeluaran bulan ini:{' '}
                      <strong style={{ color: '#166534' }}>
                        {formatRupiah(dataDasbor?.pengeluaran_ringkasan?.total_bulan_ini || 0)}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => pindahMenu('pengeluaran')}
                    className="sd-btn sd-btn-secondary sd-btn-sm"
                  >
                    Lihat Semua
                  </button>
                </div>

                <div className="sd-admin-table-container">
                  <table className="sd-admin-table">
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>Tanggal</th>
                        <th>Nama Pengeluaran</th>
                        <th>Kategori</th>
                        <th>Penerima / Vendor</th>
                        <th>Nominal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dataDasbor?.pengeluaran_ringkasan?.terbaru || []).length > 0 ? (
                        dataDasbor.pengeluaran_ringkasan.terbaru.map((item, idx) => (
                          <tr key={item.id}>
                            <td>{idx + 1}</td>
                            <td>{formatTanggalIndo(item.tanggal_pengeluaran)}</td>
                            <td>
                              <strong style={{ color: '#0F172A' }}>{item.nama_pengeluaran}</strong>
                            </td>
                            <td>
                              <span className="sd-badge sd-badge-info">
                                {item.kategori?.nama_kategori || '-'}
                              </span>
                            </td>
                            <td>{item.penerima_vendor || '-'}</td>
                            <td>
                              <strong style={{ color: '#166534' }}>{formatRupiah(item.nominal)}</strong>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: '#94A3B8', padding: '20px' }}>
                            Belum ada pengeluaran tercatat
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 2: PENDAFTARAN SISWA BARU
              ===================================================================== */}
          {tabAktif === 'pendaftaran' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Pendaftaran Siswa Baru (PPDB)</h3>
                  <p className="sd-admin-card-subtitle">
                    Pengelolaan dan verifikasi berkas pendaftaran calon peserta didik
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDataForm({
                      jenis_kelamin: 'Laki-laki',
                      agama: 'Islam',
                      pilihan_program: 'Reguler Bilingual Berkarakter',
                      status_pendaftaran: 'Menunggu Verifikasi',
                    });
                    setModalBuka('tambah_pendaftaran');
                  }}
                  className="sd-btn sd-btn-primary"
                >
                  <Plus size={15} />
                  <span>Tambah Pendaftar Baru</span>
                </button>
              </div>

              {/* Toolbar Pencarian & Filter */}
              <div className="sd-admin-toolbar">
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari nama, no. registrasi, wali..."
                    value={filterPendaftaran.cari}
                    onChange={(e) => setFilterPendaftaran({ ...filterPendaftaran, cari: e.target.value })}
                    className="sd-admin-search-input"
                  />
                </div>

                <div className="sd-admin-filter-group">
                  <select
                    value={filterPendaftaran.status}
                    onChange={(e) => setFilterPendaftaran({ ...filterPendaftaran, status: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Status Pendaftaran</option>
                    <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                    <option value="Diverifikasi">Diverifikasi</option>
                    <option value="Jadwal Wawancara">Jadwal Wawancara</option>
                    <option value="Diterima">Diterima</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>

                  <select
                    value={filterPendaftaran.program}
                    onChange={(e) => setFilterPendaftaran({ ...filterPendaftaran, program: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Program</option>
                    <option value="Reguler Bilingual Berkarakter">Reguler Bilingual Berkarakter</option>
                    <option value="Tahfidz & Karakter Qur'ani">Tahfidz & Karakter Qur'ani</option>
                  </select>
                </div>
              </div>

              {/* Tabel Pendaftaran */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '38px', textAlign: 'center' }}>No</th>
                      <th style={{ whiteSpace: 'nowrap' }}>No. Registrasi</th>
                      <th>Calon Siswa</th>
                      <th>Wali Murid</th>
                      <th>WhatsApp</th>
                      <th>Program</th>
                      <th>Status</th>
                      <th>Biaya</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Tanggal</th>
                      <th style={{ textAlign: 'center', width: '90px' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarPendaftaran.length > 0 ? (
                      daftarPendaftaran.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ textAlign: 'center', color: '#64748B', fontWeight: 600 }}>{idx + 1}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <strong style={{ color: '#166534', fontFamily: 'monospace', fontSize: '0.8rem' }}>
                              {item.nomor_registrasi}
                            </strong>
                          </td>
                          <td>
                            <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.82rem' }}>{item.nama_lengkap_anak}</strong>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Panggilan: {item.nama_panggilan || '-'}</span>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>{item.nama_orang_tua_wali}</td>
                          <td style={{ whiteSpace: 'nowrap', fontSize: '0.78rem', color: '#334155' }}>{item.nomor_whatsapp}</td>
                          <td>
                            <span className="sd-badge sd-badge-info" title={item.pilihan_program}>
                              {item.pilihan_program?.replace('Reguler Bilingual Berkarakter', 'Reguler Bilingual')?.replace("Tahfidz & Karakter Qur'ani", "Tahfidz Qur'ani")}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`sd-badge ${item.status_pendaftaran === 'Diterima'
                                ? 'sd-badge-success'
                                : item.status_pendaftaran === 'Ditolak'
                                  ? 'sd-badge-danger'
                                  : 'sd-badge-warning'
                                }`}
                            >
                              {item.status_pendaftaran}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`sd-badge ${item.status_pembayaran === 'Lunas' ? 'sd-badge-success' : 'sd-badge-warning'
                                }`}
                            >
                              {item.status_pembayaran}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontSize: '0.74rem', color: '#64748B' }}>{formatTanggalIndo(item.dibuat_pada)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm({
                                    nomor_registrasi: item.nomor_registrasi,
                                    nama_calon_siswa: item.nama_lengkap_anak,
                                    nama_orang_tua_wali: item.nama_orang_tua_wali,
                                    nomor_whatsapp: item.nomor_whatsapp,
                                    tanggal_wawancara: new Date().toISOString().slice(0, 10),
                                    waktu_mulai: '08:30',
                                    lokasi_ruangan: 'Ruang Ramah Anak & Observasi SD Qita',
                                    pewawancara: 'Tim Psikolog & Guru BK SD Qita',
                                  });
                                  setModalBuka('tambah_wawancara');
                                }}
                                className="sd-btn sd-btn-sm"
                                title="Jadwalkan Wawancara Calon Siswa"
                                style={{ background: '#16834A', color: '#ffffff', borderColor: '#16834A' }}
                              >
                                <Calendar size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm(item);
                                  setModalBuka('edit_pendaftaran');
                                }}
                                className="sd-btn sd-btn-secondary sd-btn-sm"
                                title="Edit & Detail"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm(item);
                                  setModalBuka('status_pendaftaran');
                                }}
                                className="sd-btn sd-btn-primary sd-btn-sm"
                                title="Ubah Status"
                              >
                                <Check size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setModalHapus({
                                    buka: true,
                                    tipe: 'pendaftaran',
                                    id: item.id,
                                    judul: `pendaftaran calon siswa ${item.nama_lengkap_anak} (${item.nomor_registrasi})`,
                                  })
                                }
                                className="sd-btn sd-btn-danger sd-btn-sm"
                                title="Hapus"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Tidak ada data pendaftaran yang sesuai dengan pencarian atau filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 3: WAWANCARA & OBSERVASI
              ===================================================================== */}
          {tabAktif === 'wawancara' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Jadwal Wawancara & Observasi</h3>
                  <p className="sd-admin-card-subtitle">
                    Penjadwalan wawancara orang tua dan observasi motorik / kesiapan belajar ananda
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDataForm({
                      waktu_mulai: '08:30',
                      lokasi_ruangan: 'Ruang Ramah Anak & Observasi SD Qita',
                      pewawancara: 'Tim Psikolog & Guru BK SD Qita',
                    });
                    setModalBuka('tambah_wawancara');
                  }}
                  className="sd-btn sd-btn-primary"
                >
                  <Plus size={15} />
                  <span>Tambah Jadwal Wawancara</span>
                </button>
              </div>

              {/* Toolbar */}
              <div className="sd-admin-toolbar">
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari siswa, no reg, wali..."
                    value={filterWawancara.cari}
                    onChange={(e) => setFilterWawancara({ ...filterWawancara, cari: e.target.value })}
                    className="sd-admin-search-input"
                  />
                </div>

                <div className="sd-admin-filter-group">
                  <select
                    value={filterWawancara.status}
                    onChange={(e) => setFilterWawancara({ ...filterWawancara, status: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Status Jadwal</option>
                    <option value="Menunggu Jadwal">Menunggu Jadwal ({ringkasanWawancara.menunggu_jadwal || 0})</option>
                    <option value="Dijadwalkan">Dijadwalkan</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>

                  <select
                    value={filterWawancara.hasil || ''}
                    onChange={(e) => setFilterWawancara({ ...filterWawancara, hasil: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Hasil Observasi</option>
                    <option value="Lolos">Lolos</option>
                    <option value="Pertimbangan">Pertimbangan</option>
                    <option value="Tidak Lolos">Tidak Lolos</option>
                    <option value="Belum Ada">Belum Ada</option>
                  </select>

                  <input
                    type="date"
                    value={filterWawancara.tanggal}
                    onChange={(e) => setFilterWawancara({ ...filterWawancara, tanggal: e.target.value })}
                    className="sd-admin-select"
                  />
                </div>
              </div>

              {/* Tabel Wawancara */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '38px', textAlign: 'center' }}>No</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Calon Siswa</th>
                      <th>Wali & WhatsApp</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Waktu & Tanggal</th>
                      <th>Lokasi / Ruangan</th>
                      <th>Pewawancara</th>
                      <th>Status Jadwal</th>
                      <th>Hasil Observasi</th>
                      <th style={{ textAlign: 'center', width: '90px' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarWawancara.length > 0 ? (
                      daftarWawancara.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ textAlign: 'center', color: '#64748B', fontWeight: 600 }}>{idx + 1}</td>
                          <td>
                            <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.82rem' }}>{item.nama_calon_siswa}</strong>
                            <span style={{ fontSize: '0.72rem', color: '#166534', fontFamily: 'monospace' }}>
                              {item.nomor_registrasi}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>
                            <div>{item.nama_orang_tua_wali}</div>
                            <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{item.nomor_whatsapp}</span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {item.tanggal_wawancara ? (
                              <>
                                <strong style={{ fontSize: '0.8rem' }}>{formatTanggalIndo(item.tanggal_wawancara)}</strong>
                                <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Pukul {item.waktu_mulai} WIB</div>
                              </>
                            ) : (
                              <span style={{ fontSize: '0.76rem', color: '#B45309', fontWeight: 600 }}>Menunggu Jadwal</span>
                            )}
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>{item.lokasi_ruangan || '-'}</td>
                          <td style={{ fontSize: '0.8rem' }}>{item.pewawancara || '-'}</td>
                          <td>
                            <span
                              className={`sd-badge ${item.status === 'Selesai'
                                ? 'sd-badge-success'
                                : item.status === 'Dibatalkan'
                                  ? 'sd-badge-danger'
                                  : 'sd-badge-warning'
                                }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`sd-badge ${item.hasil_wawancara === 'Lolos'
                                ? 'sd-badge-success'
                                : item.hasil_wawancara === 'Tidak Lolos'
                                  ? 'sd-badge-danger'
                                  : item.hasil_wawancara === 'Pertimbangan'
                                    ? 'sd-badge-warning'
                                    : 'sd-badge-info'
                                }`}
                            >
                              {item.hasil_wawancara}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {item.status === 'Menunggu Jadwal' || item.is_menunggu ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm({
                                    nomor_registrasi: item.nomor_registrasi,
                                    nama_calon_siswa: item.nama_calon_siswa,
                                    nama_orang_tua_wali: item.nama_orang_tua_wali,
                                    nomor_whatsapp: item.nomor_whatsapp,
                                    tanggal_wawancara: new Date().toISOString().slice(0, 10),
                                    waktu_mulai: '08:30',
                                    lokasi_ruangan: 'Ruang Ramah Anak & Observasi SD Qita',
                                    pewawancara: 'Tim Psikolog & Guru BK SD Qita',
                                  });
                                  setModalBuka('tambah_wawancara');
                                }}
                                className="sd-btn sd-btn-sm"
                                style={{
                                  background: '#16834A',
                                  color: '#ffffff',
                                  borderColor: '#16834A',
                                  padding: '4px 8px',
                                  fontSize: '0.74rem',
                                  fontWeight: 600
                                }}
                                title="Jadwalkan Wawancara Sekarang"
                              >
                                <Calendar size={12} />
                                <span>Jadwalkan</span>
                              </button>
                            ) : (
                              <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDataForm(item);
                                    setModalBuka('hasil_wawancara');
                                  }}
                                  className="sd-btn sd-btn-primary sd-btn-sm"
                                  title="Catat Hasil Observasi"
                                >
                                  <CheckCircle2 size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDataForm(item);
                                    setModalBuka('edit_wawancara');
                                  }}
                                  className="sd-btn sd-btn-secondary sd-btn-sm"
                                  title="Ubah Jadwal"
                                >
                                  <Edit size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setModalHapus({
                                      buka: true,
                                      tipe: 'wawancara',
                                      id: item.id,
                                      judul: `jadwal wawancara calon siswa ${item.nama_calon_siswa}`,
                                    })
                                  }
                                  className="sd-btn sd-btn-danger sd-btn-sm"
                                  title="Hapus"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Belum ada jadwal wawancara yang terdata.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 4: DATA SISWA
              ===================================================================== */}
          {tabAktif === 'siswa' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Data Siswa SD Qita</h3>
                  <p className="sd-admin-card-subtitle">
                    Daftar seluruh peserta didik aktif, kelas, program peminatan, dan profil wali
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDataForm({
                      jenis_kelamin: 'Laki-laki',
                      tempat_lahir: 'Purwokerto',
                      tanggal_lahir: '2019-01-01',
                      kelas: 'Kelas 1 Thayyibah',
                      program: 'Reguler Bilingual Berkarakter',
                      tahun_ajaran: '2026/2027',
                      status_siswa: 'Aktif',
                    });
                    setModalBuka('tambah_siswa');
                  }}
                  className="sd-btn sd-btn-primary"
                >
                  <Plus size={15} />
                  <span>Tambah Data Siswa</span>
                </button>
              </div>

              {/* Toolbar */}
              <div className="sd-admin-toolbar">
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari nama, NISN, wali..."
                    value={filterSiswa.cari}
                    onChange={(e) => setFilterSiswa({ ...filterSiswa, cari: e.target.value })}
                    className="sd-admin-search-input"
                  />
                </div>

                <div className="sd-admin-filter-group">
                  <select
                    value={filterSiswa.kelas}
                    onChange={(e) => setFilterSiswa({ ...filterSiswa, kelas: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Kelas</option>
                    <option value="Kelas 1 Thayyibah">Kelas 1 Thayyibah</option>
                    <option value="Kelas 1 Firdaus">Kelas 1 Firdaus</option>
                    <option value="Kelas 2 Thayyibah">Kelas 2 Thayyibah</option>
                    <option value="Kelas 3 Thayyibah">Kelas 3 Thayyibah</option>
                  </select>

                  <select
                    value={filterSiswa.status}
                    onChange={(e) => setFilterSiswa({ ...filterSiswa, status: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Status</option>
                    <option value="Aktif">Aktif</option>
                    <option value="Lulus">Lulus</option>
                    <option value="Pindah">Pindah</option>
                    <option value="Cuti">Cuti</option>
                  </select>
                </div>
              </div>

              {/* Tabel Siswa */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>NISN</th>
                      <th>Nama Lengkap</th>
                      <th>Panggilan</th>
                      <th>L/P</th>
                      <th>Kelas</th>
                      <th>Program</th>
                      <th>Orang Tua / Wali</th>
                      <th>Kontak</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarSiswa.length > 0 ? (
                      daftarSiswa.map((item, idx) => (
                        <tr key={item.id}>
                          <td>{idx + 1}</td>
                          <td>
                            <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#166534' }}>
                              {item.nisn}
                            </span>
                          </td>
                          <td>
                            <strong style={{ color: '#0F172A' }}>{item.nama_lengkap}</strong>
                          </td>
                          <td>{item.nama_panggilan || '-'}</td>
                          <td>{item.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}</td>
                          <td>
                            <span className="sd-badge sd-badge-purple">{item.kelas}</span>
                          </td>
                          <td>
                            <span className="sd-badge sd-badge-info">{item.program}</span>
                            {(item.jalur_pendaftaran === 'Inklusi' || (item.program || '').toLowerCase().includes('inklusi')) && (
                              <div style={{ marginTop: '4px', fontSize: '0.72rem' }}>
                                <span className={`sd-badge ${item.kategori_pendampingan ? 'sd-badge-success' : 'sd-badge-warning'}`}>
                                  Inklusi: {item.kategori_pendampingan ? `Kategori ${item.kategori_pendampingan}` : 'Belum Ditetapkan'}
                                </span>
                              </div>
                            )}
                          </td>
                          <td>{item.nama_orang_tua_wali}</td>
                          <td>{item.nomor_whatsapp}</td>
                          <td>
                            <span
                              className={`sd-badge ${item.status_siswa === 'Aktif'
                                ? 'sd-badge-success'
                                : item.status_siswa === 'Lulus'
                                  ? 'sd-badge-info'
                                  : 'sd-badge-warning'
                                }`}
                            >
                              {item.status_siswa}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              {(item.jalur_pendaftaran === 'Inklusi' || (item.program || '').toLowerCase().includes('inklusi')) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDataForm({
                                      nomor_registrasi: item.nomor_registrasi,
                                      nama_lengkap: item.nama_lengkap,
                                      kategori_pendampingan: item.kategori_pendampingan || 'A',
                                      tanggal_penetapan: new Date().toISOString().slice(0, 10),
                                      petugas_penetap: sesiAktif?.nama_lengkap || sesiAktif?.nama_pengguna || '',
                                      catatan_asesmen: '',
                                    });
                                    setModalBuka('tetapkan_inklusi');
                                  }}
                                  className="sd-btn sd-btn-secondary sd-btn-sm"
                                  title="Tetapkan Kategori Inklusi"
                                >
                                  <Award size={13} />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm(item);
                                  setModalBuka('edit_siswa');
                                }}
                                className="sd-btn sd-btn-secondary sd-btn-sm"
                                title="Edit Siswa"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setModalHapus({
                                    buka: true,
                                    tipe: 'siswa',
                                    id: item.id,
                                    judul: `data siswa ${item.nama_lengkap} (NISN: ${item.nisn})`,
                                  })
                                }
                                className="sd-btn sd-btn-danger sd-btn-sm"
                                title="Hapus Siswa"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Tidak ada data siswa yang sesuai dengan kriteria pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 5: PENGGUNA (ADMIN & ORANG TUA / WALI)
              ===================================================================== */}
          {tabAktif === 'pengguna' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Manajemen Akun Pengguna</h3>
                  <p className="sd-admin-card-subtitle">
                    Daftar akun Administrator dan Orang Tua/Wali Siswa untuk akses portal
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDataForm({ peran: 'siswa', status_aktif: 1 });
                    setModalBuka('tambah_pengguna');
                  }}
                  className="sd-btn sd-btn-primary"
                >
                  <Plus size={15} />
                  <span>Buat Akun Pengguna</span>
                </button>
              </div>

              {/* Toolbar */}
              <div className="sd-admin-toolbar">
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari username, nama pengguna..."
                    value={filterPengguna.cari}
                    onChange={(e) => setFilterPengguna({ ...filterPengguna, cari: e.target.value })}
                    className="sd-admin-search-input"
                  />
                </div>

                <div className="sd-admin-filter-group">
                  <select
                    value={filterPengguna.peran}
                    onChange={(e) => setFilterPengguna({ ...filterPengguna, peran: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Akun Pengguna</option>
                    <option value="belum_dibuat">Belum Dibuatkan Akun ({ringkasanPengguna.belum_dibuat || 0})</option>
                    <option value="diterima">Siswa Diterima Belum Ada Akun ({ringkasanPengguna.diterima || 0})</option>
                    <option value="admin">Administrator Sekolah ({ringkasanPengguna.admin || 0})</option>
                    <option value="siswa">Orang Tua / Wali Siswa ({ringkasanPengguna.siswa || 0})</option>
                  </select>
                </div>
              </div>

              {/* Tabel Pengguna */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Nama Pengguna (Username)</th>
                      <th>Nama Lengkap</th>
                      <th>Kategori Akun</th>
                      <th>Peran Sistem</th>
                      <th>Status Akun</th>
                      <th>Terdaftar Pada</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarPengguna.length > 0 ? (
                      daftarPengguna.map((item, idx) => (
                        <tr key={item.tipe_id || idx}>
                          <td>{idx + 1}</td>
                          <td>
                            <strong style={{ fontFamily: 'monospace', color: '#166534' }}>
                              {item.nama_pengguna}
                            </strong>
                          </td>
                          <td title={Array.isArray(item.daftar_nama_anak) && item.daftar_nama_anak.length > 1 ? item.daftar_nama_anak.map((a) => `${a.nama_lengkap} (${a.nomor_registrasi})`).join(', ') : undefined}>
                            {item.nama_lengkap}
                          </td>
                          <td>{item.kategori_akun}</td>
                          <td>
                            <span
                              className={`sd-badge ${item.peran === 'admin' ? 'sd-badge-purple' : 'sd-badge-info'
                                }`}
                            >
                              {item.peran === 'admin' ? 'Admin' : 'Orang Tua / Wali'}
                            </span>
                          </td>
                          <td>
                            <span className={`sd-badge ${item.is_belum_buat ? 'sd-badge-warning' : (item.status_aktif ? 'sd-badge-success' : 'sd-badge-danger')}`}>
                              {item.is_belum_buat ? 'Belum Dibuat' : (item.status_aktif ? 'Aktif' : 'Nonaktif')}
                            </span>
                          </td>
                          <td>{formatTanggalIndo(item.dibuat_pada)}</td>
                          <td>
                            {item.is_belum_buat ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm({
                                    peran: 'siswa',
                                    id_pendaftaran: item.id,
                                    nama_pengguna: item.nama_pengguna,
                                    nama_lengkap: item.nama_lengkap,
                                    kata_sandi: '123456',
                                  });
                                  setModalBuka('tambah_pengguna');
                                }}
                                className="sd-btn sd-btn-sm"
                                style={{ background: '#16834A', color: '#ffffff', borderColor: '#16834A', padding: '4px 8px', fontSize: '0.74rem', fontWeight: 600 }}
                                title="Buatkan Akun Pengguna Sekarang"
                              >
                                <Key size={12} />
                                <span>Buat Akun</span>
                              </button>
                            ) : (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDataForm({
                                      id: item.id,
                                      peran: item.peran,
                                      nama_pengguna: item.nama_pengguna,
                                      kata_sandi_baru: '',
                                    });
                                    setModalBuka('sandi_pengguna');
                                  }}
                                  className="sd-btn sd-btn-secondary sd-btn-sm"
                                  title="Reset / Ganti Password"
                                >
                                  <Key size={13} />
                                </button>
                                {item.peran === 'admin' && item.id !== 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={sedangSimpan}
                                      onClick={() => tanganiUbahStatusPengguna(item)}
                                      className={`sd-btn sd-btn-sm ${item.status_aktif ? 'sd-btn-secondary' : 'sd-btn-primary'}`}
                                      title={item.status_aktif ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                                    >
                                      {item.status_aktif ? <XCircle size={13} /> : <CheckCircle2 size={13} />}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setModalHapus({
                                          buka: true,
                                          tipe: 'pengguna',
                                          id: item.id,
                                          peran: item.peran,
                                          judul: `akun pengguna ${item.nama_pengguna}`,
                                        })
                                      }
                                      className="sd-btn sd-btn-danger sd-btn-sm"
                                      title="Hapus Akun"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Tidak ada data akun pengguna.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 6: TAGIHAN SISWA
              ===================================================================== */}
          {tabAktif === 'tagihan' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Pengelolaan Tagihan Siswa</h3>
                  <p className="sd-admin-card-subtitle">
                    Penerbitan tagihan SPP, Uang Gedung, Registrasi Ulang, dan Ekstrakurikuler
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setDataForm({
                      kategori: 'SPP',
                      periode_bulan: new Date().getMonth() + 1,
                      periode_tahun: new Date().getFullYear(),
                      tahun_ajaran: '2027/2028',
                    });
                    setResolusiTarif(null);
                    setKomponenDipilih('');
                    setCariSiswaTagihan('');
                    setDropdownSiswaBuka(false);
                    setModalBuka('tambah_tagihan');
                    if (daftarSiswa.length === 0) {
                      try {
                        const r = await ambilDaftarSiswaApi({});
                        if (r?.sukses) setDaftarSiswa(r.data || []);
                      } catch (e) { }
                    }
                  }}
                  className="sd-btn sd-btn-primary"
                >
                  <Plus size={15} />
                  <span>Terbitkan Tagihan Baru</span>
                </button>
              </div>

              {/* Toolbar */}
              <div className="sd-admin-toolbar" style={{ flexWrap: 'wrap', gap: '10px' }}>
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari tagihan, siswa, no reg..."
                    value={filterTagihan.cari}
                    onChange={(e) => setFilterTagihan({ ...filterTagihan, cari: e.target.value })}
                    className="sd-admin-search-input"
                  />
                </div>

                <div className="sd-admin-filter-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    value={filterTagihan.kategori}
                    onChange={(e) => setFilterTagihan({ ...filterTagihan, kategori: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Kategori</option>
                    <option value="SPP">SPP</option>
                    <option value="Uang Gedung">Uang Gedung</option>
                    <option value="Registrasi Ulang">Registrasi Ulang</option>
                    <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                  </select>

                  <select
                    value={filterTagihan.status}
                    onChange={(e) => setFilterTagihan({ ...filterTagihan, status: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Status</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                    <option value="Cicilan">Cicilan</option>
                    <option value="Lunas">Lunas</option>
                  </select>

                  {/* Filter Rentang Tanggal */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#F8FAFC',
                      padding: '4px 8px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <Calendar size={14} style={{ color: '#166534' }} />
                    <select
                      value={filterTagihan.tipe_tanggal || 'jatuh_tempo'}
                      onChange={(e) => setFilterTagihan({ ...filterTagihan, tipe_tanggal: e.target.value })}
                      className="sd-admin-select"
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '2px 4px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: '#334155',
                        cursor: 'pointer',
                      }}
                      title="Pilih jenis tanggal acuan"
                    >
                      <option value="jatuh_tempo">Jatuh Tempo</option>
                      <option value="dibuat">Tgl Dibuat</option>
                    </select>
                    <input
                      type="date"
                      value={filterTagihan.tanggal_mulai || ''}
                      onChange={(e) => setFilterTagihan({ ...filterTagihan, tanggal_mulai: e.target.value })}
                      className="sd-admin-select"
                      style={{
                        fontSize: '0.78rem',
                        padding: '4px 6px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        background: '#FFFFFF',
                      }}
                      title="Dari Tanggal"
                    />
                    <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 500 }}>s/d</span>
                    <input
                      type="date"
                      value={filterTagihan.tanggal_akhir || ''}
                      onChange={(e) => setFilterTagihan({ ...filterTagihan, tanggal_akhir: e.target.value })}
                      className="sd-admin-select"
                      style={{
                        fontSize: '0.78rem',
                        padding: '4px 6px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        background: '#FFFFFF',
                      }}
                      title="Sampai Tanggal"
                    />
                    {(filterTagihan.tanggal_mulai || filterTagihan.tanggal_akhir) && (
                      <button
                        type="button"
                        onClick={() => setFilterTagihan({ ...filterTagihan, tanggal_mulai: '', tanggal_akhir: '' })}
                        className="sd-btn sd-btn-secondary sd-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '0.74rem', height: '26px' }}
                        title="Reset filter rentang tanggal"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Tabel Tagihan */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>No. Tagihan</th>
                      <th>Nama Siswa</th>
                      <th>Kategori</th>
                      <th>Judul Tagihan</th>
                      <th>Periode & Jatuh Tempo</th>
                      <th>Nominal</th>
                      <th>Terbayar</th>
                      <th>Sisa</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarTagihan.length > 0 ? (
                      daftarTagihan.map((item, idx) => (
                        <tr key={item.id}>
                          <td>{idx + 1}</td>
                          <td>
                            <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>
                              {item.nomor_tagihan}
                            </span>
                          </td>
                          <td>
                            <strong style={{ color: '#0F172A', display: 'block' }}>{item.nama_siswa}</strong>
                            <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{item.nomor_registrasi}</span>
                          </td>
                          <td>
                            <span className="sd-badge sd-badge-purple">{item.kategori}</span>
                          </td>
                          <td>{item.judul_tagihan}</td>
                          <td>
                            <div style={{ fontWeight: 600, color: '#0F172A' }}>
                              {item.periode_bulan}/{item.periode_tahun}
                            </div>
                            {item.tanggal_jatuh_tempo && (
                              <div
                                style={{
                                  fontSize: '0.72rem',
                                  color: '#64748B',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                  marginTop: '2px',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <Calendar size={11} style={{ color: '#166534' }} />
                                <span>{formatTanggalIndo(item.tanggal_jatuh_tempo)}</span>
                              </div>
                            )}
                          </td>
                          <td>{formatRupiah(item.nominal)}</td>
                          <td>{formatRupiah(item.nominal_terbayar)}</td>
                          <td>
                            <strong style={{ color: item.sisa_bayar > 0 ? '#DC2626' : '#16A34A' }}>
                              {formatRupiah(item.sisa_bayar)}
                            </strong>
                          </td>
                          <td>
                            <span
                              className={`sd-badge ${item.status === 'Lunas'
                                ? 'sd-badge-success'
                                : item.status === 'Cicilan'
                                  ? 'sd-badge-info'
                                  : 'sd-badge-warning'
                                }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setDataForm(item);
                                  setModalBuka('edit_tagihan');
                                }}
                                className="sd-btn sd-btn-secondary sd-btn-sm"
                                title="Edit Tagihan"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setModalHapus({
                                    buka: true,
                                    tipe: 'tagihan',
                                    id: item.id,
                                    judul: `tagihan ${item.judul_tagihan} (${item.nomor_tagihan})`,
                                  })
                                }
                                className="sd-btn sd-btn-danger sd-btn-sm"
                                title="Hapus Tagihan"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Tidak ada tagihan yang sesuai dengan filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 7: TRANSAKSI PEMBAYARAN (MONITORING MIDTRANS)
              ===================================================================== */}
          {tabAktif === 'transaksi' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Pemantauan Transaksi Pembayaran</h3>
                  <p className="sd-admin-card-subtitle">
                    Log riwayat pembayaran tagihan sekolah secara real-time via Payment Gateway
                  </p>
                </div>
                <button
                  type="button"
                  onClick={muatDataTab}
                  className="sd-btn sd-btn-secondary"
                  title="Perbarui data"
                >
                  <RefreshCw size={14} />
                  <span>Segarkan</span>
                </button>
              </div>

              {/* Toolbar */}
              <div className="sd-admin-toolbar">
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari ID transaksi, no tagihan, siswa..."
                    value={filterTransaksi.cari}
                    onChange={(e) => setFilterTransaksi({ ...filterTransaksi, cari: e.target.value })}
                    className="sd-admin-search-input"
                  />
                </div>

                <div className="sd-admin-filter-group">
                  <select
                    value={filterTransaksi.status}
                    onChange={(e) => setFilterTransaksi({ ...filterTransaksi, status: e.target.value })}
                    className="sd-admin-select"
                  >
                    <option value="">Semua Status Pembayaran</option>
                    <option value="Berhasil">Berhasil</option>
                    <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                    <option value="Gagal">Gagal</option>
                    <option value="Kedaluwarsa">Kedaluwarsa</option>
                  </select>
                </div>
              </div>

              {/* Tabel Transaksi */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>ID Transaksi</th>
                      <th>No. Tagihan</th>
                      <th>Nama Siswa</th>
                      <th>Jenis Pembayaran</th>
                      <th>Nominal</th>
                      <th>Metode Pembayaran</th>
                      <th>Tanggal Transaksi</th>
                      <th>Status Pembayaran</th>
                      <th>Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarTransaksi.length > 0 ? (
                      daftarTransaksi.map((item, idx) => (
                        <tr key={`${item.sumber_transaksi || 'trx'}-${item.id}-${item.nomor_transaksi || idx}`}>
                          <td>{idx + 1}</td>
                          <td>
                            <strong style={{ fontFamily: 'monospace', color: '#166534', fontSize: '0.78rem' }}>
                              {item.nomor_transaksi}
                            </strong>
                          </td>
                          <td>
                            <span style={{ fontSize: '0.72rem', color: '#64748B', fontFamily: 'monospace' }}>
                              {item.nomor_tagihan}
                            </span>
                          </td>
                          <td>{item.nama_siswa}</td>
                          <td>{item.jenis_pembayaran}</td>
                          <td>
                            <strong>{formatRupiah(item.nominal)}</strong>
                          </td>
                          <td>
                            <span className="sd-badge sd-badge-info">{item.metode_pembayaran}</span>
                          </td>
                          <td>{formatTanggalIndo(item.dibuat_pada)}</td>
                          <td>
                            <span
                              className={`sd-badge ${item.status_transaksi === 'Berhasil'
                                ? 'sd-badge-success'
                                : item.status_transaksi === 'Menunggu Pembayaran'
                                  ? 'sd-badge-warning'
                                  : 'sd-badge-danger'
                                }`}
                            >
                              {item.status_transaksi}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => {
                                setDataForm(item);
                                setModalBuka('detail_transaksi');
                              }}
                              className="sd-btn sd-btn-secondary sd-btn-sm"
                              title="Lihat Detail Transaksi"
                            >
                              <Eye size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Belum ada transaksi pembayaran yang tercatat.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 8: LAPORAN ADMIN (TERINTEGRASI PEMASUKAN & PENGELUARAN)
              ===================================================================== */}
          {tabAktif === 'laporan' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Ringkasan Keuangan Sekolah */}
              <div className="sd-admin-card" style={{ marginBottom: 0 }}>
                <div className="sd-admin-card-header">
                  <div>
                    <h3 className="sd-admin-card-title">Ringkasan Keuangan Sekolah</h3>
                    <p className="sd-admin-card-subtitle">
                      Periode: <strong>{dataLaporan?.ringkasan_keuangan?.periode_label || 'Tahun Berjalan'}</strong>
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }} className="sd-no-print">
                    <button type="button" onClick={cetakLaporanKeuanganPdf} className="sd-btn sd-btn-secondary">
                      <Printer size={15} />
                      <span>Cetak / Unduh PDF</span>
                    </button>
                    <button type="button" onClick={eksporLaporanKeuanganExcel} className="sd-btn sd-btn-primary">
                      <Download size={15} />
                      <span>Ekspor Excel</span>
                    </button>
                    <button type="button" onClick={eksporLaporanCsv} className="sd-btn sd-btn-secondary">
                      <Download size={15} />
                      <span>CSV Tagihan</span>
                    </button>
                  </div>
                </div>

                {/* 3 Kartu Utama: Pemasukan, Pengeluaran, Selisih */}
                <div className="sd-admin-stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '12px' }}>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Total Pemasukan</span>
                    <div className="sd-admin-stat-value" style={{ color: '#16A34A' }}>
                      {formatRupiah(dataLaporan?.ringkasan_keuangan?.total_pemasukan || 0)}
                    </div>
                    <div className="sd-admin-stat-desc">
                      Tagihan & PPDB terverifikasi ({dataLaporan?.ringkasan_keuangan?.jumlah_transaksi_pemasukan || 0} transaksi)
                    </div>
                  </div>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Total Pengeluaran</span>
                    <div className="sd-admin-stat-value" style={{ color: '#DC2626' }}>
                      {formatRupiah(dataLaporan?.ringkasan_keuangan?.total_pengeluaran || 0)}
                    </div>
                    <div className="sd-admin-stat-desc">
                      Pengeluaran operasional tercatat ({dataLaporan?.ringkasan_keuangan?.jumlah_transaksi_pengeluaran || 0} transaksi)
                    </div>
                  </div>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Selisih Pemasukan dan Pengeluaran</span>
                    <div
                      className="sd-admin-stat-value"
                      style={{ color: Number(dataLaporan?.ringkasan_keuangan?.selisih || 0) >= 0 ? '#16A34A' : '#DC2626' }}
                    >
                      {formatRupiah(dataLaporan?.ringkasan_keuangan?.selisih || 0)}
                    </div>
                    <div className="sd-admin-stat-desc">Total Pemasukan - Total Pengeluaran</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.76rem', color: '#64748B', fontStyle: 'italic' }}>
                  * Selisih merupakan hasil rekap transaksi tercatat dan bukan saldo kas atau rekening bank yang telah direkonsiliasi.
                </div>
              </div>

              {/* Laporan Rekapitulasi Administrasi Pembayaran Siswa (Tetap Ada) */}
              <div className="sd-admin-card" style={{ marginBottom: 0 }}>
                <div className="sd-admin-card-header">
                  <div>
                    <h3 className="sd-admin-card-title">Laporan Rekapitulasi Pembayaran</h3>
                    <p className="sd-admin-card-subtitle">
                      Laporan keuangan administrasi siswa terpadu dengan filter periode dan pos tagihan
                    </p>
                  </div>
                </div>

                {/* 4 Ringkasan Angka Laporan */}
                <div className="sd-admin-stat-grid" style={{ marginBottom: '20px' }}>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Total Tagihan Terbit</span>
                    <div className="sd-admin-stat-value">
                      {formatRupiah(dataLaporan?.ringkasan?.total_tagihan_terbit || 0)}
                    </div>
                  </div>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Pembayaran Masuk</span>
                    <div className="sd-admin-stat-value" style={{ color: '#16A34A' }}>
                      {formatRupiah(dataLaporan?.ringkasan?.total_pembayaran_masuk || 0)}
                    </div>
                  </div>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Sisa Tunggakan</span>
                    <div className="sd-admin-stat-value" style={{ color: '#DC2626' }}>
                      {formatRupiah(dataLaporan?.ringkasan?.total_tunggakan || 0)}
                    </div>
                  </div>
                  <div className="sd-admin-stat-card">
                    <span className="sd-admin-stat-label">Total Transaksi</span>
                    <div className="sd-admin-stat-value">
                      {dataLaporan?.ringkasan?.jumlah_transaksi || 0}
                    </div>
                  </div>
                </div>

                {/* Filter Laporan (Termasuk Harian / Bulanan / Tahunan / Rentang Tanggal) */}
                <div className="sd-admin-toolbar sd-no-print">
                  <div className="sd-admin-filter-group" style={{ flexWrap: 'wrap', gap: '8px' }}>
                    <select
                      value={filterLaporan.tipe_periode}
                      onChange={(e) => setFilterLaporan({ ...filterLaporan, tipe_periode: e.target.value })}
                      className="sd-admin-select"
                    >
                      <option value="semua">Semua Periode</option>
                      <option value="harian">Periode Harian</option>
                      <option value="bulanan">Periode Bulanan</option>
                      <option value="tahunan">Periode Tahunan</option>
                      <option value="rentang">Rentang Tanggal</option>
                    </select>

                    {filterLaporan.tipe_periode === 'harian' && (
                      <input
                        type="date"
                        value={filterLaporan.tanggal}
                        onChange={(e) => setFilterLaporan({ ...filterLaporan, tanggal: e.target.value })}
                        className="sd-admin-select"
                      />
                    )}

                    {filterLaporan.tipe_periode === 'bulanan' && (
                      <select
                        value={filterLaporan.bulan}
                        onChange={(e) => setFilterLaporan({ ...filterLaporan, bulan: e.target.value })}
                        className="sd-admin-select"
                      >
                        <option value="">Pilih Bulan</option>
                        {[
                          { v: 1, l: 'Januari' }, { v: 2, l: 'Februari' }, { v: 3, l: 'Maret' },
                          { v: 4, l: 'April' }, { v: 5, l: 'Mei' }, { v: 6, l: 'Juni' },
                          { v: 7, l: 'Juli' }, { v: 8, l: 'Agustus' }, { v: 9, l: 'September' },
                          { v: 10, l: 'Oktober' }, { v: 11, l: 'November' }, { v: 12, l: 'Desember' }
                        ].map((b) => (
                          <option key={b.v} value={b.v}>{b.l}</option>
                        ))}
                      </select>
                    )}

                    {(filterLaporan.tipe_periode === 'bulanan' || filterLaporan.tipe_periode === 'tahunan') && (
                      <select
                        value={filterLaporan.tahun}
                        onChange={(e) => setFilterLaporan({ ...filterLaporan, tahun: e.target.value })}
                        className="sd-admin-select"
                      >
                        <option value="2027">Tahun 2027</option>
                        <option value="2026">Tahun 2026</option>
                        <option value="2025">Tahun 2025</option>
                      </select>
                    )}

                    {filterLaporan.tipe_periode === 'rentang' && (
                      <>
                        <input
                          type="date"
                          value={filterLaporan.tanggal_mulai}
                          onChange={(e) => setFilterLaporan({ ...filterLaporan, tanggal_mulai: e.target.value })}
                          className="sd-admin-select"
                        />
                        <input
                          type="date"
                          value={filterLaporan.tanggal_akhir}
                          onChange={(e) => setFilterLaporan({ ...filterLaporan, tanggal_akhir: e.target.value })}
                          className="sd-admin-select"
                        />
                      </>
                    )}

                    <select
                      value={filterLaporan.jenis_tagihan}
                      onChange={(e) => setFilterLaporan({ ...filterLaporan, jenis_tagihan: e.target.value })}
                      className="sd-admin-select"
                    >
                      <option value="">Semua Jenis Tagihan</option>
                      <option value="SPP">SPP</option>
                      <option value="Sarana dan Prasarana">Sarana dan Prasarana</option>
                      <option value="Operasional Pembelajaran">Operasional Pembelajaran</option>
                      <option value="Aktivitas Penunjang">Aktivitas Penunjang</option>
                      <option value="Seragam">Seragam</option>
                      <option value="Uang Gedung">Uang Gedung</option>
                      <option value="Registrasi Ulang">Registrasi Ulang</option>
                    </select>

                    <select
                      value={filterLaporan.status}
                      onChange={(e) => setFilterLaporan({ ...filterLaporan, status: e.target.value })}
                      className="sd-admin-select"
                    >
                      <option value="">Semua Status</option>
                      <option value="Berhasil">Berhasil</option>
                      <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                    </select>
                  </div>
                </div>

              {/* Tabel Rincian Laporan */}
              <div className="sd-admin-table-container">
                <table className="sd-admin-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>No. Transaksi</th>
                      <th>No. Tagihan</th>
                      <th>Nama Siswa</th>
                      <th>Kelas</th>
                      <th>Pos Tagihan</th>
                      <th>Nominal Terbayar</th>
                      <th>Metode</th>
                      <th>Tanggal</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dataLaporan?.rincian || []).length > 0 ? (
                      dataLaporan.rincian.map((item, idx) => (
                        <tr key={item.id}>
                          <td>{idx + 1}</td>
                          <td>
                            <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>
                              {item.nomor_transaksi}
                            </span>
                          </td>
                          <td>
                            <span style={{ fontSize: '0.72rem', color: '#64748B', fontFamily: 'monospace' }}>
                              {item.nomor_tagihan}
                            </span>
                          </td>
                          <td>
                            <strong style={{ color: '#0F172A' }}>{item.nama_siswa}</strong>
                          </td>
                          <td>{item.kelas}</td>
                          <td>
                            <span className="sd-badge sd-badge-purple">{item.kategori_tagihan}</span>
                          </td>
                          <td>
                            <strong>{formatRupiah(item.nominal)}</strong>
                          </td>
                          <td>{item.metode_pembayaran}</td>
                          <td>{formatTanggalIndo(item.dibuat_pada)}</td>
                          <td>
                            <span
                              className={`sd-badge ${item.status_transaksi === 'Berhasil'
                                ? 'sd-badge-success'
                                : 'sd-badge-warning'
                                }`}
                            >
                              {item.status_transaksi}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                          Tidak ada data laporan yang sesuai filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            </div>
          )}

          {/* =====================================================================
              MODUL 9: TABUNGAN SISWA
              ===================================================================== */}
          {tabAktif === 'tabungan' && (
            <div className="sd-admin-card">
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Tabungan Siswa SD Qita</h3>
                  <p className="sd-admin-card-subtitle">
                    Pemantauan saldo tabungan digital siswa dan mutasi penggunaan untuk tagihan sekolah
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setSubTabTabungan('saldo')}
                    className={`sd-btn ${subTabTabungan === 'saldo' ? 'sd-btn-primary' : 'sd-btn-secondary'}`}
                  >
                    Saldo Nasabah
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTabTabungan('mutasi')}
                    className={`sd-btn ${subTabTabungan === 'mutasi' ? 'sd-btn-primary' : 'sd-btn-secondary'}`}
                  >
                    Riwayat Mutasi
                  </button>
                </div>
              </div>

              {/* 4 Kartu Metrik Tabungan */}
              <div className="sd-admin-stat-grid" style={{ marginBottom: '20px' }}>
                <div className="sd-admin-stat-card">
                  <span className="sd-admin-stat-label">Total Saldo Terhimpun</span>
                  <div className="sd-admin-stat-value" style={{ color: '#166534' }}>
                    {formatRupiah(dataTabungan?.ringkasan?.total_saldo || 0)}
                  </div>
                  <div className="sd-admin-stat-desc">Saldo simpanan aktif siswa</div>
                </div>
                <div className="sd-admin-stat-card">
                  <span className="sd-admin-stat-label">Total Setoran Masuk</span>
                  <div className="sd-admin-stat-value" style={{ color: '#16A34A' }}>
                    {formatRupiah(dataTabungan?.ringkasan?.total_setoran || 0)}
                  </div>
                  <div className="sd-admin-stat-desc">Top-up saldo tabungan</div>
                </div>
                <div className="sd-admin-stat-card">
                  <span className="sd-admin-stat-label">Total Penggunaan</span>
                  <div className="sd-admin-stat-value" style={{ color: '#D97706' }}>
                    {formatRupiah(dataTabungan?.ringkasan?.total_penggunaan || 0)}
                  </div>
                  <div className="sd-admin-stat-desc">Dipakai untuk bayar SPP & tagihan</div>
                </div>
                <div className="sd-admin-stat-card">
                  <span className="sd-admin-stat-label">Jumlah Rekening</span>
                  <div className="sd-admin-stat-value">
                    {dataTabungan?.ringkasan?.jumlah_nasabah || 0}
                  </div>
                  <div className="sd-admin-stat-desc">Siswa memiliki tabungan aktif</div>
                </div>
              </div>

              {/* Toolbar Pencarian */}
              <div className="sd-admin-toolbar">
                <div className="sd-admin-search-box">
                  <Search size={16} style={{ color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Cari nama siswa, no registrasi tabungan..."
                    value={cariTabungan}
                    onChange={(e) => setCariTabungan(e.target.value)}
                    className="sd-admin-search-input"
                  />
                </div>
              </div>

              {/* Sub-tab 1: Saldo Tabungan */}
              {subTabTabungan === 'saldo' && (
                <div className="sd-admin-table-container">
                  <table className="sd-admin-table">
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>No. Rekening</th>
                        <th>No. Registrasi</th>
                        <th>Nama Siswa</th>
                        <th>Kelas</th>
                        <th>Saldo Aktif</th>
                        <th>Pembaruan Terakhir</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dataTabungan?.daftar_siswa || []).length > 0 ? (
                        dataTabungan.daftar_siswa.map((item, idx) => (
                          <tr key={item.id}>
                            <td>{idx + 1}</td>
                            <td>
                              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#166534' }}>
                                {item.nomor_rekening}
                              </span>
                            </td>
                            <td>{item.nomor_registrasi}</td>
                            <td>
                              <strong style={{ color: '#0F172A' }}>{item.nama_siswa}</strong>
                            </td>
                            <td>
                              <span className="sd-badge sd-badge-purple">{item.kelas}</span>
                            </td>
                            <td>
                              <strong style={{ color: '#16A34A', fontSize: '0.95rem' }}>
                                {formatRupiah(item.saldo)}
                              </strong>
                            </td>
                            <td>{formatTanggalIndo(item.diperbarui_pada)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                            Belum ada data tabungan siswa.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Sub-tab 2: Mutasi Transaksi Tabungan */}
              {subTabTabungan === 'mutasi' && (
                <div className="sd-admin-table-container">
                  <table className="sd-admin-table">
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>No. Transaksi</th>
                        <th>Nama Siswa</th>
                        <th>Tipe</th>
                        <th>Nominal</th>
                        <th>Saldo Sebelum</th>
                        <th>Saldo Sesudah</th>
                        <th>Keterangan</th>
                        <th>Tanggal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dataTabungan?.riwayat_mutasi || []).length > 0 ? (
                        dataTabungan.riwayat_mutasi.map((item, idx) => (
                          <tr key={item.id}>
                            <td>{idx + 1}</td>
                            <td>
                              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>
                                {item.nomor_transaksi}
                              </span>
                            </td>
                            <td>{item.nama_siswa}</td>
                            <td>
                              <span
                                className={`sd-badge ${item.tipe_transaksi === 'Setoran'
                                  ? 'sd-badge-success'
                                  : 'sd-badge-warning'
                                  }`}
                              >
                                {item.tipe_transaksi}
                              </span>
                            </td>
                            <td>
                              <strong style={{ color: item.tipe_transaksi === 'Setoran' ? '#16A34A' : '#DC2626' }}>
                                {item.tipe_transaksi === 'Setoran' ? '+' : '-'} {formatRupiah(item.nominal)}
                              </strong>
                            </td>
                            <td>{formatRupiah(item.saldo_sebelum)}</td>
                            <td>{formatRupiah(item.saldo_sesudah)}</td>
                            <td>{item.keterangan}</td>
                            <td>{formatTanggalIndo(item.dibuat_pada)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={9} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px' }}>
                            Belum ada riwayat mutasi tabungan.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* =====================================================================
              MODUL 10: PROFIL SEKOLAH
              ===================================================================== */}
          {/* =====================================================================
              MODUL PENGELUARAN OPERASIONAL SEKOLAH
              ===================================================================== */}
          {tabAktif === 'pengeluaran' && (
            <ModulPengeluaranAdmin
              tampilkanNotif={tampilkanNotif}
              formatRupiah={formatRupiah}
              formatTanggalIndo={formatTanggalIndo}
            />
          )}

          {/* =====================================================================
              MODUL 10: PROFIL SEKOLAH
              ===================================================================== */}
          {tabAktif === 'profil-sekolah' && (
            <div className="sd-admin-card" style={{ maxWidth: '860px' }}>
              <div className="sd-admin-card-header">
                <div>
                  <h3 className="sd-admin-card-title">Informasi & Profil Sekolah</h3>
                  <p className="sd-admin-card-subtitle">
                    Pengaturan identitas sekolah, visi, misi, deskripsi, kontak, dan pimpinan
                  </p>
                </div>
              </div>

              <form onSubmit={simpanProfilSekolah}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="sd-form-grid-2">
                    <div className="sd-form-group">
                      <label className="sd-form-label">Nama Sekolah Resmi</label>
                      <input
                        type="text"
                        value={dataProfilSekolah.nama_sekolah || ''}
                        onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, nama_sekolah: e.target.value })}
                        className="sd-form-input"
                        required
                      />
                    </div>
                    <div className="sd-form-group">
                      <label className="sd-form-label">NPSN & Akreditasi</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <input
                          type="text"
                          placeholder="NPSN"
                          value={dataProfilSekolah.npsn || ''}
                          onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, npsn: e.target.value })}
                          className="sd-form-input"
                        />
                        <input
                          type="text"
                          placeholder="Akreditasi"
                          value={dataProfilSekolah.akreditasi || ''}
                          onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, akreditasi: e.target.value })}
                          className="sd-form-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="sd-form-grid-2">
                    <div className="sd-form-group">
                      <label className="sd-form-label">Nama Kepala Sekolah</label>
                      <input
                        type="text"
                        value={dataProfilSekolah.nama_kepala_sekolah || ''}
                        onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, nama_kepala_sekolah: e.target.value })}
                        className="sd-form-input"
                      />
                    </div>
                    <div className="sd-form-group">
                      <label className="sd-form-label">Nomor Telepon / WhatsApp Resmi</label>
                      <input
                        type="text"
                        value={dataProfilSekolah.nomor_telepon || ''}
                        onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, nomor_telepon: e.target.value })}
                        className="sd-form-input"
                      />
                    </div>
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Email Resmi</label>
                    <input
                      type="email"
                      value={dataProfilSekolah.email_resmi || ''}
                      onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, email_resmi: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Alamat Lengkap & Lokasi Sekolah</label>
                    <textarea
                      rows={2}
                      value={dataProfilSekolah.alamat_lengkap || ''}
                      onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, alamat_lengkap: e.target.value })}
                      className="sd-form-textarea"
                    />
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Visi Sekolah</label>
                    <textarea
                      rows={2}
                      value={dataProfilSekolah.visi || ''}
                      onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, visi: e.target.value })}
                      className="sd-form-textarea"
                    />
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Misi Sekolah</label>
                    <textarea
                      rows={4}
                      value={dataProfilSekolah.misi || ''}
                      onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, misi: e.target.value })}
                      className="sd-form-textarea"
                    />
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Sejarah Singkat & Komitmen SD Qita</label>
                    <textarea
                      rows={3}
                      value={dataProfilSekolah.sejarah_singkat || ''}
                      onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, sejarah_singkat: e.target.value })}
                      className="sd-form-textarea"
                    />
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Sambutan Kepala Sekolah</label>
                    <textarea
                      rows={3}
                      value={dataProfilSekolah.sambutan_kepala_sekolah || ''}
                      onChange={(e) => setDataProfilSekolah({ ...dataProfilSekolah, sambutan_kepala_sekolah: e.target.value })}
                      className="sd-form-textarea"
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                      {sedangSimpan ? 'Menyimpan...' : 'Simpan Perubahan Profil Sekolah'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* =========================================================================
              MODUL 11: MASTER TARIF SEKOLAH (FORM INPUT TARIF SATU PER SATU)
              ========================================================================= */}
          {tabAktif === 'master-tarif' && (() => {
            const toNum = (v) => (v !== '' && v !== null && v !== undefined && !Number.isNaN(Number(v)) ? Number(v) : null);
            const sarpras = toNum(tarifForm.pengembangan_sarpras);
            const ops = toNum(tarifForm.operasional_pembelajaran_sdm);
            const akt = toNum(tarifForm.kegiatan_penunjang);
            const pa = toNum(tarifForm.seragam_putra);
            const pi = toNum(tarifForm.seragam_putri);
            const dasarLengkap = sarpras !== null && ops !== null && akt !== null;
            const dasar = dasarLengkap ? sarpras + ops + akt : null;

            const isInklusi = tarifPilihan.jalur_pendaftaran === 'Inklusi';
            const sppInk = toNum(tarifForm.spp_bulanan);
            const sppA = toNum(tarifForm.pilihan_skema_a);
            const sppB = toNum(tarifForm.pilihan_skema_b);
            const sppC = toNum(tarifForm.pilihan_skema_c);

            const fieldKomponen = isInklusi
              ? [
                ['spp_bulanan', `SPP Bulanan (Kategori ${tarifPilihan.kategori_pendampingan})`],
                ['pengembangan_sarpras', 'Sarpras (Pengembangan & Pemeliharaan)'],
                ['operasional_pembelajaran_sdm', 'Operasional Pembelajaran & SDM'],
                ['kegiatan_penunjang', 'Aktivitas Penunjang'],
                ['seragam_putra', 'Seragam Putra'],
                ['seragam_putri', 'Seragam Putri'],
              ]
              : [
                ['pilihan_skema_a', 'SPP Pilihan A'],
                ['pilihan_skema_b', 'SPP Pilihan B'],
                ['pilihan_skema_c', 'SPP Pilihan C'],
                ['pengembangan_sarpras', 'Sarpras (Pengembangan & Pemeliharaan)'],
                ['operasional_pembelajaran_sdm', 'Operasional Pembelajaran & SDM'],
                ['kegiatan_penunjang', 'Aktivitas Penunjang'],
                ['seragam_putra', 'Seragam Putra'],
                ['seragam_putri', 'Seragam Putri'],
              ];

            const hitungTotal = (spp) => {
              if (dasar === null || spp === null) return { putra: null, putri: null };
              return {
                putra: pa !== null ? dasar + spp + pa : null,
                putri: pi !== null ? dasar + spp + pi : null,
              };
            };

            return (
              <div className="sd-admin-card" style={{ maxWidth: '880px' }}>
                <div className="sd-admin-card-header">
                  <div>
                    <h3 className="sd-admin-card-title">Master Tarif Sekolah</h3>
                    <p className="sd-admin-card-subtitle">
                      Pilih tahun ajaran, jalur, dan gelombang untuk melihat atau memperbarui tarif sekolah secara langsung
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span className={`sd-badge ${tarifForm.status_konfigurasi === 'Terkonfigurasi' ? 'sd-badge-success' : 'sd-badge-warning'}`}>
                      {tarifForm.status_konfigurasi}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDataForm({
                          tahun_ajaran: '',
                          jalur_pendaftaran: tarifPilihan.jalur_pendaftaran || 'Reguler',
                          gelombang_pendaftaran: tarifPilihan.gelombang_pendaftaran || 'Gelombang 1',
                          kategori_pendampingan: 'A',
                          spp_bulanan: '',
                          pilihan_skema_a: '',
                          pilihan_skema_b: '',
                          pilihan_skema_c: '',
                          pengembangan_sarpras: '',
                          operasional_pembelajaran_sdm: '',
                          kegiatan_penunjang: '',
                          seragam_putra: '',
                          seragam_putri: '',
                          catatan: '',
                        });
                        setModalBuka('tambah_master_tarif');
                      }}
                      className="sd-btn sd-btn-primary sd-btn-sm"
                    >
                      <Plus size={15} />
                      <span>Tambah Master Tarif</span>
                    </button>
                  </div>
                </div>

                <form onSubmit={simpanMasterTarifLangsung} style={{ padding: '4px 0' }}>
                  {/* LANGKAH 1-3: PILIH TAHUN AJARAN, JALUR, GELOMBANG (+ KATEGORI INKLUSI) */}
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px', marginBottom: '18px' }}>
                    <div className="sd-form-grid-2" style={{ gap: '14px' }}>
                      <div className="sd-form-group" style={{ margin: 0 }}>
                        <label className="sd-form-label">1. Tahun Ajaran</label>
                        <select
                          value={tarifPilihan.tahun_ajaran}
                          onChange={(e) => setTarifPilihan({ ...tarifPilihan, tahun_ajaran: e.target.value })}
                          className="sd-form-select"
                        >
                          {Array.from(
                            new Set([
                              '2028/2029',
                              '2027/2028',
                              '2026/2027',
                              ...masterTarifList.map((r) => r.tahun_ajaran).filter(Boolean),
                              tarifPilihan.tahun_ajaran,
                            ])
                          )
                            .sort()
                            .reverse()
                            .map((ta) => (
                              <option key={ta} value={ta}>
                                {ta}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="sd-form-group" style={{ margin: 0 }}>
                        <label className="sd-form-label">2. Jalur Pendaftaran</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {['Reguler', 'Inklusi'].map((j) => (
                            <button
                              key={j}
                              type="button"
                              onClick={() => setTarifPilihan({ ...tarifPilihan, jalur_pendaftaran: j })}
                              className={`sd-btn ${tarifPilihan.jalur_pendaftaran === j ? 'sd-btn-primary' : 'sd-btn-secondary'}`}
                              style={{ flex: 1 }}
                            >
                              {j}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="sd-form-grid-2" style={{ gap: '14px', marginTop: '14px' }}>
                      <div className="sd-form-group" style={{ margin: 0 }}>
                        <label className="sd-form-label">3. Gelombang Pendaftaran</label>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {['Gelombang 1', 'Gelombang 2', 'Gelombang 3'].map((g, idx) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setTarifPilihan({ ...tarifPilihan, gelombang_pendaftaran: g })}
                              className={`sd-btn sd-btn-sm ${tarifPilihan.gelombang_pendaftaran === g ? 'sd-btn-primary' : 'sd-btn-secondary'}`}
                              style={{ flex: 1 }}
                            >
                              Gel. {idx + 1}
                            </button>
                          ))}
                        </div>
                      </div>

                      {isInklusi && (
                        <div className="sd-form-group" style={{ margin: 0 }}>
                          <label className="sd-form-label">4. Kategori Pendampingan (Inklusi)</label>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {['A', 'B', 'C'].map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setTarifPilihan({ ...tarifPilihan, kategori_pendampingan: k })}
                                className={`sd-btn sd-btn-sm ${tarifPilihan.kategori_pendampingan === k ? 'sd-btn-primary' : 'sd-btn-secondary'}`}
                                style={{ flex: 1 }}
                              >
                                Kategori {k}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {isInklusi && (
                      <div style={{ marginTop: '10px', fontSize: '0.78rem', color: '#1E3A8A' }}>
                        Kategori A, B, dan C merepresentasikan tingkat kebutuhan pendampingan anak berdasarkan asesmen tim sekolah.
                      </div>
                    )}
                  </div>

                  {/* LANGKAH 4-5: KOMPONEN BIAYA TERISI OTOMATIS */}
                  <div className="sd-form-grid-2" style={{ gap: '14px' }}>
                    {fieldKomponen.map(([key, label]) => {
                      const kosong = tarifForm[key] === '' || tarifForm[key] === null || tarifForm[key] === undefined;
                      return (
                        <div key={key} className="sd-form-group">
                          <label className="sd-form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>{label}</span>
                            {kosong && (
                              <span style={{ fontSize: '0.72rem', color: '#B45309', fontWeight: 500 }}>
                                Belum Dikonfigurasi
                              </span>
                            )}
                          </label>
                          <input
                            type="number"
                            min={0}
                            placeholder="Belum Dikonfigurasi"
                            value={kosong ? '' : tarifForm[key]}
                            onChange={(e) => setTarifForm({ ...tarifForm, [key]: e.target.value })}
                            className="sd-form-input"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* LANGKAH 6: PERHITUNGAN TOTAL OTOMATIS */}
                  <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '14px 16px', marginTop: '6px', marginBottom: '16px', fontSize: '0.84rem' }}>
                    <div style={{ fontWeight: 700, color: '#166534', marginBottom: '8px' }}>
                      Total Biaya Tahun Pertama (Dihitung Otomatis)
                    </div>
                    {isInklusi ? (
                      (() => {
                        const tot = hitungTotal(sppInk);
                        return (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', color: '#1E293B' }}>
                            <span>Putra: <strong>{tot.putra !== null ? formatRupiah(tot.putra) : 'Belum Dikonfigurasi'}</strong></span>
                            <span>Putri: <strong>{tot.putri !== null ? formatRupiah(tot.putri) : 'Belum Dikonfigurasi'}</strong></span>
                          </div>
                        );
                      })()
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#1E293B' }}>
                        {[
                          ['SPP Pilihan A', sppA],
                          ['SPP Pilihan B', sppB],
                          ['SPP Pilihan C', sppC],
                        ].map(([namaSkema, sppVal]) => {
                          const tot = hitungTotal(sppVal);
                          return (
                            <div key={namaSkema} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                              <span style={{ minWidth: '110px', fontWeight: 600 }}>{namaSkema}:</span>
                              <span>
                                Putra: <strong>{tot.putra !== null ? formatRupiah(tot.putra) : <em style={{ color: '#94A3B8', fontWeight: 400 }}>Belum Dikonfigurasi</em>}</strong>
                              </span>
                              <span>
                                Putri: <strong>{tot.putri !== null ? formatRupiah(tot.putri) : <em style={{ color: '#94A3B8', fontWeight: 400 }}>Belum Dikonfigurasi</em>}</strong>
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* LANGKAH 7: SIMPAN TARIF */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      {tarifForm.diperbarui_oleh ? `Terakhir diperbarui oleh: ${tarifForm.diperbarui_oleh}` : 'Data tarif tersimpan langsung ke MySQL.'}
                    </span>
                    <button type="submit" disabled={sedangSimpanTarif} className="sd-btn sd-btn-primary">
                      {sedangSimpanTarif ? 'Menyimpan...' : 'Simpan Tarif'}
                    </button>
                  </div>
                </form>
              </div>
            );
          })()}
        </main>
      </div>

      {/* =========================================================================
          MODAL 1: FORM PENDAFTARAN SISWA BARU (TAMBAH / EDIT)
          ========================================================================= */}
      {(modalBuka === 'tambah_pendaftaran' || modalBuka === 'edit_pendaftaran') && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">
                {modalBuka === 'edit_pendaftaran' ? 'Edit Data Calon Siswa & Wali' : 'Tambah Calon Siswa Baru'}
              </h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanPendaftaran}>
              <div className="sd-admin-modal-body">
                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Lengkap Calon Siswa</label>
                  <input
                    type="text"
                    value={dataForm.nama_lengkap_anak || ''}
                    onChange={(e) => setDataForm({ ...dataForm, nama_lengkap_anak: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nama Panggilan</label>
                    <input
                      type="text"
                      value={dataForm.nama_panggilan || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nama_panggilan: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Jenis Kelamin</label>
                    <select
                      value={dataForm.jenis_kelamin || 'Laki-laki'}
                      onChange={(e) => setDataForm({ ...dataForm, jenis_kelamin: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tempat Lahir</label>
                    <input
                      type="text"
                      value={dataForm.tempat_lahir || ''}
                      onChange={(e) => setDataForm({ ...dataForm, tempat_lahir: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tanggal Lahir</label>
                    <input
                      type="date"
                      value={dataForm.tanggal_lahir ? dataForm.tanggal_lahir.slice(0, 10) : ''}
                      onChange={(e) => setDataForm({ ...dataForm, tanggal_lahir: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Orang Tua / Wali</label>
                  <input
                    type="text"
                    value={dataForm.nama_orang_tua_wali || ''}
                    onChange={(e) => setDataForm({ ...dataForm, nama_orang_tua_wali: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nomor WhatsApp Aktif</label>
                    <input
                      type="text"
                      value={dataForm.nomor_whatsapp || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nomor_whatsapp: e.target.value })}
                      className="sd-form-input"
                      required
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Pilihan Program</label>
                    <select
                      value={dataForm.pilihan_program || 'Reguler Bilingual Berkarakter'}
                      onChange={(e) => setDataForm({ ...dataForm, pilihan_program: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="Reguler Bilingual Berkarakter">Reguler Bilingual Berkarakter</option>
                      <option value="Tahfidz & Karakter Qur'ani">Tahfidz & Karakter Qur'ani</option>
                    </select>
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Alamat Domisili</label>
                  <textarea
                    rows={2}
                    value={dataForm.alamat_domisili || ''}
                    onChange={(e) => setDataForm({ ...dataForm, alamat_domisili: e.target.value })}
                    className="sd-form-textarea"
                  />
                </div>

                {modalBuka === 'edit_pendaftaran' && dataForm.id && (
                  <div className="sd-form-group" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #E2E8F0' }}>
                    <label className="sd-form-label" style={{ marginBottom: '8px', display: 'block' }}>
                      Berkas Dokumen Persyaratan PPDB
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                      {[
                        { key: 'kk', label: 'Kartu Keluarga (KK)' },
                        { key: 'akta', label: 'Akta Kelahiran' },
                        { key: 'foto', label: 'Pasfoto Calon Siswa' },
                        { key: 'ijazah_tk', label: 'Ijazah / Ket. TK' },
                      ].map((dok) => {
                        const ada = Boolean(dataForm.status_dokumen?.[dok.key] || dataForm[`dokumen_${dok.key}`]);
                        return (
                          <button
                            key={dok.key}
                            type="button"
                            disabled={!ada}
                            onClick={() => bukaDokumenPpdb(dataForm.id, dok.key, `${dok.label} — ${dataForm.nama_lengkap_anak || ''}`)}
                            className="sd-btn sd-btn-secondary sd-btn-sm"
                            style={{ justifyContent: 'space-between', opacity: ada ? 1 : 0.55 }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <FileText size={13} />
                              <span>{dok.label}</span>
                            </span>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: ada ? '#166534' : '#64748B' }}>
                              {ada ? 'Lihat' : 'Kosong'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: UBAH STATUS PENDAFTARAN
          ========================================================================= */}
      {modalBuka === 'status_pendaftaran' && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Perbarui Status Pendaftaran</h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanPendaftaran}>
              <div className="sd-admin-modal-body">
                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.8rem' }}>
                  <div><strong>Calon Siswa:</strong> {dataForm.nama_lengkap_anak}</div>
                  <div><strong>No. Registrasi:</strong> {dataForm.nomor_registrasi}</div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Pilih Status Baru</label>
                  <select
                    value={dataForm.status_pendaftaran || 'Menunggu Verifikasi'}
                    onChange={(e) => setDataForm({ ...dataForm, status_pendaftaran: e.target.value })}
                    className="sd-form-select"
                  >
                    <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                    <option value="Diverifikasi">Diverifikasi</option>
                    <option value="Jadwal Wawancara">Jadwal Wawancara</option>
                    <option value="Diterima">Diterima</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                  {dataForm.status_pendaftaran === 'Diterima' && (
                    <div style={{ marginTop: '8px', fontSize: '0.76rem', color: '#166534', background: '#F0FDF4', padding: '8px 12px', borderRadius: '6px', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={14} />
                      <span>Calon siswa otomatis dimasukkan ke menu <strong>Data Siswa</strong> sebagai siswa aktif.</span>
                    </div>
                  )}
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Catatan Admin (Opsional)</label>
                  <textarea
                    rows={3}
                    placeholder="Contoh: Berkas telah diverifikasi lengkap. Silakan hadir pada jadwal wawancara."
                    value={dataForm.catatan_admin || ''}
                    onChange={(e) => setDataForm({ ...dataForm, catatan_admin: e.target.value })}
                    className="sd-form-textarea"
                  />
                </div>
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Perbarui Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: TAMBAH / EDIT / CATAT HASIL WAWANCARA
          ========================================================================= */}
      {(modalBuka === 'tambah_wawancara' || modalBuka === 'edit_wawancara' || modalBuka === 'hasil_wawancara') && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">
                {modalBuka === 'hasil_wawancara'
                  ? 'Catat Hasil Observasi & Wawancara'
                  : modalBuka === 'edit_wawancara'
                    ? 'Edit Jadwal Wawancara'
                    : 'Tambah Jadwal Wawancara'}
              </h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanWawancara}>
              <div className="sd-admin-modal-body">
                {modalBuka === 'tambah_wawancara' && menungguJadwalList.length > 0 && (
                  <div className="sd-form-group">
                    <label className="sd-form-label">Pilih Calon Siswa Baru</label>
                    <select
                      className="sd-form-select"
                      value={dataForm.nomor_registrasi || ''}
                      onChange={(e) => {
                        const noReg = e.target.value;
                        if (!noReg) {
                          setDataForm(prev => ({
                            ...prev,
                            nomor_registrasi: '',
                            nama_calon_siswa: '',
                            nama_orang_tua_wali: '',
                            nomor_whatsapp: '',
                          }));
                          return;
                        }
                        const terpilih = menungguJadwalList.find(s => s.nomor_registrasi === noReg);
                        if (terpilih) {
                          setDataForm(prev => ({
                            ...prev,
                            nomor_registrasi: terpilih.nomor_registrasi,
                            nama_calon_siswa: terpilih.nama_lengkap_anak,
                            nama_orang_tua_wali: terpilih.nama_orang_tua_wali,
                            nomor_whatsapp: terpilih.nomor_whatsapp,
                          }));
                        }
                      }}
                    >
                      <option value="">-- Pilih Calon Siswa Baru --</option>
                      {menungguJadwalList.map((sw) => (
                        <option key={sw.nomor_registrasi} value={sw.nomor_registrasi}>
                          {sw.nama_lengkap_anak}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Calon Siswa</label>
                  <input
                    type="text"
                    value={dataForm.nama_calon_siswa || ''}
                    onChange={(e) => setDataForm({ ...dataForm, nama_calon_siswa: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nama Orang Tua / Wali</label>
                    <input
                      type="text"
                      value={dataForm.nama_orang_tua_wali || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nama_orang_tua_wali: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nomor WhatsApp</label>
                    <input
                      type="text"
                      value={dataForm.nomor_whatsapp || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nomor_whatsapp: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tanggal Wawancara</label>
                    <input
                      type="date"
                      value={dataForm.tanggal_wawancara ? dataForm.tanggal_wawancara.slice(0, 10) : ''}
                      onChange={(e) => setDataForm({ ...dataForm, tanggal_wawancara: e.target.value })}
                      className="sd-form-input"
                      required
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Waktu Mulai (WIB)</label>
                    <input
                      type="text"
                      placeholder="Contoh: 08:30"
                      value={dataForm.waktu_mulai ?? ''}
                      onChange={(e) => setDataForm({ ...dataForm, waktu_mulai: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Lokasi / Ruangan</label>
                    <input
                      type="text"
                      placeholder="Contoh: Ruang Konsultasi & Observasi SD Qita"
                      value={dataForm.lokasi_ruangan ?? ''}
                      onChange={(e) => setDataForm({ ...dataForm, lokasi_ruangan: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Pewawancara</label>
                    <input
                      type="text"
                      placeholder="Contoh: Tim Guru BK SD Qita"
                      value={dataForm.pewawancara ?? ''}
                      onChange={(e) => setDataForm({ ...dataForm, pewawancara: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                {modalBuka === 'hasil_wawancara' && (
                  <>
                    <div className="sd-form-grid-2">
                      <div className="sd-form-group">
                        <label className="sd-form-label">Status Jadwal</label>
                        <select
                          value={dataForm.status || 'Selesai'}
                          onChange={(e) => setDataForm({ ...dataForm, status: e.target.value })}
                          className="sd-form-select"
                        >
                          <option value="Dijadwalkan">Dijadwalkan</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                      </div>
                      <div className="sd-form-group">
                        <label className="sd-form-label">Hasil Observasi / Rekomendasi</label>
                        <select
                          value={dataForm.hasil_wawancara || 'Lolos'}
                          onChange={(e) => setDataForm({ ...dataForm, hasil_wawancara: e.target.value })}
                          className="sd-form-select"
                        >
                          <option value="Belum Ada">Belum Ada</option>
                          <option value="Lolos">Lolos</option>
                          <option value="Pertimbangan">Pertimbangan</option>
                          <option value="Tidak Lolos">Tidak Lolos</option>
                        </select>
                      </div>
                    </div>

                    <div className="sd-form-group">
                      <label className="sd-form-label">Catatan Hasil Observasi Anak & Harapan Wali</label>
                      <textarea
                        rows={3}
                        placeholder="Contoh: Kemandirian ananda sangat baik, ramah dan santun. Disarankan masuk kelas Tahfidz."
                        value={dataForm.catatan_hasil || ''}
                        onChange={(e) => setDataForm({ ...dataForm, catatan_hasil: e.target.value })}
                        className="sd-form-textarea"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Simpan Jadwal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: TAMBAH / EDIT DATA SISWA
          ========================================================================= */}
      {(modalBuka === 'tambah_siswa' || modalBuka === 'edit_siswa') && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">
                {modalBuka === 'edit_siswa' ? 'Edit Data Siswa' : 'Tambah Data Siswa Baru'}
              </h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanSiswa}>
              <div className="sd-admin-modal-body">
                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">NISN Siswa</label>
                    <input
                      type="text"
                      placeholder="Contoh: 0192837461"
                      value={dataForm.nisn || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nisn: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">No. Registrasi PPDB</label>
                    <input
                      type="text"
                      placeholder="Contoh: REG-2026-1953"
                      value={dataForm.nomor_registrasi || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nomor_registrasi: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Lengkap Siswa</label>
                  <input
                    type="text"
                    value={dataForm.nama_lengkap || ''}
                    onChange={(e) => setDataForm({ ...dataForm, nama_lengkap: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nama Panggilan</label>
                    <input
                      type="text"
                      value={dataForm.nama_panggilan || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nama_panggilan: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Jenis Kelamin</label>
                    <select
                      value={dataForm.jenis_kelamin || 'Laki-laki'}
                      onChange={(e) => setDataForm({ ...dataForm, jenis_kelamin: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tempat Lahir</label>
                    <input
                      type="text"
                      placeholder="Contoh: Purwokerto"
                      value={dataForm.tempat_lahir || ''}
                      onChange={(e) => setDataForm({ ...dataForm, tempat_lahir: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tanggal Lahir</label>
                    <input
                      type="date"
                      value={(dataForm.tanggal_lahir || '').slice(0, 10)}
                      onChange={(e) => setDataForm({ ...dataForm, tanggal_lahir: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Kelas</label>
                    <select
                      value={dataForm.kelas || 'Kelas 1 Thayyibah'}
                      onChange={(e) => setDataForm({ ...dataForm, kelas: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="Kelas 1 Thayyibah">Kelas 1 Thayyibah</option>
                      <option value="Kelas 1 Firdaus">Kelas 1 Firdaus</option>
                      <option value="Kelas 2 Thayyibah">Kelas 2 Thayyibah</option>
                      <option value="Kelas 3 Thayyibah">Kelas 3 Thayyibah</option>
                    </select>
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Program</label>
                    <select
                      value={dataForm.program || 'Reguler Bilingual Berkarakter'}
                      onChange={(e) => setDataForm({ ...dataForm, program: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="Reguler Bilingual Berkarakter">Reguler Bilingual Berkarakter</option>
                      <option value="Tahfidz & Karakter Qur'ani">Tahfidz & Karakter Qur'ani</option>
                    </select>
                  </div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nama Orang Tua / Wali</label>
                    <input
                      type="text"
                      value={dataForm.nama_orang_tua_wali || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nama_orang_tua_wali: e.target.value })}
                      className="sd-form-input"
                      required
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nomor WhatsApp</label>
                    <input
                      type="text"
                      value={dataForm.nomor_whatsapp || ''}
                      onChange={(e) => setDataForm({ ...dataForm, nomor_whatsapp: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Alamat Rumah</label>
                  <textarea
                    rows={2}
                    value={dataForm.alamat || ''}
                    onChange={(e) => setDataForm({ ...dataForm, alamat: e.target.value })}
                    className="sd-form-textarea"
                  />
                </div>
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Simpan Data Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 5: BUAT PENGGUNA BARU & RESET KATA SANDI
          ========================================================================= */}
      {modalBuka === 'tambah_pengguna' && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Buat Akun Pengguna Baru</h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanPengguna}>
              <div className="sd-admin-modal-body">
                <div className="sd-form-group">
                  <label className="sd-form-label">Peran Pengguna</label>
                  <select
                    value={dataForm.peran || 'siswa'}
                    onChange={(e) => setDataForm({ ...dataForm, peran: e.target.value })}
                    className="sd-form-select"
                  >
                    <option value="siswa">Orang Tua / Wali Siswa</option>
                    <option value="admin">Administrator Sekolah</option>
                  </select>
                </div>

                {dataForm.peran === 'siswa' && daftarBelumPunyaAkun.length > 0 && (
                  <div className="sd-form-group">
                    <label className="sd-form-label">
                      Pilih Calon Siswa / Wali ({daftarBelumPunyaAkun.length} belum dibuatkan akun)
                    </label>
                    <select
                      className="sd-form-select"
                      value={dataForm.nama_pengguna || ''}
                      onChange={(e) => {
                        const noReg = e.target.value;
                        if (!noReg) {
                          setDataForm(prev => ({
                            ...prev,
                            nama_pengguna: '',
                            nama_lengkap: '',
                            id_pendaftaran: null,
                          }));
                          return;
                        }
                        const terpilih = daftarBelumPunyaAkun.find(s => s.nomor_registrasi === noReg);
                        if (terpilih) {
                          setDataForm(prev => ({
                            ...prev,
                            id_pendaftaran: terpilih.id,
                            nama_pengguna: terpilih.nomor_registrasi,
                            nama_lengkap: `${terpilih.nama_orang_tua_wali} (Wali ${terpilih.nama_lengkap_anak})`,
                            kata_sandi: prev.kata_sandi || '123456',
                          }));
                        }
                      }}
                    >
                      <option value="">-- Pilih Siswa / Wali Belum Punya Akun --</option>
                      {daftarBelumPunyaAkun.map((sw) => (
                        <option key={sw.nomor_registrasi} value={sw.nomor_registrasi}>
                          {sw.nama_lengkap_anak} ({sw.nomor_registrasi}) - {sw.status_pendaftaran}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Pengguna (Username / No. Registrasi)</label>
                  <input
                    type="text"
                    placeholder={dataForm.peran === 'admin' ? 'Contoh: admin_tatausaha' : 'Contoh: REG-2026-9901'}
                    value={dataForm.nama_pengguna || ''}
                    onChange={(e) => setDataForm({ ...dataForm, nama_pengguna: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Lengkap</label>
                  <input
                    type="text"
                    placeholder="Contoh: Bpk. Bambang Pamungkas"
                    value={dataForm.nama_lengkap || ''}
                    onChange={(e) => setDataForm({ ...dataForm, nama_lengkap: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Kata Sandi Awal</label>
                  <input
                    type="password"
                    placeholder="Minimal 4 karakter"
                    value={dataForm.kata_sandi || ''}
                    onChange={(e) => setDataForm({ ...dataForm, kata_sandi: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalBuka === 'sandi_pengguna' && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Reset / Ganti Kata Sandi</h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanPengguna}>
              <div className="sd-admin-modal-body">
                <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.8rem' }}>
                  Akun: <strong>{dataForm.nama_pengguna}</strong>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Kata Sandi Baru</label>
                  <input
                    type="password"
                    placeholder="Masukkan kata sandi baru"
                    value={dataForm.kata_sandi_baru || ''}
                    onChange={(e) => setDataForm({ ...dataForm, kata_sandi_baru: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Perbarui Sandi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 6: TAMBAH / EDIT TAGIHAN SISWA
          ========================================================================= */}
      {(modalBuka === 'tambah_tagihan' || modalBuka === 'edit_tagihan') && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">
                {modalBuka === 'edit_tagihan' ? 'Edit Tagihan Siswa' : 'Terbitkan Tagihan Baru'}
              </h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanTagihan}>
              <div className="sd-admin-modal-body">

                {/* ---- EDIT MODE: form manual biasa ---- */}
                {modalBuka === 'edit_tagihan' ? (
                  <>
                    <div className="sd-form-grid-2">
                      <div className="sd-form-group">
                        <label className="sd-form-label">No. Registrasi Siswa</label>
                        <input type="text" value={dataForm.nomor_registrasi || ''} className="sd-form-input" disabled />
                      </div>
                      <div className="sd-form-group">
                        <label className="sd-form-label">Kategori Tagihan</label>
                        <select
                          value={dataForm.kategori || 'SPP'}
                          onChange={(e) => setDataForm({ ...dataForm, kategori: e.target.value })}
                          className="sd-form-select"
                        >
                          <option value="SPP">SPP</option>
                          <option value="Uang Gedung">Uang Gedung</option>
                          <option value="Registrasi Ulang">Registrasi Ulang</option>
                          <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                        </select>
                      </div>
                    </div>
                    <div className="sd-form-group">
                      <label className="sd-form-label">Judul / Rincian Tagihan</label>
                      <input
                        type="text"
                        value={dataForm.judul_tagihan || ''}
                        onChange={(e) => setDataForm({ ...dataForm, judul_tagihan: e.target.value })}
                        className="sd-form-input"
                        required
                      />
                    </div>
                    <div className="sd-form-grid-2">
                      <div className="sd-form-group">
                        <label className="sd-form-label">Periode Bulan</label>
                        <select
                          value={dataForm.periode_bulan || 12}
                          onChange={(e) => setDataForm({ ...dataForm, periode_bulan: Number(e.target.value) })}
                          className="sd-form-select"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((b) => (
                            <option key={b} value={b}>Bulan {b}</option>
                          ))}
                        </select>
                      </div>
                      <div className="sd-form-group">
                        <label className="sd-form-label">Periode Tahun</label>
                        <input
                          type="number"
                          value={dataForm.periode_tahun || 2026}
                          onChange={(e) => setDataForm({ ...dataForm, periode_tahun: Number(e.target.value) })}
                          className="sd-form-input"
                        />
                      </div>
                    </div>
                    <div className="sd-form-grid-2">
                      <div className="sd-form-group">
                        <label className="sd-form-label">Nominal Tagihan (Rp)</label>
                        <input
                          type="number"
                          min={10000}
                          step={10000}
                          value={dataForm.nominal || 0}
                          onChange={(e) => setDataForm({ ...dataForm, nominal: Number(e.target.value) })}
                          className="sd-form-input"
                          required
                        />
                      </div>
                      <div className="sd-form-group">
                        <label className="sd-form-label">Tanggal Jatuh Tempo</label>
                        <input
                          type="date"
                          value={dataForm.tanggal_jatuh_tempo ? dataForm.tanggal_jatuh_tempo.slice(0, 10) : ''}
                          onChange={(e) => setDataForm({ ...dataForm, tanggal_jatuh_tempo: e.target.value })}
                          className="sd-form-input"
                        />
                      </div>
                    </div>
                    <div className="sd-form-grid-2">
                      <div className="sd-form-group">
                        <label className="sd-form-label">Nominal Terbayar (Rp)</label>
                        <input
                          type="number"
                          value={dataForm.nominal_terbayar || 0}
                          onChange={(e) => setDataForm({ ...dataForm, nominal_terbayar: Number(e.target.value) })}
                          className="sd-form-input"
                        />
                      </div>
                      <div className="sd-form-group">
                        <label className="sd-form-label">Status Tagihan</label>
                        <select
                          value={dataForm.status || 'Belum Lunas'}
                          onChange={(e) => setDataForm({ ...dataForm, status: e.target.value })}
                          className="sd-form-select"
                        >
                          <option value="Belum Lunas">Belum Lunas</option>
                          <option value="Cicilan">Cicilan</option>
                          <option value="Lunas">Lunas</option>
                        </select>
                      </div>
                    </div>
                  </>
                ) : (
                  /* ---- TAMBAH MODE: smart tariff resolution ---- */
                  <>
                    {/* Step 1: Cari & Pilih Siswa */}
                    <div className="sd-form-grid-2" style={{ marginBottom: '12px' }}>
                      <div className="sd-form-group" style={{ margin: 0 }}>
                        <label className="sd-form-label">Tahun Ajaran</label>
                        <select
                          value={dataForm.tahun_ajaran || '2027/2028'}
                          onChange={(e) => {
                            const taBaru = e.target.value;
                            setDataForm({ ...dataForm, tahun_ajaran: taBaru });
                            if (dataForm.nomor_registrasi) {
                              cekTarifSiswa(dataForm.nomor_registrasi, taBaru);
                            }
                          }}
                          className="sd-form-select"
                        >
                          <option value="2027/2028">2027/2028</option>
                          <option value="2026/2027">2026/2027</option>
                          <option value="2028/2029">2028/2029</option>
                        </select>
                      </div>
                      <div className="sd-form-group" style={{ margin: 0, position: 'relative' }}>
                        <label className="sd-form-label">Cari / Pilih Siswa Cepat</label>
                        <input
                          type="text"
                          placeholder="Ketik nama atau No. Registrasi..."
                          value={cariSiswaTagihan}
                          onFocus={() => setDropdownSiswaBuka(true)}
                          onBlur={() => setTimeout(() => setDropdownSiswaBuka(false), 180)}
                          onChange={(e) => {
                            setCariSiswaTagihan(e.target.value);
                            setDropdownSiswaBuka(true);
                          }}
                          className="sd-form-input"
                        />
                        {dropdownSiswaBuka && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '100%',
                              left: 0,
                              right: 0,
                              zIndex: 50,
                              maxHeight: '190px',
                              overflowY: 'auto',
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              borderRadius: '8px',
                              boxShadow: '0 10px 25px rgba(15,23,42,0.12)',
                              marginTop: '4px',
                            }}
                          >
                            {daftarSiswa
                              .filter((s) => {
                                const q = cariSiswaTagihan.trim().toLowerCase();
                                if (!q) return true;
                                return (
                                  (s.nama_lengkap || '').toLowerCase().includes(q) ||
                                  (s.nomor_registrasi || '').toLowerCase().includes(q)
                                );
                              })
                              .map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  onMouseDown={(ev) => {
                                    ev.preventDefault();
                                    const noReg = s.nomor_registrasi;
                                    setCariSiswaTagihan(`${s.nama_lengkap} (${noReg})`);
                                    setDropdownSiswaBuka(false);
                                    setDataForm({ ...dataForm, nomor_registrasi: noReg });
                                    cekTarifSiswa(noReg, dataForm.tahun_ajaran || '2027/2028');
                                  }}
                                  style={{
                                    display: 'block',
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '8px 12px',
                                    border: 'none',
                                    borderBottom: '1px solid #F1F5F9',
                                    background: '#FFFFFF',
                                    cursor: 'pointer',
                                    fontSize: '0.82rem',
                                    color: '#0F172A',
                                  }}
                                >
                                  <strong>{s.nama_lengkap}</strong>{' '}
                                  <span style={{ color: '#64748B', fontFamily: 'monospace' }}>({s.nomor_registrasi})</span>
                                </button>
                              ))}
                            {daftarSiswa.filter((s) => {
                              const q = cariSiswaTagihan.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                (s.nama_lengkap || '').toLowerCase().includes(q) ||
                                (s.nomor_registrasi || '').toLowerCase().includes(q)
                              );
                            }).length === 0 && (
                                <div style={{ padding: '10px 12px', fontSize: '0.8rem', color: '#94A3B8' }}>
                                  Siswa tidak ditemukan.
                                </div>
                              )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', marginBottom: '12px' }}>
                      <div className="sd-form-group" style={{ flex: 1, margin: 0 }}>
                        <label className="sd-form-label">No. Registrasi Siswa</label>
                        <input
                          type="text"
                          placeholder="Contoh: REG-2026-1953"
                          value={dataForm.nomor_registrasi || ''}
                          onChange={(e) => { setDataForm({ ...dataForm, nomor_registrasi: e.target.value }); setResolusiTarif(null); setKomponenDipilih(''); }}
                          className="sd-form-input"
                          required
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => cekTarifSiswa()}
                        disabled={sedangResolusiTarif}
                        className="sd-btn sd-btn-secondary"
                        style={{ whiteSpace: 'nowrap', height: '38px' }}
                      >
                        {sedangResolusiTarif ? 'Memeriksa...' : 'Cek Tarif'}
                      </button>
                    </div>

                    {/* Peringatan / Info Tarif */}
                    {resolusiTarif && !resolusiTarif.siap_terbit && (
                      <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '8px', padding: '12px 14px', marginBottom: '12px', fontSize: '0.82rem', color: '#92400E', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                        <div>
                          <strong>Tagihan tidak dapat diterbitkan:</strong><br />
                          {resolusiTarif.alasan_blokir}
                        </div>
                      </div>
                    )}

                    {/* Info Siswa */}
                    {resolusiTarif && resolusiTarif.ditemukan && resolusiTarif.siswa && (
                      <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', padding: '12px 14px', marginBottom: '12px', fontSize: '0.82rem' }}>
                        <div style={{ fontWeight: 700, color: '#166534', marginBottom: '6px' }}>Data Siswa Ditemukan</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px', color: '#374151' }}>
                          <span style={{ color: '#6B7280' }}>Nama:</span><strong>{resolusiTarif.siswa.nama_siswa || resolusiTarif.siswa.nama_lengkap}</strong>
                          <span style={{ color: '#6B7280' }}>Jalur:</span><span>{resolusiTarif.siswa.jalur_pendaftaran}</span>
                          <span style={{ color: '#6B7280' }}>Gelombang:</span><span>{resolusiTarif.siswa.gelombang_pendaftaran || '-'}</span>
                          {resolusiTarif.siswa.jalur_pendaftaran === 'Inklusi' && (
                            <><span style={{ color: '#6B7280' }}>Kategori:</span><span>{resolusiTarif.siswa.kategori_pendampingan || <em style={{ color: '#EF4444' }}>Belum Ditetapkan</em>}</span></>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Komponen Biaya */}
                    {resolusiTarif && resolusiTarif.siap_terbit && resolusiTarif.komponen_tersedia && resolusiTarif.komponen_tersedia.length > 0 && (
                      <div className="sd-form-group" style={{ marginBottom: '12px' }}>
                        <label className="sd-form-label">Pilih Komponen Tagihan</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto', padding: '4px 0' }}>
                          {resolusiTarif.komponen_tersedia.filter((k) => k.terkonfigurasi).map((komp) => (
                            <label
                              key={komp.kode}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px',
                                borderRadius: '6px', cursor: 'pointer',
                                border: komponenDipilih === komp.kode ? '2px solid #1E40AF' : '1px solid #E2E8F0',
                                background: komponenDipilih === komp.kode ? '#EFF6FF' : '#FAFAFA',
                                fontSize: '0.82rem',
                              }}
                            >
                              <input
                                type="radio"
                                name="komponen_tagihan"
                                value={komp.kode}
                                checked={komponenDipilih === komp.kode}
                                onChange={() => {
                                  setKomponenDipilih(komp.kode);
                                  setDataForm({
                                    ...dataForm,
                                    nominal: komp.nominal,
                                    kategori: komp.kategori_tagihan,
                                    judul_tagihan: komp.label,
                                    komponen_biaya: komp.kode,
                                  });
                                }}
                              />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 600, color: '#1E293B' }}>{komp.label}</div>
                                <div style={{ color: '#6B7280' }}>Kategori: {komp.kategori_tagihan}</div>
                              </div>
                              <strong style={{ color: '#166534', whiteSpace: 'nowrap' }}>{formatRupiah(komp.nominal)}</strong>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Detail Tagihan (muncul setelah pilih komponen) */}
                    {resolusiTarif && resolusiTarif.siap_terbit && komponenDipilih && (
                      <>
                        <div className="sd-form-group">
                          <label className="sd-form-label">Judul / Rincian Tagihan</label>
                          <input
                            type="text"
                            value={dataForm.judul_tagihan || ''}
                            onChange={(e) => setDataForm({ ...dataForm, judul_tagihan: e.target.value })}
                            className="sd-form-input"
                            required
                          />
                        </div>
                        <div className="sd-form-grid-2">
                          <div className="sd-form-group">
                            <label className="sd-form-label">Nominal (Rp) — dari Master Tarif</label>
                            <input
                              type="number"
                              value={dataForm.nominal || 0}
                              onChange={(e) => setDataForm({ ...dataForm, nominal: Number(e.target.value) })}
                              className="sd-form-input"
                              required
                            />
                          </div>
                          <div className="sd-form-group">
                            <label className="sd-form-label">Tanggal Jatuh Tempo</label>
                            <input
                              type="date"
                              value={dataForm.tanggal_jatuh_tempo ? dataForm.tanggal_jatuh_tempo.slice(0, 10) : ''}
                              onChange={(e) => setDataForm({ ...dataForm, tanggal_jatuh_tempo: e.target.value })}
                              className="sd-form-input"
                              required
                            />
                          </div>
                        </div>
                        <div className="sd-form-grid-2">
                          <div className="sd-form-group">
                            <label className="sd-form-label">Periode Bulan</label>
                            <select
                              value={dataForm.periode_bulan || new Date().getMonth() + 1}
                              onChange={(e) => setDataForm({ ...dataForm, periode_bulan: Number(e.target.value) })}
                              className="sd-form-select"
                            >
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((b) => (
                                <option key={b} value={b}>Bulan {b}</option>
                              ))}
                            </select>
                          </div>
                          <div className="sd-form-group">
                            <label className="sd-form-label">Periode Tahun</label>
                            <input
                              type="number"
                              value={dataForm.periode_tahun || 2026}
                              onChange={(e) => setDataForm({ ...dataForm, periode_tahun: Number(e.target.value) })}
                              className="sd-form-input"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Jika belum pernah cek tarif */}
                    {!resolusiTarif && !sedangResolusiTarif && (
                      <div style={{ textAlign: 'center', padding: '24px 0', color: '#94A3B8', fontSize: '0.82rem' }}>
                        Masukkan No. Registrasi lalu klik <strong>Cek Tarif</strong> untuk memuat komponen biaya otomatis.
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={
                    sedangSimpan ||
                    (modalBuka === 'tambah_tagihan' && (!resolusiTarif || !resolusiTarif.siap_terbit || !komponenDipilih))
                  }
                  className="sd-btn sd-btn-primary"
                >
                  {sedangSimpan ? 'Menyimpan...' : modalBuka === 'edit_tagihan' ? 'Simpan Perubahan' : 'Terbitkan Tagihan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 7: DETAIL TRANSAKSI MIDTRANS
          ========================================================================= */}
      {modalBuka === 'detail_transaksi' && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Rincian Transaksi Pembayaran</h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <div className="sd-admin-modal-body">
              <div
                style={{
                  background: dataForm.status_transaksi === 'Berhasil' ? '#F0FDF4' : '#FFFBEB',
                  border: `1px solid ${dataForm.status_transaksi === 'Berhasil' ? '#DCFCE7' : '#FDE68A'}`,
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                {dataForm.status_transaksi === 'Berhasil' ? (
                  <CheckCircle2 size={32} style={{ color: '#16A34A' }} />
                ) : (
                  <Clock size={32} style={{ color: '#D97706' }} />
                )}
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A' }}>
                    Status: {dataForm.status_transaksi}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                    Terverifikasi otomatis via Payment Gateway
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span style={{ color: '#64748B' }}>Nomor Transaksi:</span>
                  <strong style={{ fontFamily: 'monospace' }}>{dataForm.nomor_transaksi}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span style={{ color: '#64748B' }}>Nomor Tagihan:</span>
                  <span style={{ fontFamily: 'monospace' }}>{dataForm.nomor_tagihan}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span style={{ color: '#64748B' }}>Nama Siswa:</span>
                  <strong>{dataForm.nama_siswa}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span style={{ color: '#64748B' }}>Pos Tagihan:</span>
                  <span>{dataForm.jenis_pembayaran}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span style={{ color: '#64748B' }}>Channel / Metode:</span>
                  <span className="sd-badge sd-badge-info">{dataForm.metode_pembayaran}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span style={{ color: '#64748B' }}>Nominal Pembayaran:</span>
                  <strong style={{ fontSize: '1rem', color: '#16A34A' }}>{formatRupiah(dataForm.nominal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                  <span style={{ color: '#64748B' }}>Waktu Pembayaran:</span>
                  <span>{formatTanggalIndo(dataForm.dibayar_pada || dataForm.dibuat_pada)}</span>
                </div>
              </div>
            </div>

            <div className="sd-admin-modal-footer">
              <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-primary">
                Tutup Rincian
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 8: KONFIRMASI HAPUS DATA
          ========================================================================= */}
      {modalHapus.buka && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalHapus({ buka: false, tipe: '', id: null, judul: '' })}>
          <div className="sd-admin-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header" style={{ borderBottomColor: '#FEE2E2', background: '#FEF2F2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#991B1B' }}>
                <AlertCircle size={20} />
                <h3 className="sd-admin-modal-title" style={{ color: '#991B1B' }}>Konfirmasi Hapus</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalHapus({ buka: false, tipe: '', id: null, judul: '' })}
                className="sd-admin-toggle-sidebar-btn"
              >
                <X size={18} />
              </button>
            </div>

            <div className="sd-admin-modal-body">
              <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                Apakah Anda yakin ingin menghapus data <strong>{modalHapus.judul}</strong>? Tindakan ini akan menghapus data secara permanen dari basis data sistem.
              </p>
            </div>

            <div className="sd-admin-modal-footer">
              <button
                type="button"
                onClick={() => setModalHapus({ buka: false, tipe: '', id: null, judul: '' })}
                className="sd-btn sd-btn-secondary"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={sedangSimpan}
                onClick={eksekusiHapus}
                className="sd-btn sd-btn-danger"
              >
                {sedangSimpan ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 9: TAMBAH / EDIT MASTER TARIF SEKOLAH (RINGKAS & HITUNG OTOMATIS)
          ========================================================================= */}
      {(modalBuka === 'edit_master_tarif' || modalBuka === 'tambah_master_tarif') && (() => {
        const isTambah = modalBuka === 'tambah_master_tarif';
        const num = (v) => (v !== '' && v !== null && v !== undefined && !Number.isNaN(Number(v)) ? Number(v) : null);
        const sarpras = num(dataForm.pengembangan_sarpras);
        const ops = num(dataForm.operasional_pembelajaran_sdm);
        const akt = num(dataForm.kegiatan_penunjang);
        const pa = num(dataForm.seragam_putra);
        const pi = num(dataForm.seragam_putri);
        const dasarLengkap = sarpras !== null && ops !== null && akt !== null;
        const dasar = dasarLengkap ? sarpras + ops + akt : null;
        const sppInk = num(dataForm.spp_bulanan);
        const sppA = num(dataForm.pilihan_skema_a);

        const fieldList = dataForm.jalur_pendaftaran === 'Inklusi'
          ? [
            ['spp_bulanan', `SPP Bulanan (Kategori ${dataForm.kategori_pendampingan || 'A'})`],
            ['pengembangan_sarpras', 'Pengembangan & Pemeliharaan Sarpras (Rp)'],
            ['operasional_pembelajaran_sdm', 'Operasional Pembelajaran & SDM (Rp)'],
            ['kegiatan_penunjang', 'Kegiatan Aktivitas Penunjang (Rp)'],
            ['seragam_putra', 'Seragam Putra (Rp)'],
            ['seragam_putri', 'Seragam Putri (Rp)'],
          ]
          : [
            ['pilihan_skema_a', 'SPP Pilihan A (Rp)'],
            ['pilihan_skema_b', 'SPP Pilihan B (Rp)'],
            ['pilihan_skema_c', 'SPP Pilihan C (Rp)'],
            ['pengembangan_sarpras', 'Pengembangan & Pemeliharaan Sarpras (Rp)'],
            ['operasional_pembelajaran_sdm', 'Operasional Pembelajaran & SDM (Rp)'],
            ['kegiatan_penunjang', 'Kegiatan Aktivitas Penunjang (Rp)'],
            ['seragam_putra', 'Seragam Putra (Rp)'],
            ['seragam_putri', 'Seragam Putri (Rp)'],
          ];

        return (
          <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
            <div className="sd-admin-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
              <div className="sd-admin-modal-header">
                <h3 className="sd-admin-modal-title">
                  {isTambah ? 'Tambah Master Tarif Baru' : `Ubah Tarif — ${dataForm.jalur_pendaftaran} ${dataForm.gelombang_pendaftaran}${dataForm.jalur_pendaftaran === 'Inklusi' && dataForm.kategori_pendampingan ? ` (Kategori ${dataForm.kategori_pendampingan})` : ''}`}
                </h3>
                <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={simpanMasterTarif}>
                <div className="sd-admin-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
                  {isTambah ? (
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
                      <div className="sd-form-grid-2" style={{ gap: '12px' }}>
                        <div className="sd-form-group" style={{ margin: 0 }}>
                          <label className="sd-form-label">Tahun Ajaran *</label>
                          <input
                            type="text"
                            required
                            placeholder="Contoh: 2028/2029"
                            value={dataForm.tahun_ajaran || ''}
                            onChange={(e) => setDataForm({ ...dataForm, tahun_ajaran: e.target.value })}
                            className="sd-form-input"
                          />
                        </div>
                        <div className="sd-form-group" style={{ margin: 0 }}>
                          <label className="sd-form-label">Jalur Pendaftaran *</label>
                          <select
                            value={dataForm.jalur_pendaftaran || 'Reguler'}
                            onChange={(e) => setDataForm({ ...dataForm, jalur_pendaftaran: e.target.value })}
                            className="sd-form-select"
                          >
                            <option value="Reguler">Reguler</option>
                            <option value="Inklusi">Inklusi</option>
                          </select>
                        </div>
                        <div className="sd-form-group" style={{ margin: 0 }}>
                          <label className="sd-form-label">Gelombang Pendaftaran *</label>
                          <select
                            value={dataForm.gelombang_pendaftaran || 'Gelombang 1'}
                            onChange={(e) => setDataForm({ ...dataForm, gelombang_pendaftaran: e.target.value })}
                            className="sd-form-select"
                          >
                            <option value="Gelombang 1">Gelombang 1</option>
                            <option value="Gelombang 2">Gelombang 2</option>
                            <option value="Gelombang 3">Gelombang 3</option>
                          </select>
                        </div>
                        {dataForm.jalur_pendaftaran === 'Inklusi' && (
                          <div className="sd-form-group" style={{ margin: 0 }}>
                            <label className="sd-form-label">Kategori Pendampingan *</label>
                            <select
                              value={dataForm.kategori_pendampingan || 'A'}
                              onChange={(e) => setDataForm({ ...dataForm, kategori_pendampingan: e.target.value })}
                              className="sd-form-select"
                            >
                              <option value="A">Kategori A</option>
                              <option value="B">Kategori B</option>
                              <option value="C">Kategori C</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 12px', marginBottom: '14px', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span><strong>Tahun Ajaran:</strong> {dataForm.tahun_ajaran}</span>
                      <span><strong>Jalur:</strong> {dataForm.jalur_pendaftaran}</span>
                      <span><strong>Gelombang:</strong> {dataForm.gelombang_pendaftaran}</span>
                    </div>
                  )}

                  <div className="sd-form-grid-2">
                    {fieldList.map(([key, label]) => (
                      <div key={key} className="sd-form-group">
                        <label className="sd-form-label">{label}</label>
                        <input
                          type="number"
                          min={0}
                          placeholder="Belum Dikonfigurasi"
                          value={dataForm[key] === null || dataForm[key] === undefined ? '' : dataForm[key]}
                          onChange={(e) => setDataForm({ ...dataForm, [key]: e.target.value })}
                          className="sd-form-input"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Ringkasan Total Otomatis */}
                  <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', padding: '12px 14px', marginBottom: '12px', fontSize: '0.82rem' }}>
                    <div style={{ fontWeight: 700, color: '#166534', marginBottom: '6px' }}>
                      Total Biaya Tahun Pertama (Dihitung Otomatis)
                    </div>
                    {dataForm.jalur_pendaftaran === 'Inklusi' ? (
                      <div style={{ display: 'flex', gap: '24px', color: '#1E293B' }}>
                        <span>Putra: <strong>{dasar !== null && sppInk !== null && pa !== null ? formatRupiah(dasar + sppInk + pa) : 'Belum Lengkap'}</strong></span>
                        <span>Putri: <strong>{dasar !== null && sppInk !== null && pi !== null ? formatRupiah(dasar + sppInk + pi) : 'Belum Lengkap'}</strong></span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '24px', color: '#1E293B' }}>
                        <span>Putra (SPP A): <strong>{dasar !== null && sppA !== null && pa !== null ? formatRupiah(dasar + sppA + pa) : 'Belum Lengkap'}</strong></span>
                        <span>Putri (SPP A): <strong>{dasar !== null && sppA !== null && pi !== null ? formatRupiah(dasar + sppA + pi) : 'Belum Lengkap'}</strong></span>
                      </div>
                    )}
                  </div>

                  <div className="sd-form-group">
                    <label className="sd-form-label">Catatan (Opsional)</label>
                    <textarea
                      rows={2}
                      value={dataForm.catatan || ''}
                      onChange={(e) => setDataForm({ ...dataForm, catatan: e.target.value })}
                      className="sd-form-textarea"
                    />
                  </div>
                </div>

                <div className="sd-admin-modal-footer">
                  <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                    Batal
                  </button>
                  <button type="submit" disabled={sedangSimpanTarif} className="sd-btn sd-btn-primary">
                    {sedangSimpanTarif ? 'Menyimpan...' : 'Simpan Perubahan Tarif'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* =========================================================================
          MODAL 10: PENETAPAN KATEGORI PENDAMPINGAN SISWA INKLUSI
          ========================================================================= */}
      {modalBuka === 'tetapkan_inklusi' && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalBuka(null)}>
          <div className="sd-admin-modal" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Penetapan Kategori Pendampingan Inklusi</h3>
              <button type="button" onClick={() => setModalBuka(null)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={simpanKategoriInklusi}>
              <div className="sd-admin-modal-body">
                <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.82rem' }}>
                  <div><strong>Siswa:</strong> {dataForm.nama_lengkap}</div>
                  <div><strong>No. Registrasi:</strong> {dataForm.nomor_registrasi}</div>
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Kategori Pendampingan</label>
                    <select
                      value={dataForm.kategori_pendampingan || 'A'}
                      onChange={(e) => setDataForm({ ...dataForm, kategori_pendampingan: e.target.value })}
                      className="sd-form-select"
                      required
                    >
                      <option value="A">Kategori A</option>
                      <option value="B">Kategori B</option>
                      <option value="C">Kategori C</option>
                    </select>
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tanggal Penetapan</label>
                    <input
                      type="date"
                      value={dataForm.tanggal_penetapan || ''}
                      onChange={(e) => setDataForm({ ...dataForm, tanggal_penetapan: e.target.value })}
                      className="sd-form-input"
                      required
                    />
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Petugas / Tim Penetap</label>
                  <input
                    type="text"
                    placeholder="Nama petugas / tim asesmen sekolah"
                    value={dataForm.petugas_penetap || ''}
                    onChange={(e) => setDataForm({ ...dataForm, petugas_penetap: e.target.value })}
                    className="sd-form-input"
                    required
                  />
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Catatan Asesmen / Keputusan</label>
                  <textarea
                    rows={3}
                    placeholder="Ringkasan hasil asesmen dan kebutuhan pendampingan..."
                    value={dataForm.catatan_asesmen || ''}
                    onChange={(e) => setDataForm({ ...dataForm, catatan_asesmen: e.target.value })}
                    className="sd-form-textarea"
                  />
                </div>
              </div>

              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalBuka(null)} className="sd-btn sd-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : 'Simpan Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {pratinjauDokPpdb && (
        <div className="sd-admin-modal-backdrop" style={{ zIndex: 2500 }} onClick={tutupDokumenPpdb}>
          <div className="sd-admin-modal" style={{ maxWidth: '760px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">{pratinjauDokPpdb.judul}</h3>
              <button type="button" onClick={tutupDokumenPpdb} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>
            <div className="sd-admin-modal-body" style={{ textAlign: 'center', minHeight: '220px' }}>
              {pratinjauDokPpdb.loading ? (
                <p style={{ color: '#64748B', padding: '40px 0' }}>Memuat dokumen pendaftar...</p>
              ) : (pratinjauDokPpdb.mime || '').includes('pdf') ? (
                <iframe
                  src={pratinjauDokPpdb.url}
                  title={pratinjauDokPpdb.judul}
                  style={{ width: '100%', height: '65vh', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
              ) : (
                <img
                  src={pratinjauDokPpdb.url}
                  alt={pratinjauDokPpdb.judul}
                  style={{ maxWidth: '100%', maxHeight: '65vh', borderRadius: '8px', border: '1px solid #E2E8F0' }}
                />
              )}
            </div>
            <div className="sd-admin-modal-footer">
              {pratinjauDokPpdb.url && (
                <a
                  href={pratinjauDokPpdb.url}
                  download="dokumen-ppdb"
                  className="sd-btn sd-btn-primary"
                >
                  Unduh Berkas
                </a>
              )}
              <button type="button" onClick={tutupDokumenPpdb} className="sd-btn sd-btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
