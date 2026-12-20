import React from 'react';
import { Link } from 'react-router-dom';
import FormulirPendaftaranPpdb from '../components/FormulirPendaftaranPpdb';
import {
  FileEdit,
  CheckCircle2,
  Search,
  ArrowRight,
  ShieldCheck,
  Calendar,
  PhoneCall,
} from 'lucide-react';

// Halaman Khusus: Formulir Pendaftaran Siswa Baru (PPDB Online) SD Qita
export default function HalamanPendaftaranPpdb({ daftarPersyaratan, daftarTahapWawancara }) {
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
            <span className="aktif">Pendaftaran Siswa Baru</span>
          </div>
          <h1 className="judul-halaman-sub">Pendaftaran Siswa Baru (PPDB Online)</h1>
          <p className="subjudul-halaman-sub">
            Penerimaan Peserta Didik Baru Tahun Ajaran 2026/2027. Proses pendaftaran mudah, transparan, dan observasi ramah anak.
          </p>
        </div>
      </section>

      {/* Konten Utama Pendaftaran */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Petunjuk Singkat Pengisian Formulir */}
          <div className="baris-alur-syarat-ringkas">
            <div className="kotak-syarat-ringkas-panel">
              <div className="kepala-panel-syarat">
                <ShieldCheck size={20} className="ikon-monokrom-hijau" />
                <h3 className="judul-panel-syarat-h3">Persyaratan Utama Berkas</h3>
              </div>
              <ul className="daftar-syarat-ringkas-ul">
                <li>
                  <CheckCircle2 size={16} className="ikon-centang-hijau" />
                  <span>Calon siswa berusia minimal 6 tahun pada bulan Juli tahun ajaran berjalan.</span>
                </li>
                <li>
                  <CheckCircle2 size={16} className="ikon-centang-hijau" />
                  <span>Menyiapkan Nomor Induk Kependudukan (NIK) anak dari Kartu Keluarga (KK).</span>
                </li>
                <li>
                  <CheckCircle2 size={16} className="ikon-centang-hijau" />
                  <span>Memiliki nomor WhatsApp aktif orang tua untuk penerimaan nomor registrasi.</span>
                </li>
              </ul>
            </div>

            <div className="kotak-syarat-ringkas-panel">
              <div className="kepala-panel-syarat">
                <Search size={20} className="ikon-monokrom-hijau" />
                <h3 className="judul-panel-syarat-h3">Sudah Mendaftar Sebelumnya?</h3>
              </div>
              <p className="keterangan-cek-status-cepat">
                Jika Anda telah menyelesaikan pengisian formulir dan telah memiliki nomor registrasi pendaftaran (contoh: <code>REG-2026-1001</code>), silakan pantau status verifikasi berkas Anda melalui laman pengecekan mandiri.
              </p>
              <div style={{ marginTop: '14px' }}>
                <Link to="/ppdb/cek-status" className="tombol-outline-hijau" style={{ width: '100%', justifyContent: 'center' }}>
                  <span>Cek Status Pendaftaran</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Komponen Formulir Pendaftaran */}
          <div style={{ marginTop: '36px' }}>
            <FormulirPendaftaranPpdb onPendaftaranBerhasil={() => {}} />
          </div>
        </div>
      </section>
    </div>
  );
}

