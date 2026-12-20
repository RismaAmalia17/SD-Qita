import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  return res.status(404).json({
    sukses: false,
    pesan: `Endpoint API ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Format JSON pada body request tidak valid.',
    });
  }

  if (err?.type === 'entity.too.large' || err?.status === 413 || err?.statusCode === 413) {
    return res.status(413).json({
      sukses: false,
      pesan: 'Total ukuran berkas yang dikirim melebihi batas maksimal server. Pastikan setiap dokumen maksimal 3 MB.',
    });
  }

  if (err instanceof multer.MulterError) {
    return res.status(422).json({
      sukses: false,
      pesan: `Kesalahan unggah berkas: ${err.message}`,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const response = {
    sukses: false,
    pesan: err.publicMessage || err.message || 'Terjadi kesalahan internal pada server Express API.',
  };

  if (env.nodeEnv !== 'production' && err.detail) {
    response.detail = err.detail;
  }

  return res.status(statusCode).json(response);
}
