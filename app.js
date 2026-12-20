import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import fs from 'fs';
import path from 'path';

import { env, rootDir } from './backend/config/env.js';
import { errorHandler, notFoundHandler } from './backend/middleware/errorHandler.js';
import { checkLaravelHealth } from './backend/services/laravelClient.js';
import authRoutes from './backend/routes/authRoutes.js';
import publicRoutes from './backend/routes/publicRoutes.js';
import adminRoutes from './backend/routes/adminRoutes.js';
import siswaRoutes from './backend/routes/siswaRoutes.js';

const app = express();
const distDir = path.join(rootDir, 'dist');
const distIndexHtml = path.join(distDir, 'index.html');
const publicDir = path.join(rootDir, 'public');

// Percayai reverse proxy HTTPS (Railway Edge Proxy)
app.set('trust proxy', 1);
// Nonaktifkan ETag agar endpoint REST API selalu mengembalikan JSON 200 segar (bukan 304 kosong)
app.set('etag', false);

app.use(
  helmet({
    // Nonaktifkan CSP ketat agar Google Fonts, Midtrans Snap Sandbox, peta Leaflet & blob receipt tetap berjalan
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    // Kirim Origin sebagai Referer agar tile server OpenStreetMap tidak memblokir (HTTP 403)
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (env.allowedOrigins.includes(origin) || /\.up\.railway\.app$/i.test(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(
  express.json({
    limit: '25mb',
    verify: (req, _res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith('/api/midtrans-webhook')) {
        req.rawJsonBody = buf.toString('utf8');
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

// Health check utama Express.js & konektivitas layanan internal Laravel/PHP
app.get('/api/health', async (_req, res) => {
  const laravel = await checkLaravelHealth();
  return res.status(200).json({
    sukses: true,
    pesan: 'Express.js API Gateway SD Qita berjalan normal.',
    environment: env.nodeEnv,
    arsitektur: {
      frontend: 'React 19 + Vite',
      gateway: 'Express.js (Node.js)',
      service_logika: 'Laravel 12 (PHP)',
      database: 'MySQL (sd_qita_db)',
    },
    laravel_internal: laravel,
    waktu: new Date().toISOString(),
  });
});

// Pastikan respons API tidak di-cache oleh browser agar polling & cek status selalu akurat
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Pemasangan seluruh router REST API modular
app.use('/api', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/siswa', siswaRoutes);

// Endpoint API yang tidak dikenal wajib mengembalikan JSON 404
app.use('/api', notFoundHandler);

// Penyajian hasil build produksi React.js (dist/) dan aset statis publik
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1d', index: false }));
}
if (fs.existsSync(path.join(publicDir, 'aset'))) {
  app.use('/aset', express.static(path.join(publicDir, 'aset'), { maxAge: '7d' }));
}
if (fs.existsSync(path.join(publicDir, 'uploads'))) {
  app.use('/uploads', express.static(path.join(publicDir, 'uploads'), { maxAge: '1d' }));
}

// Fallback SPA React Router agar halaman tidak 404 saat di-refresh langsung di browser
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api') && fs.existsSync(distIndexHtml)) {
    return res.sendFile(distIndexHtml);
  }
  return next();
});

// Penanganan 404 & error terpusat
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
