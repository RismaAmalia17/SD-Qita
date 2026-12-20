import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Middleware autentikasi dan otorisasi berbasis JWT (konsisten dengan Laravel JwtAuthMiddleware).
 * @param {'umum' | 'admin' | 'siswa'} requiredRole
 */
export function verifyJwt(requiredRole = 'umum') {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        sukses: false,
        pesan: 'Akses tidak sah. Token JWT tidak ditemukan.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        sukses: false,
        pesan: 'Akses tidak sah. Token JWT tidak ditemukan.',
      });
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({
        sukses: false,
        pesan: 'Token JWT tidak valid atau telah kedaluwarsa. Silakan login kembali.',
      });
    }

    const userRole = payload?.peran || '';

    if (requiredRole === 'admin' && userRole !== 'admin') {
      return res.status(403).json({
        sukses: false,
        pesan: 'Akses ditolak. Fitur ini hanya dapat diakses oleh Administrator.',
      });
    }

    if (requiredRole === 'siswa' && userRole !== 'siswa' && userRole !== 'admin') {
      return res.status(403).json({
        sukses: false,
        pesan: 'Akses ditolak. Fitur ini khusus untuk Siswa / Wali Murid.',
      });
    }

    req.user = payload;
    return next();
  };
}
