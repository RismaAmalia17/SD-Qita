import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Komponen Navigasi & Tata Letak Bersama
import BilahNavigasi from './components/BilahNavigasi';
import KakiHalaman from './components/KakiHalaman';
import GulirKeAtas from './components/GulirKeAtas';
import AnimasiGulirGlobal from './components/AnimasiGulirGlobal';

// Halaman-Halaman Multi-Page SD Qita
import HalamanBeranda from './pages/HalamanBeranda';
import HalamanProfilSekolah from './pages/HalamanProfilSekolah';
import HalamanVisiMisi from './pages/HalamanVisiMisi';
import HalamanSejarah from './pages/HalamanSejarah';
import HalamanDaftarGuru from './pages/HalamanDaftarGuru';
import HalamanProgramUnggulan from './pages/HalamanProgramUnggulan';
import HalamanKurikulum from './pages/HalamanKurikulum';
import HalamanKegiatanSekolah from './pages/HalamanKegiatanSekolah';
import HalamanFasilitas from './pages/HalamanFasilitas';
import HalamanGaleriPrestasi from './pages/HalamanGaleriPrestasi';
import HalamanGaleriKegiatan from './pages/HalamanGaleriKegiatan';
import HalamanPendaftaranPpdb from './pages/HalamanPendaftaranPpdb';
import HalamanCekStatusPpdb from './pages/HalamanCekStatusPpdb';
import HalamanPembayaranPpdb from './pages/HalamanPembayaranPpdb';
import HalamanStatusPembayaranPpdb from './pages/HalamanStatusPembayaranPpdb';
import HalamanBuktiPpdb from './pages/HalamanBuktiPpdb';
import HalamanKontak from './pages/HalamanKontak';
import HalamanLoginHub from './pages/HalamanLoginHub';
import HalamanDashboardAdmin from './pages/HalamanDashboardAdmin';
import HalamanDashboardSiswa from './pages/HalamanDashboardSiswa';

// Layanan Komunikasi Data API Backend Laravel
import {
  ambilProfilSekolah,
  ambilProgramUnggulan,
  ambilPersyaratanPendaftaran,
  ambilInformasiWawancara,
  verifikasiSesiApi,
} from './services/layananApi';

// Komponen Navigasi Bersyarat (Otomatis Menghilang di Area Dashboard & Login)
function BilahNavigasiKondisional({ penggunaAktif }) {
  const lokasi = useLocation();
  const adalahAreaKhusus =
    lokasi.pathname.startsWith('/admin') ||
    lokasi.pathname.startsWith('/siswa') ||
    lokasi.pathname === '/login';

  if (adalahAreaKhusus) return null;
  return <BilahNavigasi penggunaAktif={penggunaAktif} />;
}

// Komponen Footer Bersyarat (Otomatis Menghilang di Area Dashboard & Login)
function KakiHalamanKondisional({ profilSekolah }) {
  const lokasi = useLocation();
  const adalahAreaKhusus =
    lokasi.pathname.startsWith('/admin') ||
    lokasi.pathname.startsWith('/siswa') ||
    lokasi.pathname === '/login';

  if (adalahAreaKhusus) return null;
  return <KakiHalaman profilSekolah={profilSekolah} />;
}

