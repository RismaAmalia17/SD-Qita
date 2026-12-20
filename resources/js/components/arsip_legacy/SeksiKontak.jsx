import React, { useState } from 'react';
import { kirimPesanKontak } from '../services/layananApi';

// Bagian Lokasi Sekolah & Formulir Pertanyaan Publik — Modern Premium Green SD Qita
export default function SeksiKontak({ profilSekolah }) {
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
        pesan: 'Mohon isi nama, email, dan isi pesan Anda.',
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
          pesan: 'Pesan Anda telah berhasil diterima oleh bagian administrasi SD Qita. Kami akan segera menghubungi Anda.',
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

  const alamat = profilSekolah?.alamat_lengkap || 'Jl. Pendidikan Ceria No. 45, Kecamatan Sukamaju, Kota Harapan';
  const telepon = profilSekolah?.nomor_telepon || '(021) 7890-1234';
  const email = profilSekolah?.email_resmi || 'kontak@sdqita.sch.id';

  return (
    <section className="bagian-seksi latar-mint" id="kontak">
      <div id="lokasi" style={{ position: 'relative', top: '-90px' }} />
      <div className="wadah-halaman">
        <div className="kepala-seksi">
          <div className="subjudul-seksi">Lokasi &amp; Kontak</div>
          <h2 className="judul-seksi">Kunjungi &amp; Hubungi SD Qita</h2>
          <p className="keterangan-seksi">
            Kami siap menyambut kunjungan silaturahmi orang tua dan memberikan konsultasi pendidikan terbaik untuk ananda.
          </p>
        </div>

        <div className="susunan-kontak-grid">
          {/* Kolom Kiri: Rincian Lokasi & Kontak */}
          <div className="kartu-info-kontak">
            <h3 style={{ fontSize: '1.25rem', color: 'var(--warna-forest-green)' }}>
              Sekretariat &amp; Lokasi Kampus
            </h3>

            <div className="butir-kontak-detail">
              <div className="ikon-kontak-lingkar">📍</div>
              <div>
                <div className="judul-detail-kontak">Alamat Sekolah</div>
                <div className="isi-detail-kontak">{alamat}</div>
              </div>
            </div>

            <div className="butir-kontak-detail">
              <div className="ikon-kontak-lingkar">📞</div>
              <div>
                <div className="judul-detail-kontak">Telepon Kantor</div>
                <div className="isi-detail-kontak">{telepon}</div>
              </div>
            </div>

            <div className="butir-kontak-detail">
              <div className="ikon-kontak-lingkar">✉️</div>
              <div>
                <div className="judul-detail-kontak">Email Resmi</div>
                <div className="isi-detail-kontak">{email}</div>
              </div>
            </div>

            <div className="butir-kontak-detail">
              <div className="ikon-kontak-lingkar">⏰</div>
              <div>
                <div className="judul-detail-kontak">Jam Pelayanan PPDB</div>
                <div className="isi-detail-kontak">Senin – Jumat: 07.30 – 15.30 WIB | Sabtu: 08.00 – 12.00 WIB</div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Formulir Kirim Pesan */}
          <div style={{ background: 'var(--warna-white)', padding: '34px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--warna-garis-hijau)', boxShadow: 'var(--bayangan-sedang)' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--warna-forest-green)', marginBottom: '16px' }}>
              Kirimkan Pesan atau Pertanyaan
            </h3>

            {statusKirim.pesan && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '18px',
                  fontSize: '0.9rem',
                  backgroundColor: statusKirim.sukses ? 'var(--warna-mint-bg)' : '#FEE2E2',
                  color: statusKirim.sukses ? 'var(--warna-forest-green)' : '#991B1B',
                  border: `1px solid ${statusKirim.sukses ? 'var(--warna-fresh-green)' : '#FECACA'}`,
                }}
              >
                {statusKirim.sukses ? '✅' : '⚠️'} {statusKirim.pesan}
              </div>
            )}

            <form onSubmit={tanganiKirimPesan}>
              <div className="grup-masukan">
                <label className="label-masukan">Nama Lengkap</label>
                <input
                  type="text"
                  name="nama_pengirim"
                  value={pesanForm.nama_pengirim}
                  onChange={tanganiUbah}
                  placeholder="Nama orang tua / wali"
                  className="bidang-input"
                  required
                />
              </div>

              <div className="grup-masukan">
                <label className="label-masukan">Alamat Email</label>
                <input
                  type="email"
                  name="email"
                  value={pesanForm.email}
                  onChange={tanganiUbah}
                  placeholder="contoh@email.com"
                  className="bidang-input"
                  required
                />
              </div>

              <div className="grup-masukan">
                <label className="label-masukan">Nomor WhatsApp Aktif</label>
                <input
                  type="tel"
                  name="nomor_telepon"
                  value={pesanForm.nomor_telepon}
                  onChange={tanganiUbah}
                  placeholder="08xxxxxxxxxx"
                  className="bidang-input"
                />
              </div>

              <div className="grup-masukan">
                <label className="label-masukan">Topik Pertanyaan</label>
                <select
                  name="subjek"
                  value={pesanForm.subjek}
                  onChange={tanganiUbah}
                  className="bidang-select"
                >
                  <option value="Informasi Pendaftaran Siswa Baru">Informasi Pendaftaran Siswa Baru</option>
                  <option value="Jadwal Observasi & Wawancara">Jadwal Observasi & Wawancara</option>
                  <option value="Biaya Pendidikan & Beasiswa">Biaya Pendidikan & Beasiswa</option>
                  <option value="Kunjungan Langsung ke Sekolah">Kunjungan Langsung ke Sekolah</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div className="grup-masukan">
                <label className="label-masukan">Isi Pesan</label>
                <textarea
                  name="isi_pesan"
                  value={pesanForm.isi_pesan}
                  onChange={tanganiUbah}
                  placeholder="Tuliskan pertanyaan Anda mengenai pendaftaran, program, atau fasilitas..."
                  className="bidang-textarea"
                  rows="3"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={sedangKirim}
                className="tombol-forest-green"
                style={{ width: '100%', marginTop: '8px', padding: '12px' }}
              >
                {sedangKirim ? 'Mengirim Pesan...' : 'Kirim Pesan Sekarang'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
