import { Router } from 'express';
import { verifyJwt } from '../middleware/authJwt.js';
import { validateLoginInput } from '../middleware/validateRequest.js';
import { laravelHandler } from '../services/laravelClient.js';

const router = Router();

// Autentikasi publik (satu pintu & alias kompatibilitas)
router.post('/login', validateLoginInput, laravelHandler('/login'));
router.post('/login-terpadu', validateLoginInput, laravelHandler('/login-terpadu'));
router.post('/login-admin', validateLoginInput, laravelHandler('/login-admin'));
router.post('/login-siswa', validateLoginInput, laravelHandler('/login-siswa'));

router.post('/auth/login', validateLoginInput, laravelHandler('/auth/login'));
router.post('/auth/login-terpadu', validateLoginInput, laravelHandler('/auth/login-terpadu'));
router.post('/auth/login-admin', validateLoginInput, laravelHandler('/auth/login-admin'));
router.post('/auth/login-siswa', validateLoginInput, laravelHandler('/auth/login-siswa'));

// Rute sesi terproteksi JWT (diteruskan ke Laravel setelah diverifikasi di Express)
router.get('/profil', verifyJwt('umum'), laravelHandler('/profil'));
router.post('/logout', verifyJwt('umum'), laravelHandler('/logout'));
router.get('/auth/profil', verifyJwt('umum'), laravelHandler('/auth/profil'));
router.post('/auth/logout', verifyJwt('umum'), laravelHandler('/auth/logout'));

export default router;
