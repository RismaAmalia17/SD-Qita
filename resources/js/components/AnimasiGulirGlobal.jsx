import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Komponen Universal: Mengaktifkan Scroll-Reveal Animation untuk SEMUA konten di SD Qita.
 * Setiap bagian (judul seksi, kartu, gambar, kisi/grid, formulir, tabel, timeline, dll)
 * akan otomatis muncul dengan efek transisi halus (fade-in, slide-up, stagger)
 * begitu digulir (scroll) masuk ke layar pandangan pengguna.
 */
export default function AnimasiGulirGlobal() {
  const { pathname } = useLocation();

  useEffect(() => {
    let pengamat = null;

    // Fungsi untuk mengumpulkan semua elemen konten yang harus dianimasikan
    const ambilSemuaElemenTarget = () => {
      const kumpulan = new Set();

      // 1. Banner Sub-Halaman & Hero Section
      document
        .querySelectorAll(
          '.banner-halaman-sub, .seksi-hero-beranda, .kolom-teks-hero, .kolom-visual-hero, .bingkai-foto-hero'
        )
        .forEach((el) => kumpulan.add(el));

      // 2. Seluruh Kepala Seksi & Judul (Header + Keterangan)
      document
        .querySelectorAll(
          '.kepala-seksi-tengah, .kepala-seksi, .judul-dokumen-bukti, .baris-stempel-lunas, .kepala-kartu-tagihan'
        )
        .forEach((el) => kumpulan.add(el));

      // 3. Seluruh Kartu & Kotak Konten Mandiri di Semua Halaman
      document
        .querySelectorAll(
          [
            '[class*="kartu-"]',
            '[class*="kotak-"]',
            '[class*="bingkai-"]',
            '.lembar-kertas-bukti-resmi',
            '.bagian-tabel-bukti',
            '.bagian-pengesahan-cetak',
            '.wadah-formulir-ppdb',
            '.alur-tahapan-ppdb',
            '.alur-linimasa-vertikal',
            '.ringkasan-keunggulan-hero',
            '.baris-tombol-aksi-hero',
            '.tautan-aksi-tengah',
            '.baris-formulir-cari-status',
            '.kotak-pencarian-status-premium',
            '.kartu-rincian-tagihan-premium',
            '.kotak-nominal-pembayaran',
            '.wadah-tombol-aksi-bayar',
            '.bagian-nilai-inti-sekolah',
            '.tabel-rincian-bukti',
            '.tabel-data-responsive',
            '.blok-konten-sejarah',
            '.pilar-fasilitas-item',
            '.baris-faq-item',
            '.item-faq',
            '.item-keunggulan-mini',
            '.kolom-foto-kepala',
            '.kolom-teks-sambutan',
          ].join(', ')
        )
        .forEach((el) => {
          // Jangan masukkan navbar, menu dropdown, footer kaki halaman, atau tombol kecil
          if (
            !el.closest('header.bilah-navigasi') &&
            !el.closest('footer.kaki-halaman') &&
            !el.classList.contains('wadah-halaman') &&
            !el.classList.contains('butir-menu-induk')
          ) {
            kumpulan.add(el);
          }
        });

      // 4. Seluruh Anak dari Grid, Kisi, dan Susunan Kolom
      document
        .querySelectorAll(
          [
            '[class*="grid-"] > *',
            '[class*="kisi-"] > *',
            '[class*="susunan-"] > *',
            '.daftar-kartu-misi-vertikal > *',
            '.daftar-kartu-testimoni > *',
            '.alur-linimasa-vertikal > *',
            '.daftar-syarat-ringkas-ul > li',
          ].join(', ')
        )
        .forEach((el) => {
          if (
            !el.closest('header.bilah-navigasi') &&
            !el.closest('footer.kaki-halaman')
          ) {
            kumpulan.add(el);
          }
        });

      // 5. Seluruh Elemen yang diberi kelas penanda eksplisit
      document
        .querySelectorAll(
          '.gulir-muncul, .gulir-kiri, .gulir-kanan, .gulir-skala, [data-gulir]'
        )
        .forEach((el) => kumpulan.add(el));

      return Array.from(kumpulan);
    };

    const inisialisasi = () => {
      // Cek dukungan IntersectionObserver
      if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.efek-gulir').forEach((el) => {
          el.classList.add('muncul-aktif');
        });
        return;
      }

      if (pengamat) {
        pengamat.disconnect();
      }

      pengamat = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('muncul-aktif');
              pengamat.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.05, // Mulai animasi begitu 5% elemen terlihat di viewport
          rootMargin: '0px 0px -25px 0px', // Picu sedikit sebelum garis dasar layar
        }
      );

      const semuaElemen = ambilSemuaElemenTarget();
      const wadahGrup = new Map();

      semuaElemen.forEach((el) => {
        // Jangan timpa jika sudah aktif
        if (el.classList.contains('muncul-aktif')) return;

        // Tambahkan kelas efek gulir jika belum memiliki penanda animasi spesifik
        if (
          !el.classList.contains('efek-gulir') &&
          !el.classList.contains('gulir-muncul') &&
          !el.classList.contains('gulir-kiri') &&
          !el.classList.contains('gulir-kanan') &&
          !el.classList.contains('gulir-skala')
        ) {
          el.classList.add('efek-gulir');
        }

        // Cek apakah elemen sudah langsung berada di layar saat halaman dimuat
        const batas = el.getBoundingClientRect();
        if (batas.top < window.innerHeight && batas.bottom > 0) {
          // Berada di layar atas langsung: animasikan dengan jeda mikro agar terlihat mengalir
          setTimeout(() => {
            el.classList.add('muncul-aktif');
          }, 40);
        } else {
          // Berada di bawah: amati saat scroll
          pengamat.observe(el);
        }

        // Kelompokkan elemen berurutan (grid/kisi) untuk efek gelombang stagger
        const induk = el.parentElement;
        if (induk) {
          if (!wadahGrup.has(induk)) {
            wadahGrup.set(induk, []);
          }
          wadahGrup.get(induk).push(el);
        }
      });

      // Terapkan jeda waktu bertahap (stagger delay) untuk kartu-kartu dalam baris yang sama
      wadahGrup.forEach((anakList) => {
        if (anakList.length > 1) {
          anakList.forEach((elAnak, idx) => {
            const jeda = Math.min(idx * 0.1, 0.45);
            elAnak.style.transitionDelay = `${jeda}s`;
          });
        }
      });
    };

    // Jalankan bertahap untuk memastikan DOM React selesai dipasang (render cycle)
    const t1 = setTimeout(inisialisasi, 50);
    const t2 = setTimeout(inisialisasi, 250);
    const t3 = setTimeout(inisialisasi, 600);

    // Pantau jika ada konten async (misal: data API sekolah/testimoni/jadwal yang baru masuk)
    const mutasi = new MutationObserver(() => {
      inisialisasi();
    });

    mutasi.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      mutasi.disconnect();
      if (pengamat) pengamat.disconnect();
    };
  }, [pathname]);

  return null;
}
