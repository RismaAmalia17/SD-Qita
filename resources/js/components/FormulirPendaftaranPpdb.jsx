import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Trash2,
  User,
  Users,
  CreditCard,
  Award,
  Check,
  ShieldCheck,
  HelpCircle,
  Eye,
  X,
  ExternalLink,
  Copy,
  Sparkles,
} from 'lucide-react';
import { kirimPendaftaranSiswa } from '../services/layananApi';

export default function FormulirPendaftaranPpdb({ onPendaftaranBerhasil }) {
  // State data formulir pendaftaran
  const [formulir, setFormulir] = useState({
    nama_lengkap_anak: '',
    nama_panggilan: '',
    jenis_kelamin: 'Laki-laki',
    tempat_lahir: 'Banyumas',
    tanggal_lahir: '',
    nik_anak: '',
    agama: 'Islam',
    anak_ke: '1',
    jumlah_saudara: '1',
    asal_sekolah_tk: '',
    pilihan_program: 'Reguler Bilingual Berkarakter',
    nama_orang_tua_wali: '',
    nama_ayah: '',
    pekerjaan_ayah: '',
    nama_ibu: '',
    pekerjaan_ibu: '',
    nomor_whatsapp: '',
    email_orang_tua: '',
    alamat_domisili: '',
  });

  // State penyimpanan file dokumen (Base64 + metadata)
  const [dokumen, setDokumen] = useState({
    kk: { berkas: null, nama: '', ukuran: '', dataUrl: '', isPdf: false },
    akta: { berkas: null, nama: '', ukuran: '', dataUrl: '', isPdf: false },
    foto: { berkas: null, nama: '', ukuran: '', dataUrl: '', isPdf: false },
    ijazah_tk: { berkas: null, nama: '', ukuran: '', dataUrl: '', isPdf: false },
  });

  const [pratinjauModal, setPratinjauModal] = useState(null);
  const [sedangMemproses, setSedangMemproses] = useState(false);
  const [pesanGalat, setPesanGalat] = useState('');
  const [hasilSukses, setHasilSukses] = useState(null);
  const [tersalinNoReg, setTersalinNoReg] = useState(false);

  const salinNoReg = (teks) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(teks);
      setTersalinNoReg(true);
      setTimeout(() => setTersalinNoReg(false), 2000);
    }
  };

  // Ref input file
  const inputKkRef = useRef(null);
  const inputAktaRef = useRef(null);
  const inputFotoRef = useRef(null);
  const inputIjazahRef = useRef(null);

  const tanganiPerubahan = (e) => {
    const { name, value } = e.target;
    setFormulir((lama) => ({ ...lama, [name]: value }));
  };

  // Handler buka pratinjau berkas
  const bukaPratinjau = (judul, dataDoc) => {
    if (!dataDoc?.dataUrl) return;
    setPratinjauModal({
      judul,
      namaBerkas: dataDoc.nama,
      ukuran: dataDoc.ukuran,
      dataUrl: dataDoc.dataUrl,
      isPdf: dataDoc.isPdf,
    });
  };

  // Handler unggah berkas dengan validasi ukuran & format
  const tanganiUnggahBerkas = (e, jenis) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size === 0) {
      setPesanGalat(`Berkas ${file.name} kosong atau rusak. Silakan pilih berkas lain.`);
      e.target.value = '';
      return;
    }

    // Maksimal 3MB
    const batasUkuran = 3 * 1024 * 1024;
    if (file.size > batasUkuran) {
      setPesanGalat(`Ukuran berkas ${file.name} melebihi batas 3MB. Silakan gunakan berkas yang lebih ringkas.`);
      e.target.value = '';
      return;
    }

    // Format yang diizinkan: JPG, PNG, WEBP, PDF
    const formatDiizinkan = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
    const ekstensiDiizinkan = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
    const namaLower = (file.name || '').toLowerCase();
    const tipeLower = (file.type || '').toLowerCase();
    const tipeValid = tipeLower ? formatDiizinkan.includes(tipeLower) : ekstensiDiizinkan.some((ext) => namaLower.endsWith(ext));

    if (!tipeValid) {
      setPesanGalat(`Format berkas ${file.name} tidak didukung. Mohon gunakan format JPG, PNG, atau PDF.`);
      e.target.value = '';
      return;
    }

    setPesanGalat('');
    const ukuranKb = (file.size / 1024).toFixed(0);
    const ukuranTeks = file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : `${ukuranKb} KB`;
    const isPdf = tipeLower === 'application/pdf' || namaLower.endsWith('.pdf');

    const pembaca = new FileReader();
    pembaca.onerror = () => {
      setPesanGalat(`Gagal membaca berkas ${file.name}. Silakan coba pilih berkas lain.`);
      e.target.value = '';
    };
    pembaca.onload = () => {
      setDokumen((lama) => ({
        ...lama,
        [jenis]: {
          berkas: file,
          nama: file.name,
          ukuran: ukuranTeks,
          dataUrl: pembaca.result,
          isPdf,
        },
      }));
    };
    pembaca.readAsDataURL(file);
  };

  const hapusBerkas = (jenis, refInput) => {
    setDokumen((lama) => ({
      ...lama,
      [jenis]: { berkas: null, nama: '', ukuran: '', dataUrl: '', isPdf: false },
    }));
    if (refInput.current) {
      refInput.current.value = '';
    }
  };

  const tanganiKirim = async (e) => {
    e.preventDefault();
    setPesanGalat('');

    // Validasi data penting
    const namaWali = (formulir.nama_ayah || formulir.nama_ibu || formulir.nama_orang_tua_wali).trim();
    if (!formulir.nama_lengkap_anak.trim()) {
      setPesanGalat('Nama lengkap calon siswa wajib diisi.');
      return;
    }
    if (!formulir.tanggal_lahir) {
      setPesanGalat('Tanggal lahir calon siswa wajib diisi.');
      return;
    }
    if (!namaWali) {
      setPesanGalat('Silakan isi nama orang tua (Ayah atau Ibu / Wali).');
      return;
    }
    if (!formulir.nomor_whatsapp.trim()) {
      setPesanGalat('Nomor WhatsApp aktif wajib diisi untuk verifikasi & konfirmasi pembayaran.');
      return;
    }
    if (!formulir.alamat_domisili.trim()) {
      setPesanGalat('Alamat lengkap tempat tinggal saat ini wajib diisi.');
      return;
    }

    // Validasi dokumen wajib (KK, Akta, Pasfoto)
    if (!dokumen.kk.dataUrl) {
      setPesanGalat('Mohon unggah berkas Kartu Keluarga (KK) calon siswa.');
      return;
    }
    if (!dokumen.akta.dataUrl) {
      setPesanGalat('Mohon unggah berkas Akta Kelahiran calon siswa.');
      return;
    }
    if (!dokumen.foto.dataUrl) {
      setPesanGalat('Mohon unggah pasfoto calon siswa (3x4).');
      return;
    }

    setSedangMemproses(true);

    const payload = {
      ...formulir,
      nama_orang_tua_wali: namaWali,
      dokumen_kk: dokumen.kk.dataUrl,
      dokumen_akta: dokumen.akta.dataUrl,
      dokumen_foto: dokumen.foto.dataUrl,
      dokumen_ijazah_tk: dokumen.ijazah_tk.dataUrl || null,
    };

    try {
      const respon = await kirimPendaftaranSiswa(payload);
      if (respon.sukses) {
        setHasilSukses(respon.data);
        if (onPendaftaranBerhasil) {
          onPendaftaranBerhasil();
        }
        window.scrollTo({ top: 400, behavior: 'smooth' });
      } else {
        setPesanGalat(respon.pesan || 'Gagal mengirimkan formulir pendaftaran.');
      }
    } catch (err) {
      setPesanGalat('Terjadi gangguan saat menghubungkan formulir ke server SD Qita.');
    } finally {
      setSedangMemproses(false);
    }
  };

  return (
    <section className="bagian-seksi latar-mint" id="daftar-ppdb">
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Penerimaan Peserta Didik Baru (PPDB)</div>
          <h2 className="judul-seksi">Formulir Pendaftaran Siswa Baru</h2>
          <p className="keterangan-seksi">
            Sistem pendaftaran terpadu SD Qaryah Thayyibah Purwokerto. Lengkapi formulir pendaftaran dan unggah berkas persyaratan untuk melanjutkan ke tahap pembayaran biaya registrasi.
          </p>
        </div>

        {/* ALUR TAHAPAN PPDB (STEP TRACKER) */}
        <div className="alur-tahapan-ppdb">
          <div className={`item-tahap-ppdb ${!hasilSukses ? 'aktif' : 'selesai'}`}>
            <div className="nomor-lingkar-tahap">
              {hasilSukses ? <Check size={18} strokeWidth={3} /> : '1'}
            </div>
            <div className="label-tahap-ppdb">
              <span className="judul-tahap-ppdb">Langkah 1: Isi Data & Unggah Berkas</span>
              <span className="sub-tahap-ppdb">Identitas Calon Siswa, Orang Tua & Dokumen</span>
            </div>
          </div>

          <div className="pemisah-tahap-ppdb"></div>

          <div className={`item-tahap-ppdb ${hasilSukses ? 'aktif' : ''}`}>
            <div className="nomor-lingkar-tahap">2</div>
            <div className="label-tahap-ppdb">
              <span className="judul-tahap-ppdb">Langkah 2: Pembayaran PPDB</span>
              <span className="sub-tahap-ppdb">Biaya Registrasi Rp250.000 via Midtrans</span>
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

        <div className="wadah-formulir-ppdb">
          {hasilSukses ? (
            /* TAMPILAN BERHASIL LANGKAH 1 & PENGARAHAN KE LANGKAH 2 (PEMBAYARAN MIDTRANS) */
            <div
              className="kotak-sukses-pendaftaran"
              style={{
                textAlign: 'center',
                padding: '40px 24px',
                background: '#FFFFFF',
                borderRadius: '20px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
              }}
            >
              {/* Ikon Centang Beranimasi Lembut */}
              <div
                style={{
                  margin: '0 auto 18px',
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  background: '#DCFCE7',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 14px rgba(22, 163, 74, 0.15)',
                }}
              >
                <Check size={40} strokeWidth={3} />
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#F0FDF4',
                  color: '#15803D',
                  padding: '5px 16px',
                  borderRadius: '20px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  marginBottom: '12px',
                  border: '1px solid #BBF7D0',
                }}
              >
                <span>TAHAP 1 SELESAI • DATA TERVERIFIKASI</span>
              </div>

              <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#14532D', marginBottom: '8px', letterSpacing: '-0.3px' }}>
                Formulir &amp; Dokumen Berhasil Diterima!
              </h3>
              <p style={{ color: '#64748B', maxWidth: '600px', margin: '0 auto 28px', fontSize: '0.96rem', lineHeight: 1.6 }}>
                Pendaftaran calon peserta didik baru atas nama{' '}
                <strong style={{ color: '#1E293B' }}>{hasilSukses.nama_lengkap_anak}</strong> resmi tercatat dalam sistem Penerimaan Peserta Didik Baru (PPDB) SD Qita.
              </p>

              {/* Box Nomor Registrasi Resmi dengan Tombol Salin */}
              <div
                style={{
                  background: '#F8FAFC',
                  border: '2px dashed #93C5FD',
                  borderRadius: '16px',
                  padding: '20px 28px',
                  maxWidth: '520px',
                  margin: '0 auto 28px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Nomor Registrasi Resmi Anda
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    margin: '6px 0 10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontSize: '1.9rem',
                      fontWeight: 800,
                      color: '#1E3A8A',
                      letterSpacing: '1px',
                      fontFamily: 'monospace',
                    }}
                  >
                    {hasilSukses.nomor_registrasi}
                  </span>
                  <button
                    type="button"
                    onClick={() => salinNoReg(hasilSukses.nomor_registrasi)}
                    style={{
                      border: 'none',
                      background: tersalinNoReg ? '#16A34A' : '#2563EB',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      padding: '8px 14px',
                      fontSize: '0.84rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'background 0.2s',
                    }}
                  >
                    {tersalinNoReg ? <Check size={15} /> : <Copy size={15} />}
                    <span>{tersalinNoReg ? 'Tersalin!' : 'Salin Nomor'}</span>
                  </button>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                  Simpan nomor registrasi ini untuk melacak status verifikasi berkas dan mencetak tanda bukti resmi.
                </div>
              </div>

              {/* Box Pengarahan Langkah 2: Pembayaran Administrasi Rp250.000 */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #14532D 0%, #166534 100%)',
                  borderRadius: '16px',
                  padding: '26px 30px',
                  color: '#FFFFFF',
                  maxWidth: '680px',
                  margin: '0 auto 32px',
                  textAlign: 'left',
                  boxShadow: '0 8px 24px rgba(20, 83, 45, 0.18)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '14px',
                    borderBottom: '1px solid rgba(255,255,255,0.2)',
                    paddingBottom: '16px',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CreditCard size={24} color="#86EFAC" />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.6px', color: '#86EFAC', fontWeight: 700 }}>
                        Langkah Selanjutnya (Tahap 2)
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                        Pembayaran Biaya Administrasi PPDB
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.76rem', color: '#DCFCE7' }}>Total Tagihan Resmi</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.5px' }}>
                      Rp250.000
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '0.9rem', color: '#DCFCE7', lineHeight: 1.6, margin: '0 0 16px' }}>
                  Selesaikan biaya formulir &amp; seleksi observasi sebesar <strong>Rp250.000</strong> untuk membuka jadwal wawancara ramah anak dan mencetak tanda bukti resmi.
                </p>

                {/* Metode Pembayaran Pills */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '0.76rem', color: '#FFFFFF' }}>
                  <span style={{ background: 'rgba(255,255,255,0.15)', padding: '4px 10px', borderRadius: '6px' }}>
                    QRIS (GoPay, ShopeePay, OVO, Dana)
                  </span>
                  <span style={{ background: 'rgba(255,255,255,0.15)', padding: '4px 10px', borderRadius: '6px' }}>
                    Virtual Account (BCA, BNI, BRI, Mandiri, Permata)
                  </span>
                  <span style={{ background: 'rgba(255,255,255,0.15)', padding: '4px 10px', borderRadius: '6px' }}>
                    Kartu Debit / Kredit
                  </span>
                </div>
              </div>

              {/* Tombol Aksi */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <Link
                  to={`/ppdb/pembayaran/${hasilSukses.nomor_registrasi}`}
                  className="tombol-forest-green"
                  id="tombol-lanjutkan-pembayaran-ppdb"
                  style={{
                    padding: '14px 34px',
                    fontSize: '1rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    borderRadius: '10px',
                    boxShadow: '0 4px 14px rgba(20, 83, 45, 0.25)',
                  }}
                >
                  <CreditCard size={18} />
                  <span>Lanjutkan ke Pembayaran (Rp250.000)</span>
                  <ArrowRight size={18} strokeWidth={2.4} />
                </Link>

                <Link
                  to="/ppdb/cek-status"
                  className="tombol-outline-hijau"
                  style={{ padding: '14px 24px', fontSize: '0.96rem', borderRadius: '10px' }}
                >
                  <span>Cek Status Pendaftaran</span>
                </Link>
              </div>
            </div>
          ) : (
            /* FORMULIR INPUT LENGKAP & DOKUMEN */
            <form onSubmit={tanganiKirim}>
              {pesanGalat && (
                <div
                  style={{
                    backgroundColor: '#FEE2E2',
                    color: '#991B1B',
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '24px',
                    fontSize: '0.92rem',
                    border: '1px solid #FECACA',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <AlertCircle size={20} style={{ flexShrink: 0 }} />
                  <span>{pesanGalat}</span>
                </div>
              )}

              {/* BAGIAN A: DATA DIRI CALON SISWA */}
              <div className="judul-seksi-formulir">
                <User size={20} color="var(--warna-fresh-green)" />
                <span>A. Identitas Calon Siswa</span>
              </div>

              <div className="kisi-formulir-dua-kolom">
                {/* 1. Nama Lengkap Anak */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Nama Lengkap Anak <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="text"
                    name="nama_lengkap_anak"
                    value={formulir.nama_lengkap_anak}
                    onChange={tanganiPerubahan}
                    placeholder="Contoh: Muhammad Rayhan Al-Fatih"
                    className="bidang-input"
                    required
                  />
                </div>

                {/* 2. Nama Panggilan */}
                <div className="grup-masukan">
                  <label className="label-masukan">Nama Panggilan</label>
                  <input
                    type="text"
                    name="nama_panggilan"
                    value={formulir.nama_panggilan}
                    onChange={tanganiPerubahan}
                    placeholder="Contoh: Rayhan"
                    className="bidang-input"
                  />
                </div>

                {/* 3. Jenis Kelamin */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Jenis Kelamin <span className="bintang-wajib">*</span>
                  </label>
                  <select
                    name="jenis_kelamin"
                    value={formulir.jenis_kelamin}
                    onChange={tanganiPerubahan}
                    className="bidang-select"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                {/* 4. NIK Calon Siswa */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Nomor Induk Kependudukan (NIK) <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="text"
                    name="nik_anak"
                    value={formulir.nik_anak}
                    onChange={tanganiPerubahan}
                    placeholder="16 digit NIK dari Kartu Keluarga"
                    className="bidang-input"
                    maxLength={16}
                    required
                  />
                </div>

                {/* 5. Tempat Lahir */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Tempat Lahir <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="text"
                    name="tempat_lahir"
                    value={formulir.tempat_lahir}
                    onChange={tanganiPerubahan}
                    placeholder="Kota / Kabupaten Kelahiran"
                    className="bidang-input"
                    required
                  />
                </div>

                {/* 6. Tanggal Lahir */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Tanggal Lahir <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="date"
                    name="tanggal_lahir"
                    value={formulir.tanggal_lahir}
                    onChange={tanganiPerubahan}
                    className="bidang-input"
                    required
                  />
                </div>

                {/* 7. Agama */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Agama <span className="bintang-wajib">*</span>
                  </label>
                  <select
                    name="agama"
                    value={formulir.agama}
                    onChange={tanganiPerubahan}
                    className="bidang-select"
                  >
                    <option value="Islam">Islam</option>
                    <option value="Kristen">Kristen</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Buddha">Buddha</option>
                    <option value="Khonghucu">Khonghucu</option>
                  </select>
                </div>

                {/* 8. Urutan Anak & Saudara */}
                <div className="grup-masukan" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label className="label-masukan">Anak Ke-</label>
                    <input
                      type="number"
                      name="anak_ke"
                      min="1"
                      value={formulir.anak_ke}
                      onChange={tanganiPerubahan}
                      placeholder="1"
                      className="bidang-input"
                    />
                  </div>
                  <div>
                    <label className="label-masukan">Dari Bersaudara</label>
                    <input
                      type="number"
                      name="jumlah_saudara"
                      min="1"
                      value={formulir.jumlah_saudara}
                      onChange={tanganiPerubahan}
                      placeholder="2"
                      className="bidang-input"
                    />
                  </div>
                </div>

                {/* 9. Asal Sekolah TK/PAUD */}
                <div className="grup-masukan">
                  <label className="label-masukan">Asal Sekolah TK / PAUD</label>
                  <input
                    type="text"
                    name="asal_sekolah_tk"
                    value={formulir.asal_sekolah_tk}
                    onChange={tanganiPerubahan}
                    placeholder="Nama TK / PAUD asal (jika ada)"
                    className="bidang-input"
                  />
                </div>

                {/* 10. Peminatan Program Unggulan */}
                <div className="grup-masukan">
                  <label className="label-masukan">Peminatan Program Unggulan</label>
                  <select
                    name="pilihan_program"
                    value={formulir.pilihan_program}
                    onChange={tanganiPerubahan}
                    className="bidang-select"
                  >
                    <option value="Reguler Bilingual Berkarakter">Reguler Bilingual Berkarakter (Creative Curriculum)</option>
                    <option value="Tahfidz & Pembiasaan Akhlak">Tahfidz & Pembiasaan Akhlak (Metode Tilawati)</option>
                    <option value="Inklusi Ramah Anak">Pendidikan Inklusi Ramah Anak (Welcoming School)</option>
                    <option value="Sains, Robotika & Literasi Digital">Sains, Robotika & Literasi Digital</option>
                    <option value="Pengembangan Bakat & Kepemimpinan">Pengembangan Minat, Bakat & Kepemimpinan</option>
                  </select>
                </div>
              </div>

              {/* BAGIAN B: DATA ORANG TUA / WALI */}
              <div className="judul-seksi-formulir">
                <Users size={20} color="var(--warna-fresh-green)" />
                <span>B. Data Orang Tua / Wali Murid</span>
              </div>

              <div className="kisi-formulir-dua-kolom">
                {/* 1. Nama Ayah */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Nama Ayah Kandung / Wali <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="text"
                    name="nama_ayah"
                    value={formulir.nama_ayah}
                    onChange={tanganiPerubahan}
                    placeholder="Nama lengkap ayah"
                    className="bidang-input"
                    required
                  />
                </div>

                {/* 2. Pekerjaan Ayah */}
                <div className="grup-masukan">
                  <label className="label-masukan">Pekerjaan Ayah</label>
                  <input
                    type="text"
                    name="pekerjaan_ayah"
                    value={formulir.pekerjaan_ayah}
                    onChange={tanganiPerubahan}
                    placeholder="PNS / Swasta / Wiraswasta / lainnya"
                    className="bidang-input"
                  />
                </div>

                {/* 3. Nama Ibu */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Nama Ibu Kandung <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="text"
                    name="nama_ibu"
                    value={formulir.nama_ibu}
                    onChange={tanganiPerubahan}
                    placeholder="Nama lengkap ibu"
                    className="bidang-input"
                    required
                  />
                </div>

                {/* 4. Pekerjaan Ibu */}
                <div className="grup-masukan">
                  <label className="label-masukan">Pekerjaan Ibu</label>
                  <input
                    type="text"
                    name="pekerjaan_ibu"
                    value={formulir.pekerjaan_ibu}
                    onChange={tanganiPerubahan}
                    placeholder="PNS / Swasta / Ibu Rumah Tangga / lainnya"
                    className="bidang-input"
                  />
                </div>

                {/* 5. Nomor WhatsApp */}
                <div className="grup-masukan">
                  <label className="label-masukan">
                    Nomor WhatsApp Aktif <span className="bintang-wajib">*</span>
                  </label>
                  <input
                    type="tel"
                    name="nomor_whatsapp"
                    value={formulir.nomor_whatsapp}
                    onChange={tanganiPerubahan}
                    placeholder="Contoh: 081234567890 (Wajib untuk notifikasi & Midtrans)"
                    className="bidang-input"
                    required
                  />
                </div>

                {/* 6. Email Orang Tua */}
                <div className="grup-masukan">
                  <label className="label-masukan">Email Orang Tua (Opsional)</label>
                  <input
                    type="email"
                    name="email_orang_tua"
                    value={formulir.email_orang_tua}
                    onChange={tanganiPerubahan}
                    placeholder="Contoh: orangtua@gmail.com"
                    className="bidang-input"
                  />
                </div>

                {/* 7. Alamat Lengkap */}
                <div className="grup-masukan kolom-formulir-penuh">
                  <label className="label-masukan">
                    Alamat Lengkap Domisili <span className="bintang-wajib">*</span>
                  </label>
                  <textarea
                    name="alamat_domisili"
                    value={formulir.alamat_domisili}
                    onChange={tanganiPerubahan}
                    placeholder="Jalan, Gang, RT/RW, Dusun/Kelurahan, Kecamatan, dan Kabupaten tempat tinggal saat ini..."
                    className="bidang-textarea"
                    rows="3"
                    required
                  ></textarea>
                </div>
              </div>

              {/* BAGIAN C: UNGGAH DOKUMEN PERSYARATAN */}
              <div className="judul-seksi-formulir">
                <UploadCloud size={20} color="var(--warna-fresh-green)" />
                <span>C. Unggah Berkas & Dokumen Persyaratan</span>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: '-12px', marginBottom: '14px' }}>
                Format yang didukung: <strong>JPG, PNG, atau PDF</strong> dengan ukuran maksimum <strong>3 MB</strong> per berkas.
              </p>

              <div className="kisi-upload-dokumen">
                {/* 1. Upload Kartu Keluarga */}
                <div className={`kartu-upload-dokumen ${dokumen.kk.dataUrl ? 'terisi' : ''}`}>
                  <input
                    type="file"
                    ref={inputKkRef}
                    onChange={(e) => tanganiUnggahBerkas(e, 'kk')}
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    style={{ display: 'none' }}
                  />
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--warna-forest-green)' }}>
                        1. Kartu Keluarga (KK) <span className="bintang-wajib">*</span>
                      </span>
                      {dokumen.kk.dataUrl && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#16A34A', fontWeight: 700 }}>
                          <Check size={14} /> Terunggah
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px' }}>
                      Scan / foto jelas lembar Kartu Keluarga asli.
                    </p>
                  </div>

                  {dokumen.kk.dataUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid #BBF7D0', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        {!dokumen.kk.isPdf ? (
                          <img
                            src={dokumen.kk.dataUrl}
                            alt="Thumbnail KK"
                            onClick={() => bukaPratinjau('Kartu Keluarga (KK)', dokumen.kk)}
                            style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #BBF7D0', cursor: 'pointer', flexShrink: 0 }}
                            title="Klik untuk memperbesar gambar"
                          />
                        ) : (
                          <div
                            onClick={() => bukaPratinjau('Kartu Keluarga (KK)', dokumen.kk)}
                            style={{ width: '42px', height: '42px', borderRadius: '6px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                            title="Klik untuk melihat dokumen PDF"
                          >
                            <FileText size={22} color="#16A34A" />
                          </div>
                        )}
                        <div style={{ overflow: 'hidden' }}>
                          <div className="nama-berkas-terpilih" title={dokumen.kk.nama}>{dokumen.kk.nama}</div>
                          <div className="ukuran-berkas-terpilih">{dokumen.kk.ukuran}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => bukaPratinjau('Kartu Keluarga (KK)', dokumen.kk)}
                          className="tombol-lihat-berkas"
                          title="Lihat dokumen KK"
                        >
                          <Eye size={14} />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => hapusBerkas('kk', inputKkRef)}
                          style={{ border: 'none', background: '#FEE2E2', color: '#DC2626', borderRadius: 'var(--radius-sm)', padding: '6px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Hapus berkas"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="area-drop-upload" onClick={() => inputKkRef.current?.click()}>
                      <UploadCloud size={28} color="var(--warna-fresh-green)" />
                      <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--warna-forest-green)' }}>
                        Klik untuk Pilih File KK
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>JPG, PNG, atau PDF (maks. 3MB)</span>
                    </div>
                  )}
                </div>

                {/* 2. Upload Akta Kelahiran */}
                <div className={`kartu-upload-dokumen ${dokumen.akta.dataUrl ? 'terisi' : ''}`}>
                  <input
                    type="file"
                    ref={inputAktaRef}
                    onChange={(e) => tanganiUnggahBerkas(e, 'akta')}
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    style={{ display: 'none' }}
                  />
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--warna-forest-green)' }}>
                        2. Akta Kelahiran Anak <span className="bintang-wajib">*</span>
                      </span>
                      {dokumen.akta.dataUrl && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#16A34A', fontWeight: 700 }}>
                          <Check size={14} /> Terunggah
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px' }}>
                      Scan / foto jelas lembar Akta Kelahiran resmi.
                    </p>
                  </div>

                  {dokumen.akta.dataUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid #BBF7D0', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        {!dokumen.akta.isPdf ? (
                          <img
                            src={dokumen.akta.dataUrl}
                            alt="Thumbnail Akta"
                            onClick={() => bukaPratinjau('Akta Kelahiran Calon Siswa', dokumen.akta)}
                            style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #BBF7D0', cursor: 'pointer', flexShrink: 0 }}
                            title="Klik untuk memperbesar gambar"
                          />
                        ) : (
                          <div
                            onClick={() => bukaPratinjau('Akta Kelahiran Calon Siswa', dokumen.akta)}
                            style={{ width: '42px', height: '42px', borderRadius: '6px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                            title="Klik untuk melihat dokumen PDF"
                          >
                            <FileText size={22} color="#16A34A" />
                          </div>
                        )}
                        <div style={{ overflow: 'hidden' }}>
                          <div className="nama-berkas-terpilih" title={dokumen.akta.nama}>{dokumen.akta.nama}</div>
                          <div className="ukuran-berkas-terpilih">{dokumen.akta.ukuran}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => bukaPratinjau('Akta Kelahiran Calon Siswa', dokumen.akta)}
                          className="tombol-lihat-berkas"
                          title="Lihat dokumen Akta"
                        >
                          <Eye size={14} />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => hapusBerkas('akta', inputAktaRef)}
                          style={{ border: 'none', background: '#FEE2E2', color: '#DC2626', borderRadius: 'var(--radius-sm)', padding: '6px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Hapus berkas"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="area-drop-upload" onClick={() => inputAktaRef.current?.click()}>
                      <UploadCloud size={28} color="var(--warna-fresh-green)" />
                      <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--warna-forest-green)' }}>
                        Klik untuk Pilih File Akta
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>JPG, PNG, atau PDF (maks. 3MB)</span>
                    </div>
                  )}
                </div>

                {/* 3. Upload Pasfoto Siswa 3x4 */}
                <div className={`kartu-upload-dokumen ${dokumen.foto.dataUrl ? 'terisi' : ''}`}>
                  <input
                    type="file"
                    ref={inputFotoRef}
                    onChange={(e) => tanganiUnggahBerkas(e, 'foto')}
                    accept=".jpg,.jpeg,.png,.webp"
                    style={{ display: 'none' }}
                  />
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--warna-forest-green)' }}>
                        3. Pasfoto Anak (3x4) <span className="bintang-wajib">*</span>
                      </span>
                      {dokumen.foto.dataUrl && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#16A34A', fontWeight: 700 }}>
                          <Check size={14} /> Terunggah
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px' }}>
                      Foto rapi terbaru calon siswa (latar bebas/merah/biru).
                    </p>
                  </div>

                  {dokumen.foto.dataUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid #BBF7D0', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        <img
                          src={dokumen.foto.dataUrl}
                          alt="Thumbnail Pasfoto"
                          onClick={() => bukaPratinjau('Pasfoto Calon Siswa (3x4)', dokumen.foto)}
                          style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #BBF7D0', cursor: 'pointer', flexShrink: 0 }}
                          title="Klik untuk melihat pasfoto"
                        />
                        <div style={{ overflow: 'hidden' }}>
                          <div className="nama-berkas-terpilih" title={dokumen.foto.nama}>{dokumen.foto.nama}</div>
                          <div className="ukuran-berkas-terpilih">{dokumen.foto.ukuran}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => bukaPratinjau('Pasfoto Calon Siswa (3x4)', dokumen.foto)}
                          className="tombol-lihat-berkas"
                          title="Lihat pasfoto"
                        >
                          <Eye size={14} />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => hapusBerkas('foto', inputFotoRef)}
                          style={{ border: 'none', background: '#FEE2E2', color: '#DC2626', borderRadius: 'var(--radius-sm)', padding: '6px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Hapus berkas"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="area-drop-upload" onClick={() => inputFotoRef.current?.click()}>
                      <UploadCloud size={28} color="var(--warna-fresh-green)" />
                      <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--warna-forest-green)' }}>
                        Klik untuk Unggah Pasfoto
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>JPG atau PNG (maks. 3MB)</span>
                    </div>
                  )}
                </div>

                {/* 4. Upload Surat Keterangan / Ijazah TK (Opsional) */}
                <div className={`kartu-upload-dokumen ${dokumen.ijazah_tk.dataUrl ? 'terisi' : ''}`}>
                  <input
                    type="file"
                    ref={inputIjazahRef}
                    onChange={(e) => tanganiUnggahBerkas(e, 'ijazah_tk')}
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    style={{ display: 'none' }}
                  />
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--warna-forest-green)' }}>
                        4. Ijazah / Surat Keterangan TK <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 400 }}>(Opsional)</span>
                      </span>
                      {dokumen.ijazah_tk.dataUrl && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#16A34A', fontWeight: 700 }}>
                          <Check size={14} /> Terunggah
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px' }}>
                      Surat keterangan lulus TK/PAUD (bisa disusulkan).
                    </p>
                  </div>

                  {dokumen.ijazah_tk.dataUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid #BBF7D0', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        {!dokumen.ijazah_tk.isPdf ? (
                          <img
                            src={dokumen.ijazah_tk.dataUrl}
                            alt="Thumbnail Ijazah TK"
                            onClick={() => bukaPratinjau('Surat Keterangan / Ijazah TK', dokumen.ijazah_tk)}
                            style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #BBF7D0', cursor: 'pointer', flexShrink: 0 }}
                            title="Klik untuk memperbesar gambar"
                          />
                        ) : (
                          <div
                            onClick={() => bukaPratinjau('Surat Keterangan / Ijazah TK', dokumen.ijazah_tk)}
                            style={{ width: '42px', height: '42px', borderRadius: '6px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                            title="Klik untuk melihat dokumen PDF"
                          >
                            <FileText size={22} color="#16A34A" />
                          </div>
                        )}
                        <div style={{ overflow: 'hidden' }}>
                          <div className="nama-berkas-terpilih" title={dokumen.ijazah_tk.nama}>{dokumen.ijazah_tk.nama}</div>
                          <div className="ukuran-berkas-terpilih">{dokumen.ijazah_tk.ukuran}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => bukaPratinjau('Surat Keterangan / Ijazah TK', dokumen.ijazah_tk)}
                          className="tombol-lihat-berkas"
                          title="Lihat dokumen TK"
                        >
                          <Eye size={14} />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => hapusBerkas('ijazah_tk', inputIjazahRef)}
                          style={{ border: 'none', background: '#FEE2E2', color: '#DC2626', borderRadius: 'var(--radius-sm)', padding: '6px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Hapus berkas"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="area-drop-upload" onClick={() => inputIjazahRef.current?.click()}>
                      <UploadCloud size={28} color="var(--warna-fresh-green)" />
                      <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--warna-forest-green)' }}>
                        Pilih File Surat/Ijazah TK
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>JPG, PNG, atau PDF (opsional)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* CATATAN & TOMBOL SUBMIT */}
              <div
                style={{
                  background: '#F0FDF4',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px 20px',
                  marginTop: '28px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  border: '1px solid #BBF7D0',
                }}
              >
                <ShieldCheck size={22} color="var(--warna-fresh-green)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <p style={{ fontSize: '0.82rem', color: '#166534', margin: 0, lineHeight: 1.5 }}>
                  Dengan menekan tombol <strong>Kirim Pendaftaran & Lanjut ke Pembayaran</strong>, Anda menyatakan bahwa seluruh data calon siswa yang diisikan adalah benar dan dapat dipertanggungjawabkan sesuai ketentuan PPDB SD Qita.
                </p>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={sedangMemproses}
                  className="tombol-forest-green"
                  id="tombol-kirim-formulir-ppdb"
                  style={{
                    minWidth: '260px',
                    padding: '14px 28px',
                    fontSize: '1rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                  }}
                >
                  {sedangMemproses ? (
                    'Menyimpan Data & Mengunggah Berkas...'
                  ) : (
                    <>
                      <span>Kirim Pendaftaran & Lanjut ke Pembayaran</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* POPUP MODAL PRATINJAU DOKUMEN (PREVIEW MODAL) */}
      {pratinjauModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
          }}
          onClick={() => setPratinjauModal(null)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '820px',
              width: '100%',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)',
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
                padding: '18px 24px',
                borderBottom: '1px solid #E2E8F0',
                background: '#F8FAFC',
              }}
            >
              <div>
                <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--warna-forest-green)', fontWeight: 800 }}>
                  {pratinjauModal.judul}
                </h4>
                <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  {pratinjauModal.namaBerkas} ({pratinjauModal.ukuran})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPratinjauModal(null)}
                style={{
                  border: 'none',
                  background: '#E2E8F0',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#475569',
                  transition: 'all 0.2s',
                }}
                title="Tutup Pratinjau"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div
              style={{
                padding: '24px',
                overflowY: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0F172A',
                minHeight: '340px',
                maxHeight: '68vh',
              }}
            >
              {pratinjauModal.isPdf ? (
                <div style={{ width: '100%', height: '560px' }}>
                  <iframe
                    src={pratinjauModal.dataUrl}
                    title={pratinjauModal.judul}
                    style={{ width: '100%', height: '100%', border: 'none', borderRadius: '10px', background: '#FFFFFF' }}
                  />
                </div>
              ) : (
                <img
                  src={pratinjauModal.dataUrl}
                  alt={pratinjauModal.judul}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '64vh',
                    objectFit: 'contain',
                    borderRadius: '8px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  }}
                />
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: '14px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid #E2E8F0',
                background: '#FFFFFF',
              }}
            >
              <a
                href={pratinjauModal.dataUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.88rem',
                  color: 'var(--warna-fresh-green)',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={16} />
                <span>Buka di Tab Baru</span>
              </a>
              <button
                type="button"
                onClick={() => setPratinjauModal(null)}
                className="tombol-forest-green"
                style={{ padding: '8px 22px', fontSize: '0.92rem' }}
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
