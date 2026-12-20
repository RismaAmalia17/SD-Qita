import React from 'react';
import { Link } from 'react-router-dom';
import {
  School,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

// Halaman Khusus: Profil Sekolah SD Qita
export default function HalamanProfilSekolah({ profilSekolah }) {
  const namaSekolah =
    profilSekolah?.nama_sekolah || 'SD Qaryah Thayyibah Purwokerto';
  const namaKepala =
    profilSekolah?.nama_kepala_sekolah || 'Ust. Muhammad Syaifuddin, S.TP.';
  const akreditasi = profilSekolah?.akreditasi || 'Terakreditasi';
  const alamat =
    profilSekolah?.alamat_lengkap ||
    'Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152';
  const telepon = profilSekolah?.nomor_telepon || '083131555501';
  const email = profilSekolah?.email_resmi || 'sdqita@gmail.com';
  const visi =
    profilSekolah?.visi ||
    'Tumbuhnya Generasi yang Berkarakter Islami, Berjiwa Mandiri, dan Berwawasan Lingkungan';

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Profil</span>
            <span>/</span>
            <span className="aktif">Profil Sekolah</span>
          </div>
          <h1 className="judul-halaman-sub">Profil Lembaga SD Qita</h1>
          <p className="subjudul-halaman-sub">
            Membangun generasi berkarakter islami, berjiwa mandiri, dan berwawasan lingkungan melalui keteladanan serta pembelajaran ramah anak.
          </p>
        </div>
      </section>

      {/* Konten Utama Profil Sekolah */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Baris Identitas Visual & Pengantar Lembaga */}
          <div className="susunan-profil-lengkap">
            {/* Kolom Kiri: Logo Resmi Lembaga */}
            <div className="bingkai-logo-profil-sekolah">
              <img
                src="/aset/logo_sd_qita.png"
                alt="Logo Resmi SD Qaryah Thayyibah Purwokerto"
                className="gambar-logo-profil-besar"
              />
              <div className="kartu-identitas-logo-profil">
                <div className="nama-sekolah-logo-profil">{namaSekolah}</div>
                <div className="tagline-sekolah-logo-profil">
                  Islami • Mandiri • Berwawasan Lingkungan
                </div>
                <span className="lencana-welcoming-profil">Welcoming School</span>
              </div>
            </div>

            {/* Kolom Kanan: Pengantar Profil Lembaga */}
            <div className="isi-uraian-profil">
              <div className="lencana-kategori-monokrom">
                <School size={15} strokeWidth={2.2} />
                <span>Profil Lembaga Pendidikan</span>
              </div>
              <h2 className="judul-seksi-besar">{namaSekolah}</h2>
              <p className="paragraf-deskripsi">
                SD Qaryah Thayyibah Purwokerto (SD Qita) adalah lembaga pendidikan dasar yang berakar pada keteladanan budi pekerti islami, penumbuhan kemandirian, dan kepedulian lingkungan hidup. Sebagai sekolah ramah anak (<em>Welcoming School</em>), SD Qita berkomitmen mendampingi setiap peserta didik tumbuh sesuai fitrah dan potensi terbaiknya dalam suasana belajar yang aman, nyaman, dan menyenangkan.
              </p>

              <div className="sorotan-visi-profil-kartu">
                <div className="label-sorotan-visi">Visi Utama Lembaga</div>
                <div className="teks-sorotan-visi">"{visi}"</div>
              </div>

              <p className="paragraf-deskripsi">
                Kurikulum pembelajaran dirancang secara terpadu melalui pembiasaan adab harian, penguatan literasi dan sains, serta pendidikan inklusif yang melatih kepemimpinan dan empati sosial sejak usia dini.
              </p>
            </div>
          </div>

          {/* Tabel Informasi Identitas Resmi Sekolah */}
          <div className="kotak-data-legalitas-resmi">
            <h3 className="judul-sub-kotak">
              <ShieldCheck size={20} className="ikon-monokrom-hijau" />
              <span>Data Identitas Resmi Sekolah</span>
            </h3>
            <div className="kisi-tabel-identitas">
              <div className="butir-data-identitas">
                <span className="label-identitas">Nama Resmi Lembaga:</span>
                <span className="nilai-identitas"><strong>{namaSekolah}</strong></span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Kepala Sekolah:</span>
                <span className="nilai-identitas"><strong>{namaKepala}</strong></span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Status Akreditasi:</span>
                <span className="nilai-identitas"><strong>{akreditasi}</strong></span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Karakter Lembaga:</span>
                <span className="nilai-identitas">Sekolah Ramah Anak (Welcoming School)</span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Kurikulum yang Digunakan:</span>
                <span className="nilai-identitas">Kurikulum Merdeka &amp; Khas SD Qita</span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Alamat Kampus:</span>
                <span className="nilai-identitas">{alamat}</span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Telepon &amp; Layanan Informasi:</span>
                <span className="nilai-identitas"><strong>{telepon}</strong></span>
              </div>
              <div className="butir-data-identitas">
                <span className="label-identitas">Surat Elektronik (Email):</span>
                <span className="nilai-identitas"><strong>{email}</strong></span>
              </div>
            </div>
          </div>

          {/* Tiga Nilai Inti (Core Values) */}
          <div className="bagian-nilai-inti-sekolah">
            <div className="kepala-seksi-tengah">
              <h2 className="judul-seksi-besar">Tiga Nilai Inti SD Qita</h2>
              <p className="keterangan-seksi-tengah">
                Fondasi perilaku dan adab yang dibiasakan dalam keseharian setiap civitas akademika.
              </p>
            </div>

            <div className="kisi-tiga-nilai">
              <div className="kartu-nilai-bersih">
                <div className="angka-nomor-nilai">01</div>
                <h3 className="judul-nilai-teks">Berkarakter Islami</h3>
                <p className="deskripsi-nilai-teks">
                  Menanamkan nilai-nilai keimanan, ketakwaan, adab mulia, serta kecintaan beribadah dan mengamalkan ajaran Islam dalam keseharian.
                </p>
              </div>

              <div className="kartu-nilai-bersih">
                <div className="angka-nomor-nilai">02</div>
                <h3 className="judul-nilai-teks">Berjiwa Mandiri</h3>
                <p className="deskripsi-nilai-teks">
                  Menumbuhkan kemandirian, kepercayaan diri, tanggung jawab, dan daya juang belajar melalui pengalaman eksplorasi aktif.
                </p>
              </div>

              <div className="kartu-nilai-bersih">
                <div className="angka-nomor-nilai">03</div>
                <h3 className="judul-nilai-teks">Berwawasan Lingkungan</h3>
                <p className="deskripsi-nilai-teks">
                  Membiasakan budaya hidup bersih, sehat, peduli sesama, dan mencintai kelestarian lingkungan alam sekitar sekolah.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

