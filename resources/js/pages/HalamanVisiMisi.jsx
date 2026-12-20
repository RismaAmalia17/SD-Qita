import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

// Halaman Khusus: Visi & Misi SD Qita
export default function HalamanVisiMisi({ profilSekolah }) {
  const visi =
    profilSekolah?.visi ||
    'Tumbuhnya Generasi yang Berkarakter Islami, Berjiwa Mandiri, dan Berwawasan Lingkungan';

  const daftarMisiDefault = [
    'Menanamkan nilai-nilai serta kompetensi dasar keimanan dan ketakwaan.',
    'Mewujudkan lingkungan serta suasana belajar yang aman, nyaman, dan menyenangkan sehingga murid menjadi senang belajar dan berkarya.',
    'Meningkatkan minat dan potensi melalui program akademik dan non akademik yang berorientasi pada murid untuk menumbuhkan kemandirian.',
    'Menyelenggarakan pendidikan inklusi sebagi upaya untuk menumbuhkan karakter unggul kepemimpinan dan meningkatkan rasa kepedulian terhadap sesama.',
    'Meningkatkan budaya hidup sehat dan berwawasan lingkungan dalam kehidupan sehari-hari.',
  ];

  // Ekstrak butir misi dari data profil sekolah atau gunakan daftar resmi
  const daftarMisi = profilSekolah?.misi
    ? profilSekolah.misi
        .split('\n')
        .map((baris) => baris.replace(/^\d+[\.\)]\s*/, '').trim())
        .filter(Boolean)
    : daftarMisiDefault;

  return (
    <div className="halaman-konten-tunggal">
      {/* Banner Kepala Halaman */}
      <section className="banner-halaman-sub">
        <div className="wadah-halaman">
          <div className="jalur-navigasi-remah">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <Link to="/profil">Profil</Link>
            <span>/</span>
            <span className="aktif">Visi &amp; Misi</span>
          </div>
          <h1 className="judul-halaman-sub">Visi &amp; Misi SD Qita</h1>
          <p className="subjudul-halaman-sub">
            Komitmen arah pendidikan dasar dalam menumbuhkan generasi berkarakter islami, berjiwa mandiri, dan berwawasan lingkungan.
          </p>
        </div>
      </section>

      {/* Konten Utama Visi & Misi */}
      <section className="bagian-seksi latar-putih">
        <div className="wadah-halaman">
          {/* Kotak Visi Utama */}
          <div className="kotak-visi-besar-premium">
            <div className="lencana-visi-label">
              <Compass size={16} strokeWidth={2.2} />
              <span>Visi Utama Sekolah</span>
            </div>
            <h2 className="teks-visi-fokus">
              "{visi}"
            </h2>
            <div className="garis-pembatas-visi"></div>
            <p className="keterangan-visi-uraian">
              Visi ini menjadi landasan setiap keputusan kurikulum, interaksi pendidik dan murid, serta rancangan kegiatan pembiasaan harian di SD Qaryah Thayyibah Purwokerto.
            </p>
          </div>

          {/* Uraian Lima Misi Strategis */}
          <div className="seksi-misi-berurutan">
            <div className="kepala-seksi-tengah">
              <div className="subjudul-seksi-kecil">Langkah Strategis</div>
              <h2 className="judul-seksi-besar">Misi SD Qita</h2>
              <p className="keterangan-seksi-tengah">
                Lima butir komitmen nyata yang diwujudkan dalam operasional pendidikan dan pembiasaan siswa sehari-hari:
              </p>
            </div>

            <div className="daftar-kartu-misi-vertikal">
              {daftarMisi.map((misiTeks, idx) => (
                <div key={idx} className="kartu-misi-vertikal-item">
                  <div className="wadah-nomor-misi">0{idx + 1}</div>
                  <div className="konten-teks-misi">
                    <p className="teks-isi-misi">{misiTeks}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

