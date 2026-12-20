import React, { useState } from 'react';
import { loginAdminApi, loginSiswaApi } from '../services/layananApi';

// Komponen Halaman Login Terpadu SD Qita (Admin & Siswa)
export default function HalamanLogin({ onKembaliKeBeranda, onLoginSukses }) {
  const [jenisPengguna, setJenisPengguna] = useState('admin'); // 'admin' atau 'siswa'

  // Form State Admin
  const [adminForm, setAdminForm] = useState({
    nama_pengguna: '',
    kata_sandi: '',
  });

  // Form State Siswa
  const [siswaForm, setSiswaForm] = useState({
    nomor_registrasi: '',
    kata_sandi: '',
  });

  const [sedangMemproses, setSedangMemproses] = useState(false);
  const [pesanGalat, setPesanGalat] = useState('');
  const [pesanSukses, setPesanSukses] = useState('');

  const tanganiUbahAdmin = (e) => {
    const { name, value } = e.target;
    setAdminForm((prev) => ({ ...prev, [name]: value }));
  };

  const tanganiUbahSiswa = (e) => {
    const { name, value } = e.target;
    setSiswaForm((prev) => ({ ...prev, [name]: value }));
  };

  const gantiJenis = (jenis) => {
    setJenisPengguna(jenis);
    setPesanGalat('');
    setPesanSukses('');
  };

  // Submit Login Admin
  const tanganiLoginAdmin = async (e) => {
    e.preventDefault();
    setPesanGalat('');
    setPesanSukses('');

    if (!adminForm.nama_pengguna.trim() || !adminForm.kata_sandi) {
      setPesanGalat('Mohon masukkan nama pengguna dan kata sandi admin.');
      return;
    }

    setSedangMemproses(true);
    try {
      const respon = await loginAdminApi(adminForm.nama_pengguna.trim(), adminForm.kata_sandi);
      if (respon.sukses) {
        setPesanSukses(respon.pesan || 'Login Admin berhasil!');
        localStorage.setItem('sd_qita_token', respon.token);
        localStorage.setItem('sd_qita_pengguna', JSON.stringify(respon.pengguna));
        setTimeout(() => {
          onLoginSukses(respon.pengguna, respon.token);
        }, 500);
      } else {
        setPesanGalat(respon.pesan || 'Nama pengguna atau kata sandi tidak valid.');
      }
    } catch (galat) {
      setPesanGalat('Gagal menghubungi server. Periksa koneksi internet Anda.');
    } finally {
      setSedangMemproses(false);
    }
  };

  // Submit Login Siswa
  const tanganiLoginSiswa = async (e) => {
    e.preventDefault();
    setPesanGalat('');
    setPesanSukses('');

    if (!siswaForm.nomor_registrasi.trim() || !siswaForm.kata_sandi) {
      setPesanGalat('Mohon masukkan nomor registrasi/NISN dan kata sandi Anda.');
      return;
    }

    setSedangMemproses(true);
    try {
      const respon = await loginSiswaApi(siswaForm.nomor_registrasi.trim(), siswaForm.kata_sandi);
      if (respon.sukses) {
        setPesanSukses(respon.pesan || 'Login Siswa berhasil!');
        localStorage.setItem('sd_qita_token', respon.token);
        localStorage.setItem('sd_qita_pengguna', JSON.stringify(respon.pengguna));
        setTimeout(() => {
          onLoginSukses(respon.pengguna, respon.token);
        }, 500);
      } else {
        setPesanGalat(respon.pesan || 'Nomor registrasi atau kata sandi siswa tidak valid.');
      }
    } catch (galat) {
      setPesanGalat('Gagal menghubungi server. Periksa koneksi internet Anda.');
    } finally {
      setSedangMemproses(false);
    }
  };

  return (
    <div className="halaman-login-wadah">
      {/* Tombol Kembali ke Halaman Publik */}
      <div className="baris-kembali-login">
        <button
          type="button"
          onClick={onKembaliKeBeranda}
          className="tombol-kembali-beranda"
          id="tombol-kembali-ke-beranda"
        >
          ← Kembali ke Beranda SD Qita
        </button>
      </div>

      <div className="kotak-kartu-login">
        {/* Identitas Logo Sekolah */}
        <div className="kepala-kartu-login">
          <div className="ikon-logo-besar">Q</div>
          <h1 className="judul-login-sekolah">Portal Masuk SD Qita</h1>
          <p className="subjudul-login-sekolah">
            Sekolah Ramah Anak &amp; Berprestasi • Akses Sistem Terpadu
          </p>
        </div>

        {/* Tab Pilihan Jenis Pengguna */}
        <div className="tab-pilihan-pengguna">
          <button
            type="button"
            onClick={() => gantiJenis('admin')}
            className={`tombol-tab-jenis ${jenisPengguna === 'admin' ? 'aktif' : ''}`}
            id="tab-login-admin"
          >
            🛡️ Login Admin
          </button>
          <button
            type="button"
            onClick={() => gantiJenis('siswa')}
            className={`tombol-tab-jenis ${jenisPengguna === 'siswa' ? 'aktif' : ''}`}
            id="tab-login-siswa"
          >
            🎓 Login Siswa
          </button>
        </div>

        {/* Notifikasi Pesan Sukses / Galat */}
        {pesanGalat && (
          <div className="kotak-notif-galat">
            ⚠️ {pesanGalat}
          </div>
        )}

        {pesanSukses && (
          <div className="kotak-notif-sukses">
            ✅ {pesanSukses}
          </div>
        )}

        {/* FORM A: LOGIN ADMIN */}
        {jenisPengguna === 'admin' && (
          <form onSubmit={tanganiLoginAdmin} className="formulir-login-isi" id="form-login-admin">
            <div className="keterangan-jenis-login">
              <strong>Akses Pengelola Sistem</strong>
              <p>Khusus tenaga administrasi dan pengelola sekolah resmi SD Qita.</p>
            </div>

            <div className="grup-masukan">
              <label className="label-masukan" htmlFor="admin-username">
                Nama Pengguna (Username) Admin
              </label>
              <input
                type="text"
                id="admin-username"
                name="nama_pengguna"
                value={adminForm.nama_pengguna}
                onChange={tanganiUbahAdmin}
                placeholder="Contoh: admin atau admin_sdqita"
                className="bidang-input"
                autoComplete="username"
                required
              />
            </div>

            <div className="grup-masukan">
              <label className="label-masukan" htmlFor="admin-password">
                Kata Sandi (Password)
              </label>
              <input
                type="password"
                id="admin-password"
                name="kata_sandi"
                value={adminForm.kata_sandi}
                onChange={tanganiUbahAdmin}
                placeholder="Masukkan kata sandi admin"
                className="bidang-input"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={sedangMemproses}
              className="tombol-forest-green tombol-blok-login"
              id="tombol-submit-login-admin"
            >
              {sedangMemproses ? 'Memverifikasi Kredensial...' : 'Masuk ke Dashboard Admin'}
            </button>

            <div className="catatan-keamanan-admin">
              🔒 Akses admin dilindungi autentikasi ketat. Percobaan login tanpa otorisasi dicatat oleh sistem keamanan sekolah.
            </div>
          </form>
        )}

        {/* FORM B: LOGIN SISWA */}
        {jenisPengguna === 'siswa' && (
          <form onSubmit={tanganiLoginSiswa} className="formulir-login-isi" id="form-login-siswa">
            <div className="keterangan-jenis-login">
              <strong>Portal Mandiri Calon Siswa &amp; Orang Tua</strong>
              <p>Gunakan nomor registrasi yang didapatkan saat mengisi formulir PPDB online.</p>
            </div>

            <div className="grup-masukan">
              <label className="label-masukan" htmlFor="siswa-reg">
                Nomor Registrasi PPDB / NISN
              </label>
              <input
                type="text"
                id="siswa-reg"
                name="nomor_registrasi"
                value={siswaForm.nomor_registrasi}
                onChange={tanganiUbahSiswa}
                placeholder="Contoh: REG-2026-1001"
                className="bidang-input"
                required
              />
            </div>

            <div className="grup-masukan">
              <label className="label-masukan" htmlFor="siswa-pin">
                Kata Sandi / PIN Akun
              </label>
              <input
                type="password"
                id="siswa-pin"
                name="kata_sandi"
                value={siswaForm.kata_sandi}
                onChange={tanganiUbahSiswa}
                placeholder="Masukkan PIN / Kata Sandi (bawaan: siswa123)"
                className="bidang-input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={sedangMemproses}
              className="tombol-forest-green tombol-blok-login"
              id="tombol-submit-login-siswa"
            >
              {sedangMemproses ? 'Memeriksa Data Siswa...' : 'Masuk ke Dashboard Siswa'}
            </button>

            <div className="catatan-keamanan-admin">
              💡 Belum memiliki nomor registrasi? Silakan daftar melalui formulir PPDB Online di Beranda SD Qita.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

