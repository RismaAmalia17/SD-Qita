import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const rootDir = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(rootDir, '.env') });

function ensureHttpScheme(url, fallback) {
  const raw = String(url || fallback || '').trim().replace(/\/+$/, '');
  if (!raw) return '';
  return /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
}

const laravelInternalUrl = ensureHttpScheme(process.env.LARAVEL_INTERNAL_URL, 'http://127.0.0.1:8000');
const railwayDomainUrl = process.env.RAILWAY_PUBLIC_DOMAIN
  ? `https://${String(process.env.RAILWAY_PUBLIC_DOMAIN).trim()}`
  : '';
const frontendUrl = (process.env.FRONTEND_URL || railwayDomainUrl || 'http://localhost:5173').replace(/\/+$/, '');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  expressPort: Number(process.env.PORT || process.env.EXPRESS_PORT || 5000),
  frontendUrl,
  allowedOrigins: [
    frontendUrl,
    railwayDomainUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean),
  laravelInternalUrl,
  laravelApiUrl: ensureHttpScheme(process.env.LARAVEL_API_URL, `${laravelInternalUrl}/api`),
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || 'sd_qita_internal_gateway_2026',
  jwtSecret: process.env.JWT_SECRET || 'kunci_rahasia_sd_qita_super_aman_2026',
};
