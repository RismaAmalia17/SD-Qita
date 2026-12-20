import { env } from '../config/env.js';

/**
 * Bangun query string dari req.originalUrl agar parameter filter/pagination diteruskan utuh.
 */
function buildTargetUrl(targetPath, originalUrl) {
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  const qIndex = originalUrl.indexOf('?');
  const queryString = qIndex >= 0 ? originalUrl.slice(qIndex) : '';
  return `${env.laravelApiUrl}${cleanPath}${queryString}`;
}

/**
 * Teruskan request dari Express API Gateway ke layanan internal PHP/Laravel.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {string} targetPath - Path relatif di bawah /api pada Laravel (misal '/admin/siswa')
 * @param {{ binary?: boolean }} options
 */
export async function forwardToLaravel(req, res, targetPath, options = {}) {
  const url = buildTargetUrl(targetPath, req.originalUrl);
  const method = req.method.toUpperCase();

  const headers = {
    Accept: options.binary ? '*/*' : 'application/json',
    'X-Internal-Service-Key': env.internalServiceKey,
    'X-Forwarded-By': 'sd-qita-express-gateway',
  };

  if (req.headers.authorization) {
    headers.Authorization = req.headers.authorization;
  }
  if (req.headers['x-admin-role']) {
    headers['X-Admin-Role'] = req.headers['x-admin-role'];
  }

  const fetchOptions = {
    method,
    headers,
  };

  const hasBody = !['GET', 'HEAD'].includes(method);
  if (hasBody) {
    if (req.file || (Array.isArray(req.files) && req.files.length > 0)) {
      const formData = new FormData();

      if (req.body && typeof req.body === 'object') {
        Object.entries(req.body).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        });
      }

      if (req.file) {
        const blob = new Blob([req.file.buffer], {
          type: req.file.mimetype || 'application/octet-stream',
        });
        formData.append(req.file.fieldname || 'file', blob, req.file.originalname || 'upload.bin');
      } else if (Array.isArray(req.files)) {
        req.files.forEach((f) => {
          const blob = new Blob([f.buffer], {
            type: f.mimetype || 'application/octet-stream',
          });
          formData.append(f.fieldname || 'file', blob, f.originalname || 'upload.bin');
        });
      }

      fetchOptions.body = formData;
    } else if (req.is('multipart/form-data')) {
      const formData = new FormData();
      if (req.body && typeof req.body === 'object') {
        Object.entries(req.body).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        });
      }
      fetchOptions.body = formData;
    } else {
      headers['Content-Type'] = 'application/json';
      fetchOptions.body = typeof req.rawJsonBody === 'string' && req.rawJsonBody.length > 0
        ? req.rawJsonBody
        : JSON.stringify(req.body ?? {});
    }
  }

  let upstream;
  try {
    upstream = await fetch(url, fetchOptions);
  } catch (err) {
    const gatewayErr = new Error('Layanan internal PHP/Laravel sedang tidak tersedia.');
    gatewayErr.statusCode = 502;
    gatewayErr.detail = err.message;
    throw gatewayErr;
  }

  const contentType = (upstream.headers.get('content-type') || '').toLowerCase();

  if (options.binary || (!contentType.includes('application/json') && upstream.ok && method === 'GET')) {
    const arrayBuffer = await upstream.arrayBuffer();
    const contentDisposition = upstream.headers.get('content-disposition');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }
    if (contentDisposition) {
      res.setHeader('Content-Disposition', contentDisposition);
    }
    return res.status(upstream.status).send(Buffer.from(arrayBuffer));
  }

  const rawText = await upstream.text();
  let parsed;
  try {
    parsed = rawText ? JSON.parse(rawText) : {};
  } catch {
    parsed = {
      sukses: upstream.ok,
      pesan: upstream.ok ? 'Berhasil' : 'Respons dari layanan Laravel bukan format JSON yang valid.',
    };
  }

  // Normalisasi bentuk respons agar selalu konsisten mengandung boolean sukses pada error
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && !('sukses' in parsed)) {
    parsed = {
      sukses: upstream.ok,
      ...parsed,
    };
  }

  return res.status(upstream.status).json(parsed);
}

/**
 * Pembungkus async route Express agar galat diteruskan ke errorHandler terpusat.
 */
export function laravelHandler(buildPath, options = {}) {
  return async (req, res, next) => {
    try {
      const targetPath = typeof buildPath === 'function' ? buildPath(req) : buildPath;
      await forwardToLaravel(req, res, targetPath, options);
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Pemeriksaan konektivitas layanan internal Laravel untuk /api/health.
 */
export async function checkLaravelHealth() {
  const startedAt = Date.now();
  try {
    const res = await fetch(`${env.laravelApiUrl}/profil-sekolah`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
      headers: {
        Accept: 'application/json',
        'X-Internal-Service-Key': env.internalServiceKey,
        'X-Forwarded-By': 'sd-qita-express-gateway',
      },
    });
    return {
      status: res.ok ? 'connected' : 'degraded',
      httpStatus: res.status,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    return {
      status: 'disconnected',
      httpStatus: 0,
      latencyMs: Date.now() - startedAt,
      error: err.message,
    };
  }
}
