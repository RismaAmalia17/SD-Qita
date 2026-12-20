import { Router } from 'express';
import { verifyJwt } from '../middleware/authJwt.js';
import { laravelHandler } from '../services/laravelClient.js';

const router = Router();

// Seluruh endpoint Portal Siswa / Wali Murid wajib JWT dengan peran 'siswa' atau 'admin'
router.use(verifyJwt('siswa'));

router.get(
  '/profil/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/profil/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.put(
  '/profil/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/profil/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/ringkasan/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/ringkasan/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/tagihan/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/tagihan/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/laporan/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/laporan/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/transaksi/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/transaksi/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/tabungan/:nomorRegistrasi',
  laravelHandler((req) => `/siswa/tabungan/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);

router.post('/tabungan/topup-midtrans', laravelHandler('/siswa/tabungan/topup-midtrans'));
router.post('/tabungan/cek-status-topup', laravelHandler('/siswa/tabungan/cek-status-topup'));
router.post('/pembayaran/buat-transaksi', laravelHandler('/siswa/pembayaran/buat-transaksi'));
router.post('/pembayaran/cek-status', laravelHandler('/siswa/pembayaran/cek-status'));
router.post('/pembayaran/bayar-dengan-tabungan', laravelHandler('/siswa/pembayaran/bayar-dengan-tabungan'));
router.post('/pembayaran/simulasi-bayar', laravelHandler('/siswa/pembayaran/simulasi-bayar'));

export default router;
