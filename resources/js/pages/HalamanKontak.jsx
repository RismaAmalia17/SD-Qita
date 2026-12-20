import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { kirimPesanKontak } from '../services/layananApi';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Compass,
  MessageCircle,
} from 'lucide-react';

// Halaman Khusus: Informasi Kontak, Lokasi & Komunikasi Sekolah SD Qita
export default function HalamanKontak({ profilSekolah }) {
  const [pesanForm, setPesanForm] = useState({
    nama_pengirim: '',
    email: '',
    nomor_telepon: '',
    subjek: 'Informasi Pendaftaran Siswa Baru',
    isi_pesan: '',
  });

  const [sedangKirim, setSedangKirim] = useState(false);
  const [statusKirim, setStatusKirim] = useState({ sukses: false, pesan: '' });

  const tanganiUbah = (e) => {
    const { name, value } = e.target;
    setPesanForm((lama) => ({ ...lama, [name]: value }));
  };

  const tanganiKirimPesan = async (e) => {
    e.preventDefault();
    if (!pesanForm.nama_pengirim || !pesanForm.email || !pesanForm.isi_pesan) {
      setStatusKirim({
        sukses: false,
        pesan: 'Mohon lengkapi nama pengirim, email, dan isi pesan Anda.',
      });
      return;
    }

    setSedangKirim(true);
    setStatusKirim({ sukses: false, pesan: '' });

    try {
      const hasil = await kirimPesanKontak(pesanForm);
      if (hasil.sukses) {
        setStatusKirim({
          sukses: true,
          pesan: 'Pesan Anda telah berhasil diterima oleh bagian administrasi SD Qita. Petugas kami akan segera menghubungi Anda.',
        });
        setPesanForm({
          nama_pengirim: '',
          email: '',
          nomor_telepon: '',
          subjek: 'Informasi Pendaftaran Siswa Baru',
          isi_pesan: '',
        });
      } else {
        setStatusKirim({
          sukses: false,
          pesan: hasil.pesan || 'Gagal mengirimkan pesan.',
        });
      }
    } catch (err) {
      setStatusKirim({
        sukses: false,
        pesan: 'Terjadi kendala jaringan saat mengirimkan pesan.',
      });
    } finally {
      setSedangKirim(false);
    }
  };

  const alamat =
    profilSekolah?.alamat_lengkap ||
    'Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152';
  const telepon = profilSekolah?.nomor_telepon || '083131555501';
  const email = profilSekolah?.email_resmi || 'sdqita@gmail.com';

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span className="aktif">Kontak</span>
          </div>
          <h1 className="judul-halaman-sub">Hubungi &amp; Kunjungi SD Qita</h1>
          <p className="subjudul-halaman-sub">
            Kami siap menyambut silaturahmi orang tua, menjawab pertanyaan seputar kurikulum, serta mendampingi pendaftaran ananda.
          </p>
        </div>
      </section>

      {/* Konten Rincian Kontak & Formulir Pesan */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          <div className="susunan-kontak-dua-kolom">
            {/* Kolom Kiri: Rincian Alamat & Saluran Komunikasi Resmi */}
            <div className="kartu-info-kontak-lengkap">
              <div className="lencana-kategori-monokrom">
                <MapPin size={15} strokeWidth={2.2} />
                <span>Sekretariat &amp; Lokasi Kampus</span>
              </div>
              <h2 className="judul-seksi-besar">Sekretariat Pendaftaran</h2>
              <p className="keterangan-paragraf">
                Silakan datang langsung ke kampus SD Qita pada jam pelayanan atau hubungi kami melalui saluran resmi berikut:
              </p>

              <div className="daftar-butir-kontak-resmi">
                <div className="item-kontak-resmi-baris">
                  <div className="wadah-ikon-kontak-bulat">
                    <MapPin size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="judul-label-kontak">Alamat Kampus Sekolah</h3>
                    <p className="isi-teks-kontak">{alamat}</p>
                    <span className="keterangan-tambahan-kontak">Akses mudah dijangkau kendaraan roda dua maupun roda empat.</span>
                  </div>
                </div>

                <div className="item-kontak-resmi-baris">
                  <div className="wadah-ikon-kontak-bulat">
                    <Phone size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="judul-label-kontak">Telepon &amp; Layanan Informasi</h3>
                    <p className="isi-teks-kontak">{telepon}</p>
                    <span className="keterangan-tambahan-kontak">Tersedia konsultasi daring selama jam operasional.</span>
                  </div>
                </div>

                <div className="item-kontak-resmi-baris">
                  <div className="wadah-ikon-kontak-bulat" style={{ background: '#DCFCE7', color: '#166534' }}>
                    <MessageCircle size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="judul-label-kontak">WhatsApp Resmi Sekolah</h3>
                    <p className="isi-teks-kontak">087711555501</p>
                    <a
                      href="https://wa.me/6287711555501"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        marginTop: '6px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        background: '#16834A',
                        color: '#FFFFFF',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      <MessageCircle size={15} />
                      <span>Hubungi via WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div className="item-kontak-resmi-baris">
                  <div className="wadah-ikon-kontak-bulat">
                    <Mail size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="judul-label-kontak">Surat Elektronik (Email)</h3>
                    <p className="isi-teks-kontak">{email}</p>
                    <span className="keterangan-tambahan-kontak">Untuk korespondensi resmi, kemitraan, dan permohonan informasi.</span>
                  </div>
                </div>

                <div className="item-kontak-resmi-baris">
                  <div className="wadah-ikon-kontak-bulat">
                    <Clock size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="judul-label-kontak">Jam Operasional Pelayanan</h3>
                    <p className="isi-teks-kontak">Senin – Jumat: 07.30 – 15.30 WIB</p>
                    <p className="isi-teks-kontak">Sabtu: 08.00 – 12.00 WIB (Khusus Konsultasi PPDB)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Formulir Kirim Pesan Pertanyaan Publik */}
            <div className="kartu-formulir-pesan-resmi">
              <h3 className="judul-formulir-kontak-h3">Kirimkan Pertanyaan atau Pesan</h3>
              <p className="deskripsi-formulir-kontak-p">
                Tuliskan hal yang ingin Anda ketahui terkait profil, kurikulum, atau pendaftaran siswa baru:
              </p>

              {statusKirim.pesan && (
                <div
                  className={`kotak-notif-pesan-kirim ${statusKirim.sukses ? 'sukses' : 'galat'}`}
                >
                  {statusKirim.sukses ? (
                    <CheckCircle2 size={18} className="ikon-notif-sukses" />
                  ) : (
                    <AlertCircle size={18} className="ikon-notif-galat" />
                  )}
                  <span>{statusKirim.pesan}</span>
                </div>
              )}

              <form onSubmit={tanganiKirimPesan} className="formulir-kontak-elegan">
                <div className="grup-bidang-input">
                  <label className="label-teks-bidang">Nama Lengkap Orang Tua / Wali</label>
                  <input
                    type="text"
                    name="nama_pengirim"
                    value={pesanForm.nama_pengirim}
                    onChange={tanganiUbah}
                    placeholder="Contoh: Hendra Kamil"
                    className="bidang-teks-input"
                    required
                  />
                </div>

                <div className="grup-bidang-input">
                  <label className="label-teks-bidang">Alamat Email</label>
                  <input
                    type="email"
                    name="email"
                    value={pesanForm.email}
                    onChange={tanganiUbah}
                    placeholder="contoh@email.com"
                    className="bidang-teks-input"
                    required
                  />
                </div>

                <div className="grup-bidang-input">
                  <label className="label-teks-bidang">Nomor WhatsApp Aktif</label>
                  <input
                    type="tel"
                    name="nomor_telepon"
                    value={pesanForm.nomor_telepon}
                    onChange={tanganiUbah}
                    placeholder="081234567890"
                    className="bidang-teks-input"
                  />
                </div>

                <div className="grup-bidang-input">
                  <label className="label-teks-bidang">Topik Pertanyaan</label>
                  <select
                    name="subjek"
                    value={pesanForm.subjek}
                    onChange={tanganiUbah}
                    className="bidang-select-input"
                  >
                    <option value="Informasi Pendaftaran Siswa Baru">Informasi Pendaftaran Siswa Baru</option>
                    <option value="Jadwal Observasi & Wawancara">Jadwal Observasi &amp; Wawancara</option>
                    <option value="Biaya Pendidikan & Program">Biaya Pendidikan &amp; Program</option>
                    <option value="Kunjungan Langsung ke Sekolah">Kunjungan Langsung ke Sekolah</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div className="grup-bidang-input">
                  <label className="label-teks-bidang">Isi Pesan atau Pertanyaan</label>
                  <textarea
                    name="isi_pesan"
                    value={pesanForm.isi_pesan}
                    onChange={tanganiUbah}
                    rows="4"
                    placeholder="Tuliskan pesan pertanyaan Anda dengan jelas..."
                    className="bidang-textarea-input"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={sedangKirim}
                  className="tombol-forest-green tombol-kirim-pesan-lebar"
                >
                  <Send size={16} strokeWidth={2.2} />
                  <span>{sedangKirim ? 'Mengirimkan Pesan...' : 'Kirimkan Pesan Sekarang'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

