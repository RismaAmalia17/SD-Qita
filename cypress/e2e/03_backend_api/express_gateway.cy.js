/**
 * PENGUJIAN ARSITEKTUR HYBRID EXPRESS.JS API GATEWAY -> LARAVEL/PHP
 * Memverifikasi bahwa seluruh permintaan API melewati Express.js (lokal :5000 atau URL Railway),
 * validasi input & otorisasi JWT berjalan di lapisan Express, dan layanan internal Laravel terlindungi.
 */

let EXPRESS_API = 'http://127.0.0.1:5000/api';
const LARAVEL_DIRECT_API = 'http://127.0.0.1:8000/api';

describe('Express.js API Gateway & Arsitektur Hybrid — SD Qita', () => {
  let adminToken = '';
  let siswaToken = '';

  before(() => {
    cy.env(['API_BASE', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SISWA_USERNAME', 'SISWA_PASSWORD']).then(
      ({ API_BASE, ADMIN_USERNAME, ADMIN_PASSWORD, SISWA_USERNAME, SISWA_PASSWORD }) => {
        if (API_BASE) {
          EXPRESS_API = String(API_BASE).replace(/\/+$/, '');
        }

        cy.request({
          method: 'POST',
          url: `${EXPRESS_API}/login`,
          log: false,
          body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        }).then((res) => {
          expect(res.status).to.eq(200);
          adminToken = res.body.token;
        });

        cy.request({
          method: 'POST',
          url: `${EXPRESS_API}/login-siswa`,
          log: false,
          body: { identitas: SISWA_USERNAME, kata_sandi: SISWA_PASSWORD },
        }).then((res) => {
          expect(res.status).to.eq(200);
          siswaToken = res.body.token;
        });
      }
    );
  });

  it('Positive: Health check Express.js langsung & via baseUrl /api/health melaporkan konektivitas Laravel + MySQL', () => {
    cy.request('GET', `${EXPRESS_API}/health`).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.sukses).to.eq(true);
      expect(res.body.arsitektur.gateway).to.include('Express.js');
      expect(res.body.arsitektur.service_logika).to.include('Laravel');
      expect(res.body.laravel_internal.status).to.eq('connected');
      expect(res.body.laravel_internal.httpStatus).to.eq(200);
    });

    cy.request('GET', '/api/health').then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.sukses).to.eq(true);
      expect(res.body.laravel_internal.status).to.eq('connected');
    });
  });

  it('Negative: Akses langsung ke Laravel tanpa kunci internal ditolak (HTTP 403), sedangkan via Express berhasil (HTTP 200)', () => {
    if (EXPRESS_API.includes('127.0.0.1:5000') || EXPRESS_API.includes('localhost:5000')) {
      cy.request({
        method: 'GET',
        url: `${LARAVEL_DIRECT_API}/profil-sekolah`,
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(403);
        expect(res.body.sukses).to.eq(false);
      });
    }

    cy.request({
      method: 'GET',
      url: `${EXPRESS_API}/profil-sekolah`,
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.sukses).to.eq(true);
      expect(res.body.data).to.have.property('nama_sekolah');
    });
  });

  it('Negative & RBAC: Validasi input, JWT middleware Express, serta endpoint 404 JSON', () => {
    cy.request({
      method: 'POST',
      url: `${EXPRESS_API}/login`,
      failOnStatusCode: false,
      body: { identitas: '', kata_sandi: '' },
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.sukses).to.eq(false);
    });

    cy.request({
      method: 'POST',
      url: `${EXPRESS_API}/umum/pesan-kontak`,
      failOnStatusCode: false,
      body: {
        nama_pengirim: 'Wali Uji',
        email: 'email-tidak-valid',
        isi_pesan: 'Mohon informasi PPDB.',
      },
    }).then((res) => {
      expect(res.status).to.eq(422);
      expect(res.body.sukses).to.eq(false);
    });

    cy.request({
      method: 'GET',
      url: `${EXPRESS_API}/admin/statistik-dasbor`,
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.sukses).to.eq(false);
    });

    cy.request({
      method: 'GET',
      url: `${EXPRESS_API}/admin/statistik-dasbor`,
      failOnStatusCode: false,
      headers: { Authorization: `Bearer ${siswaToken}` },
    }).then((res) => {
      expect(res.status).to.eq(403);
      expect(res.body.sukses).to.eq(false);
    });

    cy.request({
      method: 'GET',
      url: `${EXPRESS_API}/admin/statistik-dasbor`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.sukses).to.eq(true);
    });

    cy.request({
      method: 'GET',
      url: `${EXPRESS_API}/endpoint-tidak-ditemukan`,
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(404);
      expect(res.body.sukses).to.eq(false);
    });

    cy.screenshot('express-gateway-arsitektur', { capture: 'runner' });
  });
});