// Komponen Induk Multi-Page Application SD Qita
export default function App() {
  const [penggunaAktif, setPenggunaAktif] = useState(null);
  const [profilSekolah, setProfilSekolah] = useState(null);
  const [daftarProgram, setDaftarProgram] = useState([]);
  const [daftarPersyaratan, setDaftarPersyaratan] = useState([]);
  const [daftarTahapWawancara, setDaftarTahapWawancara] = useState([]);
  const [sedangMemuatAwal, setSedangMemuatAwal] = useState(true);

  // Membaca dan memverifikasi sesi login JWT yang tersimpan di localStorage
  useEffect(() => {
    const periksaSesi = async () => {
      try {
        const token = localStorage.getItem('sd_qita_token');
        const penggunaTersimpan = localStorage.getItem('sd_qita_pengguna');
        if (!token || !penggunaTersimpan) {
          localStorage.removeItem('sd_qita_token');
          localStorage.removeItem('sd_qita_pengguna');
          setPenggunaAktif(null);
          return;
        }

        const respon = await verifikasiSesiApi(token);
        if (respon?.sukses && respon?.pengguna) {
          setPenggunaAktif(respon.pengguna);
          localStorage.setItem('sd_qita_pengguna', JSON.stringify(respon.pengguna));
        } else if (
          respon?.pesan?.toLowerCase().includes('token') ||
          respon?.pesan?.toLowerCase().includes('kedaluwarsa') ||
          respon?.pesan?.toLowerCase().includes('tidak sah')
        ) {
          localStorage.removeItem('sd_qita_token');
          localStorage.removeItem('sd_qita_pengguna');
          setPenggunaAktif(null);
        }
      } catch (e) {
        console.warn('Gagal memverifikasi sesi pengguna tersimpan:', e);
      }
    };
    periksaSesi();
  }, []);

  // Mengambil data publik sekolah dari API Backend
  const muatDataSekolah = async () => {
    try {
      const [responProfil, responProgram, responSyarat, responWawancara] = await Promise.all([
        ambilProfilSekolah(),
        ambilProgramUnggulan(),
        ambilPersyaratanPendaftaran(),
        ambilInformasiWawancara(),
      ]);

      if (responProfil.sukses) {
        setProfilSekolah(responProfil.data);
      }
      if (responProgram.sukses) {
        setDaftarProgram(responProgram.data || []);
      }
      if (responSyarat.sukses) {
        setDaftarPersyaratan(responSyarat.data || []);
      }
      if (responWawancara.sukses) {
        setDaftarTahapWawancara(responWawancara.data || []);
      }
    } catch (galat) {
      console.error('Kendala saat memuat data publik sekolah:', galat);
    } finally {
      setSedangMemuatAwal(false);
    }
  };

  useEffect(() => {
    muatDataSekolah();
  }, []);

  const tanganiLoginSukses = (pengguna) => {
    setPenggunaAktif(pengguna);
  };

  const tanganiLogout = () => {
    localStorage.removeItem('sd_qita_token');
    localStorage.removeItem('sd_qita_pengguna');
    setPenggunaAktif(null);
  };

  return (
    <BrowserRouter>
      {/* Otomatis Scroll ke Atas saat Route Berubah */}
      <GulirKeAtas />
      {/* Sistem Scroll-Reveal Animation Global */}
      <AnimasiGulirGlobal />

      <div className="aplikasi-multi-page-sd-qita">
        {/* Bilah Navigasi Publik (Otomatis Sembunyi saat Berada di Dashboard/Login) */}
        <BilahNavigasiKondisional penggunaAktif={penggunaAktif} />

        {/* Kontainer Rute Halaman */}
        <main className="konten-utama-rute">
          <Routes>
            {/* 1. Beranda (Landing Page Khusus Profil Pengenalan Sekolah) */}
            <Route
              path="/"
              element={
                <HalamanBeranda
                  profilSekolah={profilSekolah}
                  daftarProgram={daftarProgram}
                />
              }
            />

            {/* 2. Kelompok Halaman Profil Sekolah */}
            <Route
              path="/profil"
              element={<HalamanProfilSekolah profilSekolah={profilSekolah} />}
            />
            <Route
              path="/profil/visi-misi"
              element={<HalamanVisiMisi profilSekolah={profilSekolah} />}
            />
            <Route
              path="/profil/sejarah"
              element={<HalamanSejarah profilSekolah={profilSekolah} />}
            />
            <Route
              path="/profil/guru"
              element={<HalamanDaftarGuru profilSekolah={profilSekolah} />}
            />

            {/* 3. Kelompok Halaman Pendidikan */}
            <Route
              path="/pendidikan/program-unggulan"
              element={<HalamanProgramUnggulan daftarProgram={daftarProgram} />}
            />
            <Route
              path="/pendidikan/kurikulum"
              element={<HalamanKurikulum />}
            />
            <Route
              path="/pendidikan/kegiatan"
              element={<HalamanKegiatanSekolah />}
            />

            {/* 4. Halaman Fasilitas */}
            <Route
              path="/fasilitas"
              element={<HalamanFasilitas />}
            />

            {/* 5. Kelompok Halaman Galeri (Prestasi & Kegiatan) */}
            <Route
              path="/galeri"
              element={<Navigate to="/galeri/prestasi" replace />}
            />
            <Route
              path="/galeri/prestasi"
              element={<HalamanGaleriPrestasi />}
            />
            <Route
              path="/galeri/kegiatan"
              element={<HalamanGaleriKegiatan />}
            />
            <Route
              path="/prestasi"
              element={<Navigate to="/galeri/prestasi" replace />}
            />

            {/* 6. Kelompok Halaman PPDB */}
            <Route
              path="/ppdb/pendaftaran"
              element={
                <HalamanPendaftaranPpdb
                  daftarPersyaratan={daftarPersyaratan}
                  daftarTahapWawancara={daftarTahapWawancara}
                />
              }
            />
            <Route
              path="/ppdb/cek-status"
              element={<HalamanCekStatusPpdb />}
            />
            <Route
              path="/ppdb/pembayaran"
              element={<HalamanPembayaranPpdb />}
            />
            <Route
              path="/ppdb/pembayaran/:nomorRegistrasi"
              element={<HalamanPembayaranPpdb />}
            />
            <Route
              path="/ppdb/pembayaran/status/:nomorRegistrasi"
              element={<HalamanStatusPembayaranPpdb />}
            />
            <Route
              path="/ppdb/bukti/:nomorRegistrasi"
              element={<HalamanBuktiPpdb />}
            />

            {/* 6. Halaman Informasi Kontak & Kirim Pesan */}
            <Route
              path="/kontak"
              element={<HalamanKontak profilSekolah={profilSekolah} />}
            />

            {/* 7. Halaman Login Terpadu Satu Pintu */}
            <Route
              path="/login"
              element={<HalamanLoginHub onLoginSukses={tanganiLoginSukses} />}
            />
            <Route
              path="/login/admin"
              element={<Navigate to="/login" replace />}
            />
            <Route
              path="/login/siswa"
              element={<Navigate to="/login" replace />}
            />

            {/* 8. Dashboard Terproteksi Admin */}
            <Route
              path="/admin"
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route
              path="/admin/dashboard"
              element={
                <HalamanDashboardAdmin
                  pengguna={penggunaAktif}
                  onLogout={tanganiLogout}
                />
              }
            />
            <Route
              path="/admin/:halaman"
              element={
                <HalamanDashboardAdmin
                  pengguna={penggunaAktif}
                  onLogout={tanganiLogout}
                />
              }
            />
            <Route
              path="/siswa"
              element={<Navigate to="/siswa/dashboard" replace />}
            />
            <Route
              path="/siswa/:halaman"
              element={
                <HalamanDashboardSiswa
                  pengguna={penggunaAktif}
                  onLogout={tanganiLogout}
                />
              }
            />

            {/* Rute Penanganan 404 (Arahkan Kembali ke Beranda) */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Kaki Halaman Publik (Otomatis Sembunyi saat Berada di Dashboard/Login) */}
        <KakiHalamanKondisional profilSekolah={profilSekolah} />
      </div>
    </BrowserRouter>
  );
}
