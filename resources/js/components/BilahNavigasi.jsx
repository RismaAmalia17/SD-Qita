import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  LogIn,
  School,
  Compass,
  History,
  Users,
  Sparkles,
  BookOpen,
  Calendar,
  Building2,
  FileEdit,
  Search,
  PhoneCall,
  UserCheck,
  Trophy,
  Camera,
} from 'lucide-react';

// Komponen Bilah Navigasi Multi-Page SD Qita — Modern Premium Education Clean Design
export default function BilahNavigasi({ penggunaAktif }) {
  const [dropdownAktif, setDropdownAktif] = useState(null); // 'profil' | 'pendidikan' | 'galeri' | 'ppdb' | null
  const [menuMobileTerbuka, setMenuMobileTerbuka] = useState(false);
  const [accordionMobile, setAccordionMobile] = useState({
    profil: false,
    pendidikan: false,
    galeri: false,
    ppdb: false,
  });

  const lokasi = useLocation();
  const batasWaktuRef = useRef(null);
  const refNavigasi = useRef(null);

  // Tutup dropdown saat rute berpindah
  useEffect(() => {
    setDropdownAktif(null);
    setMenuMobileTerbuka(false);
  }, [lokasi.pathname]);

  // Penanganan hover desktop dengan jeda halus
  const tanganiKursorMasuk = (menu) => {
    if (window.innerWidth > 992) {
      if (batasWaktuRef.current) clearTimeout(batasWaktuRef.current);
      setDropdownAktif(menu);
    }
  };

  const tanganiKursorKeluar = () => {
    if (window.innerWidth > 992) {
      batasWaktuRef.current = setTimeout(() => {
        setDropdownAktif(null);
      }, 160);
    }
  };

  const tanganiKlikMenu = (menu) => {
    if (window.innerWidth > 992) {
      if (batasWaktuRef.current) clearTimeout(batasWaktuRef.current);
      setDropdownAktif(menu);
    } else {
      setDropdownAktif((prev) => (prev === menu ? null : menu));
    }
  };

  const toggleAccordionMobile = (menu) => {
    setAccordionMobile((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  // Menutup dropdown saat klik di luar area navbar
  useEffect(() => {
    const tanganiKlikLuar = (e) => {
      if (refNavigasi.current && !refNavigasi.current.contains(e.target)) {
        setDropdownAktif(null);
      }
    };
    document.addEventListener('click', tanganiKlikLuar);
    return () => {
      document.removeEventListener('click', tanganiKlikLuar);
      if (batasWaktuRef.current) clearTimeout(batasWaktuRef.current);
    };
  }, []);

  const cekAktifDropdown = (prefix) => {
    return lokasi.pathname.startsWith(prefix);
  };

  return (
    <>
      <header className="bilah-navigasi" ref={refNavigasi}>
        <div className="wadah-halaman">
          <div className="konten-navigasi">
            {/* BAGIAN KIRI: Logo Resmi + Nama Sekolah + Tagline */}
            <Link to="/" className="logo-sekolah" id="tautan-logo-sekolah">
              <img
                src="/aset/logo_sd_qita.png"
                alt="Logo Resmi SD Qita"
                className="gambar-logo-asli"
              />
              <div className="identitas-teks-sekolah">
                <div className="teks-logo-judul">
                  SD Qita
                </div>
                <div className="teks-logo-sub">Sekolah Ramah Anak &amp; Berprestasi</div>
              </div>
            </Link>

            {/* BAGIAN TENGAH: Menu Navigasi Desktop Satu Baris */}
            <nav className="navigasi-desktop">
              <ul className="menu-navigasi">
                {/* 1. Beranda */}
                <li className="butir-menu-induk">
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                      `tautan-menu ${isActive ? 'aktif' : ''}`
                    }
                  >
                    Beranda
                  </NavLink>
                </li>

                {/* 2. Profil (Dropdown) */}
                <li
                  className={`butir-menu-induk memiliki-dropdown ${
                    dropdownAktif === 'profil' ? 'terbuka' : ''
                  } ${cekAktifDropdown('/profil') ? 'aktif-induk' : ''}`}
                  onMouseEnter={() => tanganiKursorMasuk('profil')}
                  onMouseLeave={tanganiKursorKeluar}
                >
                  <button
                    type="button"
                    className="tombol-menu-dropdown"
                    onClick={() => tanganiKlikMenu('profil')}
                    aria-expanded={dropdownAktif === 'profil'}
                    aria-haspopup="true"
                  >
                    <span>Profil</span>
                    <ChevronDown size={14} className="panah-chevron" />
                  </button>

                  <div className="wadah-dropdown-menu">
                    <ul className="daftar-submenu">
                      <li>
                        <Link to="/profil" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <School size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Profil Sekolah</div>
                            <div className="keterangan-submenu">Sambutan &amp; komitmen mutu lembaga</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/profil/visi-misi" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Compass size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Visi &amp; Misi</div>
                            <div className="keterangan-submenu">Landasan tujuan &amp; pilar karakter</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/profil/sejarah" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <History size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Sejarah Sekolah</div>
                            <div className="keterangan-submenu">Tonggak pendirian &amp; rekam jejak</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/profil/guru" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Users size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Daftar Guru</div>
                            <div className="keterangan-submenu">Pendidik tersertifikasi berdedikasi</div>
                          </div>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>

                {/* 3. Pendidikan (Dropdown) */}
                <li
                  className={`butir-menu-induk memiliki-dropdown ${
                    dropdownAktif === 'pendidikan' ? 'terbuka' : ''
                  } ${cekAktifDropdown('/pendidikan') ? 'aktif-induk' : ''}`}
                  onMouseEnter={() => tanganiKursorMasuk('pendidikan')}
                  onMouseLeave={tanganiKursorKeluar}
                >
                  <button
                    type="button"
                    className="tombol-menu-dropdown"
                    onClick={() => tanganiKlikMenu('pendidikan')}
                    aria-expanded={dropdownAktif === 'pendidikan'}
                    aria-haspopup="true"
                  >
                    <span>Pendidikan</span>
                    <ChevronDown size={14} className="panah-chevron" />
                  </button>

                  <div className="wadah-dropdown-menu">
                    <ul className="daftar-submenu">
                      <li>
                        <Link to="/pendidikan/program-unggulan" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Sparkles size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Program Unggulan</div>
                            <div className="keterangan-submenu">Tahfidz, bilingual &amp; robotika anak</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/pendidikan/kurikulum" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <BookOpen size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Kurikulum</div>
                            <div className="keterangan-submenu">Kurikulum Merdeka &amp; penguatan adab</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/pendidikan/kegiatan" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Calendar size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Kegiatan Sekolah</div>
                            <div className="keterangan-submenu">Ekstrakurikuler &amp; pembiasaan harian</div>
                          </div>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>

                {/* 4. Fasilitas */}
                <li className="butir-menu-induk">
                  <NavLink
                    to="/fasilitas"
                    className={({ isActive }) =>
                      `tautan-menu ${isActive ? 'aktif' : ''}`
                    }
                  >
                    Fasilitas
                  </NavLink>
                </li>

                {/* 5. Galeri (Dropdown: Prestasi & Kegiatan) */}
                <li
                  className={`butir-menu-induk memiliki-dropdown ${
                    dropdownAktif === 'galeri' ? 'terbuka' : ''
                  } ${cekAktifDropdown('/galeri') ? 'aktif-induk' : ''}`}
                  onMouseEnter={() => tanganiKursorMasuk('galeri')}
                  onMouseLeave={tanganiKursorKeluar}
                >
                  <button
                    type="button"
                    className="tombol-menu-dropdown"
                    onClick={() => tanganiKlikMenu('galeri')}
                    aria-expanded={dropdownAktif === 'galeri'}
                    aria-haspopup="true"
                  >
                    <span>Galeri</span>
                    <ChevronDown size={14} className="panah-chevron" />
                  </button>

                  <div className="wadah-dropdown-menu">
                    <ul className="daftar-submenu">
                      <li>
                        <Link to="/galeri/prestasi" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Trophy size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Prestasi</div>
                            <div className="keterangan-submenu">Rekam jejak kejuaraan &amp; prestasi siswa</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/galeri/kegiatan" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Camera size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Kegiatan</div>
                            <div className="keterangan-submenu">Dokumentasi momen &amp; kegiatan sekolah</div>
                          </div>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>

                {/* 6. PPDB (Dropdown: Tepat 2 Menu) */}
                <li
                  className={`butir-menu-induk memiliki-dropdown ${
                    dropdownAktif === 'ppdb' ? 'terbuka' : ''
                  } ${cekAktifDropdown('/ppdb') ? 'aktif-induk' : ''}`}
                  onMouseEnter={() => tanganiKursorMasuk('ppdb')}
                  onMouseLeave={tanganiKursorKeluar}
                >
                  <button
                    type="button"
                    className="tombol-menu-dropdown"
                    onClick={() => tanganiKlikMenu('ppdb')}
                    aria-expanded={dropdownAktif === 'ppdb'}
                    aria-haspopup="true"
                  >
                    <span>PPDB</span>
                    <ChevronDown size={14} className="panah-chevron" />
                  </button>

                  <div className="wadah-dropdown-menu">
                    <ul className="daftar-submenu">
                      <li>
                        <Link to="/ppdb/pendaftaran" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <FileEdit size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Pendaftaran Siswa Baru</div>
                            <div className="keterangan-submenu">Formulir pendaftaran daring resmi</div>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link to="/ppdb/cek-status" className="tautan-submenu">
                          <span className="ikon-submenu-monokrom">
                            <Search size={17} strokeWidth={2} />
                          </span>
                          <div>
                            <div className="judul-submenu">Cek Status Pendaftaran</div>
                            <div className="keterangan-submenu">Pengecekan nomor registrasi mandiri</div>
                          </div>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>

                {/* 7. Kontak (Terhubung ke WhatsApp Resmi 087711555501) */}
                <li className="butir-menu-induk">
                  <a
                    href="https://wa.me/6287711555501"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tautan-menu"
                  >
                    Kontak
                  </a>
                </li>
              </ul>
            </nav>

            {/* BAGIAN KANAN: SATU Tombol Login (Hijau Tua) selalu mengarah ke Halaman Login 2 Hak Akses */}
            <div className="aksi-navigasi">
              <Link
                to="/login"
                className="tombol-login-utama"
                id="tombol-navbar-login"
              >
                <LogIn size={16} strokeWidth={2.2} />
                <span>Login</span>
              </Link>

              {/* Tombol Hamburger Mobile */}
              <button
                type="button"
                className="tombol-hamburger"
                onClick={() => setMenuMobileTerbuka(!menuMobileTerbuka)}
                aria-label="Buka menu navigasi"
                id="tombol-hamburger-mobile"
              >
                {menuMobileTerbuka ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Menu Drawer Mobile dengan Accordion */}
      <div className={`menu-mobile-drawer ${menuMobileTerbuka ? 'terbuka' : ''}`}>
        <div className="baris-login-mobile">
          <Link
            to="/login"
            className="tombol-login-utama tombol-login-mobile-lebar"
          >
            <LogIn size={18} strokeWidth={2.2} />
            <span>Masuk ke Portal Login</span>
          </Link>
        </div>

        {/* 1. Beranda */}
        <Link to="/" className="item-drawer-tunggal">
          Beranda
        </Link>

        {/* 2. Profil Accordion */}
        <div className="accordion-mobile-item">
          <button
            type="button"
            className="kepala-accordion-mobile"
            onClick={() => toggleAccordionMobile('profil')}
          >
            <span>Profil Sekolah</span>
            <ChevronDown
              size={18}
              className={`panah-accordion ${accordionMobile.profil ? 'buka' : ''}`}
            />
          </button>
          {accordionMobile.profil && (
            <div className="isi-accordion-mobile">
              <Link to="/profil">• Profil Sekolah</Link>
              <Link to="/profil/visi-misi">• Visi &amp; Misi</Link>
              <Link to="/profil/sejarah">• Sejarah Sekolah</Link>
              <Link to="/profil/guru">• Daftar Guru</Link>
            </div>
          )}
        </div>

        {/* 3. Pendidikan Accordion */}
        <div className="accordion-mobile-item">
          <button
            type="button"
            className="kepala-accordion-mobile"
            onClick={() => toggleAccordionMobile('pendidikan')}
          >
            <span>Pendidikan</span>
            <ChevronDown
              size={18}
              className={`panah-accordion ${accordionMobile.pendidikan ? 'buka' : ''}`}
            />
          </button>
          {accordionMobile.pendidikan && (
            <div className="isi-accordion-mobile">
              <Link to="/pendidikan/program-unggulan">• Program Unggulan</Link>
              <Link to="/pendidikan/kurikulum">• Kurikulum</Link>
              <Link to="/pendidikan/kegiatan">• Kegiatan Sekolah</Link>
            </div>
          )}
        </div>

        {/* 4. Fasilitas */}
        <Link to="/fasilitas" className="item-drawer-tunggal">
          Fasilitas
        </Link>

        {/* 5. Galeri Accordion (Prestasi & Kegiatan) */}
        <div className="accordion-mobile-item">
          <button
            type="button"
            className="kepala-accordion-mobile"
            onClick={() => toggleAccordionMobile('galeri')}
          >
            <span>Galeri</span>
            <ChevronDown
              size={18}
              className={`panah-accordion ${accordionMobile.galeri ? 'buka' : ''}`}
            />
          </button>
          {accordionMobile.galeri && (
            <div className="isi-accordion-mobile">
              <Link to="/galeri/prestasi">• Prestasi</Link>
              <Link to="/galeri/kegiatan">• Kegiatan</Link>
            </div>
          )}
        </div>

        {/* 6. PPDB Accordion (Tepat 2 Menu) */}
        <div className="accordion-mobile-item">
          <button
            type="button"
            className="kepala-accordion-mobile"
            onClick={() => toggleAccordionMobile('ppdb')}
          >
            <span>PPDB Online</span>
            <ChevronDown
              size={18}
              className={`panah-accordion ${accordionMobile.ppdb ? 'buka' : ''}`}
            />
          </button>
          {accordionMobile.ppdb && (
            <div className="isi-accordion-mobile">
              <Link to="/ppdb/pendaftaran">• Pendaftaran Siswa Baru</Link>
              <Link to="/ppdb/cek-status">• Cek Status Pendaftaran</Link>
            </div>
          )}
        </div>

        {/* 7. Kontak WhatsApp */}
        <a
          href="https://wa.me/6287711555501"
          target="_blank"
          rel="noopener noreferrer"
          className="item-drawer-tunggal"
        >
          Kontak (WhatsApp)
        </a>
      </div>
    </>
  );
}
