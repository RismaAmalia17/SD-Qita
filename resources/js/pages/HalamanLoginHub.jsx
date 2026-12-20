import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginTerpaduApi } from '../services/layananApi';
import {
  ArrowLeft,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  LogIn,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';

// Halaman Portal Masuk Terpadu SD Qita (Admin & Siswa / Orang Tua dalam Satu Pintu)
export default function HalamanLoginHub({ onLoginSukses }) {
  const navigasi = useNavigate();

  const [formulir, setFormulir] = useState({
    identitas: '',
    kata_sandi: '',
  });

  const [tampilkanSandi, setTampilkanSandi] = useState(false);
  const [sedangMemproses, setSedangMemproses] = useState(false);
  const [pesanGalat, setPesanGalat] = useState('');
  const [pesanSukses, setPesanSukses] = useState('');

  const tanganiSubmit = async (e) => {
    e.preventDefault();
    setPesanGalat('');
    setPesanSukses('');

    const identitasBersih = formulir.identitas.trim();
    if (!identitasBersih || !formulir.kata_sandi) {
      setPesanGalat('Mohon masukkan Email / Nama Pengguna / No. Registrasi dan Kata Sandi.');
      return;
    }

    setSedangMemproses(true);
    try {
      const respon = await loginTerpaduApi(identitasBersih, formulir.kata_sandi);
      if (respon.sukses) {
        setPesanSukses(respon.pesan || 'Login berhasil! Mengalihkan ke dashboard...');
        localStorage.setItem('sd_qita_token', respon.token);
        localStorage.setItem('sd_qita_pengguna', JSON.stringify(respon.pengguna));

        if (onLoginSukses) {
          onLoginSukses(respon.pengguna);
        }

        setTimeout(() => {
          if (respon.redirect) {
            navigasi(respon.redirect, { replace: true });
          } else if (respon.peran === 'admin') {
            navigasi('/admin/dashboard', { replace: true });
          } else {
            navigasi('/siswa/dashboard', { replace: true });
          }
        }, 500);
      } else {
        setPesanGalat(respon.pesan || 'Identitas akun atau kata sandi tidak sesuai.');
      }
    } catch (galat) {
      setPesanGalat('Gagal menghubungi server backend. Pastikan koneksi jaringan Anda aktif.');
    } finally {
      setSedangMemproses(false);
    }
  };

  return (
    <div className="halaman-login-wadah">
      <div className="baris-kembali-login">
        <Link to="/" className="tombol-kembali-beranda">
          <ArrowLeft size={16} strokeWidth={2.2} />
          <span>Kembali ke Beranda Utama</span>
        </Link>
      </div>

      <div className="kotak-kartu-login">
        {/* Identitas Logo Sekolah */}
        <div className="kepala-kartu-login">
          <img
            src="/aset/logo_sd_qita.png"
            alt="Logo Resmi SD Qita"
            className="gambar-logo-login"
            style={{ width: '56px', height: '56px', objectFit: 'contain', margin: '0 auto 12px', display: 'block' }}
          />
          <h1 className="judul-login-sekolah">Portal Masuk SD Qita</h1>
          <p className="subjudul-login-sekolah">
            Pusat autentikasi resmi sistem administrasi dan layanan siswa / orang tua.
          </p>
        </div>

        {/* Notifikasi Pesan Galat & Sukses */}
        {pesanGalat && (
          <div className="kotak-notif-galat">
            <AlertCircle size={18} className="ikon-galat-merah" />
            <span>{pesanGalat}</span>
          </div>
        )}

        {pesanSukses && (
          <div className="kotak-notif-sukses">
            <CheckCircle2 size={18} className="ikon-centang-hijau" />
            <span>{pesanSukses}</span>
          </div>
        )}

        {/* Formulir Login Satu Pintu Clean */}
        <form onSubmit={tanganiSubmit} className="formulir-login-isi">
          <div className="grup-masukan">
            <label className="label-masukan">Email / Nama Pengguna / No. Registrasi</label>
            <div className="wadah-input-berikon">
              <span className="ikon-dalam-input">
                <User size={18} strokeWidth={2} />
              </span>
              <input
                type="text"
                name="identitas"
                value={formulir.identitas}
                onChange={(e) => setFormulir((prev) => ({ ...prev, identitas: e.target.value }))}
                placeholder="Email, nama pengguna, atau nomor registrasi"
                className="bidang-input input-dengan-ikon-kiri"
                autoComplete="username"
                autoFocus
                required
              />
            </div>
          </div>

          <div className="grup-masukan">
            <label className="label-masukan">Kata Sandi (Password)</label>
            <div className="wadah-input-berikon">
              <span className="ikon-dalam-input">
                <Lock size={18} strokeWidth={2} />
              </span>
              <input
                type={tampilkanSandi ? 'text' : 'password'}
                name="kata_sandi"
                value={formulir.kata_sandi}
                onChange={(e) => setFormulir((prev) => ({ ...prev, kata_sandi: e.target.value }))}
                placeholder="Masukkan kata sandi akun Anda"
                className="bidang-input input-dengan-ikon-kiri input-dengan-ikon-kanan"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="tombol-toggle-sandi"
                onClick={() => setTampilkanSandi(!tampilkanSandi)}
                aria-label={tampilkanSandi ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                tabIndex={-1}
              >
                {tampilkanSandi ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={sedangMemproses}
            className="tombol-forest-green tombol-blok-login"
            id="tombol-submit-login"
          >
            <LogIn size={16} strokeWidth={2.2} />
            <span>{sedangMemproses ? 'Memverifikasi Kredensial...' : 'Masuk ke Sistem'}</span>
          </button>

          <div className="catatan-keamanan-admin" style={{ marginTop: '16px', lineHeight: 1.5 }}>
            Hak akses akan ditentukan secara otomatis oleh sistem (Dashboard Admin atau Portal Siswa) berdasarkan akun yang Anda gunakan.
          </div>

          <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid #F1F5F9', textAlign: 'center', fontSize: '0.86rem', color: '#64748B' }}>
            Belum mendaftar PPDB?{' '}
            <Link to="/ppdb/pendaftaran" style={{ color: '#15803D', fontWeight: 700, textDecoration: 'none' }}>
              Daftar Siswa Baru Sekarang
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
