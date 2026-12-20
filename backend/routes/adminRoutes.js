import { Router } from 'express';
import multer from 'multer';
import { verifyJwt } from '../middleware/authJwt.js';
import { validateStatusPendaftaranInput } from '../middleware/validateRequest.js';
import { laravelHandler } from '../services/laravelClient.js';

const router = Router();
const uploadMemori = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // Maks 10 MB
});

// Seluruh endpoint Portal Admin wajib memiliki token JWT dengan peran 'admin'
router.use(verifyJwt('admin'));

// 1. Dashboard Utama
router.get('/statistik-dasbor', laravelHandler('/admin/statistik-dasbor'));

// 2. Pendaftaran Siswa Baru (PPDB)
router.get('/pendaftaran', laravelHandler('/admin/pendaftaran'));
router.post('/pendaftaran', laravelHandler('/admin/pendaftaran'));
router.get(
  '/pendaftaran/:id/dokumen/:jenis',
  laravelHandler((req) => `/admin/pendaftaran/${req.params.id}/dokumen/${encodeURIComponent(req.params.jenis)}`, {
    binary: true,
  })
);
router.put('/pendaftaran/:id', laravelHandler((req) => `/admin/pendaftaran/${req.params.id}`));
router.put(
  '/pendaftaran/:id/status',
  validateStatusPendaftaranInput,
  laravelHandler((req) => `/admin/pendaftaran/${req.params.id}/status`)
);
router.delete('/pendaftaran/:id', laravelHandler((req) => `/admin/pendaftaran/${req.params.id}`));

// 3. Wawancara & Observasi
router.get('/wawancara', laravelHandler('/admin/wawancara'));
router.post('/wawancara', laravelHandler('/admin/wawancara'));
router.put('/wawancara/:id', laravelHandler((req) => `/admin/wawancara/${req.params.id}`));
router.delete('/wawancara/:id', laravelHandler((req) => `/admin/wawancara/${req.params.id}`));

// 4. Data Siswa Aktif
router.get('/siswa', laravelHandler('/admin/siswa'));
router.post('/siswa', laravelHandler('/admin/siswa'));
router.put('/siswa/:id', laravelHandler((req) => `/admin/siswa/${req.params.id}`));
router.delete('/siswa/:id', laravelHandler((req) => `/admin/siswa/${req.params.id}`));

// 5. Manajemen Pengguna & Akun
router.get('/pengguna', laravelHandler('/admin/pengguna'));
router.post('/pengguna', laravelHandler('/admin/pengguna'));
router.put('/pengguna/:id/kata-sandi', laravelHandler((req) => `/admin/pengguna/${req.params.id}/kata-sandi`));
router.put('/pengguna/:id/status', laravelHandler((req) => `/admin/pengguna/${req.params.id}/status`));
router.delete('/pengguna/:id', laravelHandler((req) => `/admin/pengguna/${req.params.id}`));

// 6. Pengelolaan Tagihan
router.get('/tagihan', laravelHandler('/admin/tagihan'));
router.post('/tagihan', laravelHandler('/admin/tagihan'));
router.put('/tagihan/:id', laravelHandler((req) => `/admin/tagihan/${req.params.id}`));
router.delete('/tagihan/:id', laravelHandler((req) => `/admin/tagihan/${req.params.id}`));

// 7. Transaksi Pembayaran
router.get('/transaksi', laravelHandler('/admin/transaksi'));

// 8. Laporan Administrasi & Keuangan
router.get('/laporan', laravelHandler('/admin/laporan'));

// 9. Tabungan Siswa
router.get('/tabungan', laravelHandler('/admin/tabungan'));

// 10. Profil Sekolah
router.get('/profil-sekolah', laravelHandler('/admin/profil-sekolah'));
router.put('/profil-sekolah', laravelHandler('/admin/profil-sekolah'));

// 11-14. Master Tarif & Kategori Inklusi
router.get('/master-tarif', laravelHandler('/admin/master-tarif'));
router.post('/master-tarif', laravelHandler('/admin/master-tarif'));
router.get(
  '/tarif-siswa/:nomorRegistrasi',
  laravelHandler((req) => `/admin/tarif-siswa/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get('/siswa-inklusi', laravelHandler('/admin/siswa-inklusi'));
router.post('/kategori-inklusi', laravelHandler('/admin/kategori-inklusi'));

// 15. Notifikasi Admin Real-Time
router.get('/notifikasi', laravelHandler('/admin/notifikasi'));
router.post('/notifikasi/baca-semua', laravelHandler('/admin/notifikasi/baca-semua'));
router.post('/notifikasi/:id/baca', laravelHandler((req) => `/admin/notifikasi/${req.params.id}/baca`));

// 16. Pengelolaan Pengeluaran & Kategori Pengeluaran Sekolah
router.get('/pengeluaran/ringkasan', laravelHandler('/admin/pengeluaran/ringkasan'));
router.get('/pengeluaran', laravelHandler('/admin/pengeluaran'));
router.post(
  '/pengeluaran',
  uploadMemori.single('bukti_pengeluaran'),
  laravelHandler('/admin/pengeluaran')
);
router.get('/pengeluaran/:id', laravelHandler((req) => `/admin/pengeluaran/${req.params.id}`));
router.post(
  '/pengeluaran/:id',
  uploadMemori.single('bukti_pengeluaran'),
  laravelHandler((req) => `/admin/pengeluaran/${req.params.id}`)
);
router.put(
  '/pengeluaran/:id',
  uploadMemori.single('bukti_pengeluaran'),
  laravelHandler((req) => `/admin/pengeluaran/${req.params.id}`)
);
router.delete('/pengeluaran/:id', laravelHandler((req) => `/admin/pengeluaran/${req.params.id}`));
router.get(
  '/pengeluaran/:id/bukti',
  laravelHandler((req) => `/admin/pengeluaran/${req.params.id}/bukti`, { binary: true })
);

router.get('/pengeluaran-kategori', laravelHandler('/admin/pengeluaran-kategori'));
router.post('/pengeluaran-kategori', laravelHandler('/admin/pengeluaran-kategori'));
router.put('/pengeluaran-kategori/:id', laravelHandler((req) => `/admin/pengeluaran-kategori/${req.params.id}`));
router.get('/pengeluaran-laporan', laravelHandler('/admin/pengeluaran-laporan'));

export default router;
