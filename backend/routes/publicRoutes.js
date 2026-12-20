import { Router } from 'express';
import {
  validatePendaftaranInput,
  validatePesanKontakInput,
  validateTestimoniInput,
} from '../middleware/validateRequest.js';
import { laravelHandler } from '../services/laravelClient.js';

const router = Router();

// Rute publik utama (/api/...)
router.get('/profil-sekolah', laravelHandler('/profil-sekolah'));
router.get('/program-unggulan', laravelHandler('/program-unggulan'));
router.get('/persyaratan-pendaftaran', laravelHandler('/persyaratan-pendaftaran'));
router.get('/informasi-wawancara', laravelHandler('/informasi-wawancara'));
router.post('/pendaftaran-siswa-baru', validatePendaftaranInput, laravelHandler('/pendaftaran-siswa-baru'));
router.get(
  '/cek-status-pendaftaran/:nomorRegistrasi',
  laravelHandler((req) => `/cek-status-pendaftaran/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.post('/pesan-kontak', validatePesanKontakInput, laravelHandler('/pesan-kontak'));
router.get('/testimoni', laravelHandler('/testimoni'));
router.post('/testimoni', validateTestimoniInput, laravelHandler('/testimoni'));

// Rute alias publik (/api/umum/...)
router.get('/umum/profil-sekolah', laravelHandler('/umum/profil-sekolah'));
router.get('/umum/program-unggulan', laravelHandler('/umum/program-unggulan'));
router.get('/umum/persyaratan-pendaftaran', laravelHandler('/umum/persyaratan-pendaftaran'));
router.get('/umum/informasi-wawancara', laravelHandler('/umum/informasi-wawancara'));
router.post('/umum/pendaftaran-siswa-baru', validatePendaftaranInput, laravelHandler('/umum/pendaftaran-siswa-baru'));
router.get(
  '/umum/cek-status-pendaftaran/:nomorRegistrasi',
  laravelHandler((req) => `/umum/cek-status-pendaftaran/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/umum/tagihan-pembayaran/:nomorRegistrasi',
  laravelHandler((req) => `/umum/tagihan-pembayaran/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.get(
  '/umum/bukti-pembayaran/:nomorRegistrasi',
  laravelHandler((req) => `/umum/bukti-pembayaran/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.post(
  '/umum/bayar-charge/:nomorRegistrasi',
  laravelHandler((req) => `/umum/bayar-charge/${encodeURIComponent(req.params.nomorRegistrasi)}`)
);
router.post('/umum/pesan-kontak', validatePesanKontakInput, laravelHandler('/umum/pesan-kontak'));
router.get('/umum/testimoni', laravelHandler('/umum/testimoni'));
router.post('/umum/testimoni', validateTestimoniInput, laravelHandler('/umum/testimoni'));

// Webhook Midtrans (diteruskan ke logika PHP Laravel)
router.post('/midtrans-webhook', laravelHandler('/midtrans-webhook'));

export default router;
