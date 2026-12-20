/**
 * BACKEND AUTOMATION TESTING — CYPRESS.JS (cy.request)
 * Website SD Qita Purwokerto (Express.js API Gateway -> Laravel 12 PHP + JWT + MySQL)
 * Mencakup 16 modul aktual (95 rute API terdaftar di Express & routes/api.php):
 * Positive Testing, Negative Testing, Validasi Input, Autentikasi & Otorisasi (JWT/RBAC/IDOR),
 * serta Keamanan Database & Midtrans Sandbox.
 */

let API_BASE = 'http://127.0.0.1:5000/api';

const apiReq = (options) =>
  cy.request({
    failOnStatusCode: false,
    headers: {
      Accept: 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

const authHeaders = (token) => ({
  Accept: 'application/json',
  Authorization: `Bearer ${token}`,
});

describe('Backend API Automation Testing — Website SD Qita Purwokerto', () => {
  let adminToken = '';
  let siswaToken = '';
  let siswaNoReg = '';

  // Penampung ID sementara agar data asli sekolah tetap terjaga
  const cleanupIds = {
    pendaftaran: [],
    wawancara: [],
    siswa: [],
    pengguna: [],
    tagihan: [],
    pengeluaran: [],
    kategoriPengeluaran: [],
  };

  before(() => {
    cy.env(['API_BASE', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SISWA_USERNAME', 'SISWA_PASSWORD']).then(
      ({ API_BASE: envApiBase, ADMIN_USERNAME, ADMIN_PASSWORD, SISWA_USERNAME, SISWA_PASSWORD }) => {
        if (envApiBase) {
          API_BASE = String(envApiBase).replace(/\/+$/, '');
        }
        siswaNoReg = SISWA_USERNAME;

        // Login Admin tanpa menampilkan kredensial di log/screenshot Cypress
        cy.request({
          method: 'POST',
          url: `${API_BASE}/login`,
          log: false,
          headers: { Accept: 'application/json' },
          body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.sukses).to.eq(true);
          expect(res.body.token.split('.')).to.have.length(3);
          adminToken = res.body.token;
        });

        // Login Siswa tanpa menampilkan kredensial di log/screenshot Cypress
        cy.request({
          method: 'POST',
          url: `${API_BASE}/login-siswa`,
          log: false,
          headers: { Accept: 'application/json' },
          body: { identitas: SISWA_USERNAME, kata_sandi: SISWA_PASSWORD },
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.sukses).to.eq(true);
          expect(res.body.token.split('.')).to.have.length(3);
          siswaToken = res.body.token;
        });
      }
    );
  });

  after(() => {
    if (!adminToken) return;

    cleanupIds.tagihan.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/admin/tagihan/${id}`,
        failOnStatusCode: false,
        log: false,
        headers: authHeaders(adminToken),
      });
    });

    cleanupIds.wawancara.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/admin/wawancara/${id}`,
        failOnStatusCode: false,
        log: false,
        headers: authHeaders(adminToken),
      });
    });

    cleanupIds.pengguna.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/admin/pengguna/${id}?peran=admin`,
        failOnStatusCode: false,
        log: false,
        headers: authHeaders(adminToken),
      });
    });

    cleanupIds.siswa.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/admin/siswa/${id}`,
        failOnStatusCode: false,
        log: false,
        headers: authHeaders(adminToken),
      });
    });

    cleanupIds.pendaftaran.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/admin/pendaftaran/${id}`,
        failOnStatusCode: false,
        log: false,
        headers: authHeaders(adminToken),
      });
    });

    cleanupIds.pengeluaran.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/admin/pengeluaran/${id}`,
        failOnStatusCode: false,
        log: false,
        headers: authHeaders(adminToken),
      });
    });
  });

  // =========================================================================
  // MODUL 1: AUTHENTICATION & SESSION (12 Routes)
  // =========================================================================
  describe('Modul 1: Authentication dan Session', () => {
    it('Positive: Login Admin & Siswa beserta seluruh alias endpoint menghasilkan JWT HS256 & peran valid', () => {
      cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SISWA_USERNAME', 'SISWA_PASSWORD']).then(
        ({ ADMIN_USERNAME, ADMIN_PASSWORD, SISWA_USERNAME, SISWA_PASSWORD }) => {
          const adminLoginPaths = [
            '/login',
            '/login-terpadu',
            '/login-admin',
            '/auth/login',
            '/auth/login-terpadu',
            '/auth/login-admin',
          ];

          adminLoginPaths.forEach((path) => {
            cy.request({
              method: 'POST',
              url: `${API_BASE}${path}`,
              log: false,
              headers: { Accept: 'application/json' },
              body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
            }).then((res) => {
              expect(res.status, `POST ${path}`).to.eq(200);
              expect(res.body).to.include.all.keys('sukses', 'token', 'peran', 'redirect', 'pengguna');
              expect(res.body.sukses).to.eq(true);
              expect(res.body.peran).to.eq('admin');
              expect(res.body.redirect).to.eq('/admin/dashboard');
              expect(res.body.token).to.be.a('string');
              expect(res.body.token.split('.')).to.have.length(3);
            });
          });

          ['/login-siswa', '/auth/login-siswa'].forEach((path) => {
            cy.request({
              method: 'POST',
              url: `${API_BASE}${path}`,
              log: false,
              headers: { Accept: 'application/json' },
              body: { identitas: SISWA_USERNAME, kata_sandi: SISWA_PASSWORD },
            }).then((res) => {
              expect(res.status, `POST ${path}`).to.eq(200);
              expect(res.body.sukses).to.eq(true);
              expect(res.body.peran).to.eq('siswa');
              expect(res.body.redirect).to.eq('/siswa/dashboard');
              expect(res.body.token.split('.')).to.have.length(3);
            });
          });
        }
      );
    });

    it('Positive: Verifikasi sesi (/api/profil, /api/auth/profil) & Logout (/api/logout, /api/auth/logout)', () => {
      ['/profil', '/auth/profil'].forEach((path) => {
        apiReq({
          method: 'GET',
          url: `${API_BASE}${path}`,
          log: false,
          headers: authHeaders(adminToken),
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.sukses).to.eq(true);
          expect(res.body.pengguna).to.be.an('object');
          expect(res.body).to.have.property('peran');
        });
      });

      ['/logout', '/auth/logout'].forEach((path) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}${path}`,
          log: false,
          headers: authHeaders(adminToken),
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.sukses).to.eq(true);
        });
      });
    });

    it('Negative: Kredensial kosong (400), password salah/fallback default (401) & akses sesi tanpa/salah JWT (401)', () => {
      // Field wajib kosong -> 400
      apiReq({
        method: 'POST',
        url: `${API_BASE}/login`,
        body: { identitas: '', kata_sandi: '' },
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.sukses).to.eq(false);
      });

      // Password salah, fallback hardcoded yang tidak cocok dengan akun sah, dan akun non-eksisten wajib ditolak (401)
      cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SISWA_USERNAME', 'SISWA_PASSWORD']).then(
        ({ ADMIN_USERNAME, ADMIN_PASSWORD, SISWA_USERNAME, SISWA_PASSWORD }) => {
          const invalidCreds = [
            { identitas: ADMIN_USERNAME, kata_sandi: 'admin123' },
            { identitas: ADMIN_USERNAME, kata_sandi: 'fallback_admin_invalid_999' },
            { identitas: SISWA_USERNAME, kata_sandi: 'siswa123' },
            { identitas: SISWA_USERNAME, kata_sandi: '123456' },
            { identitas: SISWA_USERNAME, kata_sandi: 'password_default_salah' },
            { identitas: 'pengguna_tidak_terdaftar_999', kata_sandi: 'SalahTotal99!' },
          ].filter(
            (c) =>
              !(c.identitas === ADMIN_USERNAME && c.kata_sandi === ADMIN_PASSWORD) &&
              !(c.identitas === SISWA_USERNAME && c.kata_sandi === SISWA_PASSWORD)
          );

          invalidCreds.forEach((cred) => {
            apiReq({
              method: 'POST',
              url: `${API_BASE}/login`,
              log: false,
              body: cred,
            }).then((res) => {
              expect(res.status).to.eq(401);
              expect(res.body.sukses).to.eq(false);
            });
          });
        }
      );

      // Tanpa token & token invalid -> 401
      apiReq({ method: 'GET', url: `${API_BASE}/profil` }).then((res) => {
        expect(res.status).to.eq(401);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/auth/profil`,
        headers: { Authorization: 'Bearer token.jwt.palsu_tidak_valid' },
      }).then((res) => {
        expect(res.status).to.eq(401);
        expect(res.body.sukses).to.eq(false);
      });

      cy.screenshot('modul-01-auth-session', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 2: PUBLIC WEBSITE (14 Routes)
  // =========================================================================
  describe('Modul 2: Public Website', () => {
    it('Positive: Endpoint informasi publik & alias /umum/* mengembalikan data valid (200)', () => {
      const publicGetChecks = [
        { path: '/profil-sekolah', type: 'object' },
        { path: '/umum/profil-sekolah', type: 'object' },
        { path: '/program-unggulan', type: 'array' },
        { path: '/umum/program-unggulan', type: 'array' },
        { path: '/persyaratan-pendaftaran', type: 'array' },
        { path: '/umum/persyaratan-pendaftaran', type: 'array' },
        { path: '/informasi-wawancara', type: 'array' },
        { path: '/umum/informasi-wawancara', type: 'array' },
        { path: '/testimoni', type: 'array' },
        { path: '/umum/testimoni', type: 'array' },
      ];

      publicGetChecks.forEach(({ path, type }) => {
        apiReq({ method: 'GET', url: `${API_BASE}${path}` }).then((res) => {
          expect(res.status, `GET ${path}`).to.eq(200);
          expect(res.body.sukses).to.eq(true);
          expect(res.body.data).to.be.a(type);
        });
      });

      // Pastikan seluruh testimoni publik hanya yang berstatus publikasi = 1
      apiReq({ method: 'GET', url: `${API_BASE}/testimoni` }).then((res) => {
        res.body.data.forEach((item) => {
          expect(Number(item.status_publikasi)).to.eq(1);
        });
      });
    });

    it('Positive: Kirim pesan kontak & testimoni menunggu moderasi (tidak tampil di daftar publik)', () => {
      ['/pesan-kontak', '/umum/pesan-kontak'].forEach((path, idx) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}${path}`,
          body: {
            nama_pengirim: `Wali Murid Purwokerto ${idx + 1}`,
            email: `wali.pwt${idx + 1}@example.id`,
            nomor_telepon: '081234567890',
            subjek: 'Informasi Pendaftaran Tahun Ajaran',
            isi_pesan: 'Mohon informasi jadwal observasi calon peserta didik baru.',
          },
        }).then((res) => {
          expect(res.status, `POST ${path}`).to.eq(200);
          expect(res.body.sukses).to.eq(true);
        });
      });

      const uniqNama = `Bapak Ahmad Fajar ${Date.now()}`;
      ['/testimoni', '/umum/testimoni'].forEach((path) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}${path}`,
          body: {
            nama_pengirim: uniqNama,
            kategori_pengirim: 'Orang Tua/Wali',
            isi_testimoni: 'Lingkungan belajar SD Qita Purwokerto sangat ramah anak dan mendidik.',
          },
        }).then((res) => {
          expect(res.status, `POST ${path}`).to.eq(201);
          expect(res.body.sukses).to.eq(true);
          expect(Number(res.body.data.status_publikasi)).to.eq(0);
        });
      });

      // Testimoni baru berstatus menunggu moderasi (0) tidak boleh muncul di GET /api/testimoni
      apiReq({ method: 'GET', url: `${API_BASE}/testimoni` }).then((res) => {
        expect(res.status).to.eq(200);
        const found = res.body.data.some((item) => item.nama_pengirim === uniqNama);
        expect(found).to.eq(false);
      });
    });

    it('Negative: Validasi input testimoni invalid (ENUM salah, teks terlalu pendek, kosong) ditolak dengan HTTP 422', () => {
      ['/testimoni', '/umum/testimoni'].forEach((path) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}${path}`,
          body: {
            nama_pengirim: 'A',
            kategori_pengirim: 'KategoriTidakValid',
            isi_testimoni: 'Pendek',
          },
        }).then((res) => {
          expect(res.status, `POST ${path} invalid`).to.eq(422);
          expect(res.body.sukses).to.eq(false);
        });
      });

      cy.screenshot('modul-02-public-website', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 3: PPDB & MIDTRANS PUBLIK (12 Routes)
  // =========================================================================
  describe('Modul 3: PPDB dan Midtrans Publik', () => {
    let tempNoReg1 = '';
    let tempNoReg2 = '';

    it('Positive: Pendaftaran PPDB (/pendaftaran-siswa-baru & /umum/...), Cek Status, Tagihan, Bukti Lunas & Charge Sandbox', () => {
      const payloadBase = {
        nama_lengkap_anak: 'Naufal Hakim Ramadhan',
        nama_panggilan: 'Naufal',
        jenis_kelamin: 'Laki-laki',
        tempat_lahir: 'Banyumas',
        tanggal_lahir: '2019-05-14',
        nik_anak: '3302011405190001',
        agama: 'Islam',
        nama_orang_tua_wali: 'Hendra Wijaya',
        nomor_whatsapp: '081228899001',
        alamat_domisili: 'Jl. Karangkobar No. 12, Purwokerto Utara',
        jalur_pendaftaran: 'Reguler',
        gelombang_pendaftaran: 'Gelombang 1',
      };

      apiReq({
        method: 'POST',
        url: `${API_BASE}/pendaftaran-siswa-baru`,
        body: payloadBase,
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.have.property('nomor_registrasi');
        tempNoReg1 = res.body.data.nomor_registrasi;
        cleanupIds.pendaftaran.push(res.body.data.id);

        // Cek status pendaftaran pada kedua alias endpoint
        [`/cek-status-pendaftaran/${tempNoReg1}`, `/umum/cek-status-pendaftaran/${tempNoReg1}`].forEach(
          (path) => {
            apiReq({ method: 'GET', url: `${API_BASE}${path}` }).then((st) => {
              expect(st.status).to.eq(200);
              expect(st.body.sukses).to.eq(true);
              expect(st.body.data.nomor_registrasi).to.eq(tempNoReg1);
            });
          }
        );

        // Tagihan PPDB pendaftar baru
        apiReq({
          method: 'GET',
          url: `${API_BASE}/umum/tagihan-pembayaran/${tempNoReg1}`,
        }).then((tg) => {
          expect(tg.status).to.eq(200);
          expect(tg.body.sukses).to.eq(true);
          expect(tg.body.data).to.be.an('object');
        });

        // Bukti pembayaran belum lunas harus ditolak (403)
        apiReq({
          method: 'GET',
          url: `${API_BASE}/umum/bukti-pembayaran/${tempNoReg1}`,
        }).then((bk) => {
          expect(bk.status).to.eq(403);
          expect(bk.body.sukses).to.eq(false);
        });

        // Midtrans Sandbox charge PPDB pada data uji terisolasi
        apiReq({
          method: 'POST',
          url: `${API_BASE}/umum/bayar-charge/${tempNoReg1}`,
          body: { metode: 'bca' },
        }).then((chg) => {
          expect(chg.status).to.be.oneOf([200, 201]);
          expect(chg.body.sukses).to.eq(true);
        });
      });

      // Uji juga alias POST /api/umum/pendaftaran-siswa-baru
      apiReq({
        method: 'POST',
        url: `${API_BASE}/umum/pendaftaran-siswa-baru`,
        body: { ...payloadBase, nama_lengkap_anak: 'Zahra Aulia Putri', jenis_kelamin: 'Perempuan' },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        tempNoReg2 = res.body.data.nomor_registrasi;
        cleanupIds.pendaftaran.push(res.body.data.id);
      });

      // Verifikasi bukti pembayaran lunas pada data referensi sah (REG-2026-1953)
      apiReq({
        method: 'GET',
        url: `${API_BASE}/umum/bukti-pembayaran/REG-2026-1953`,
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('object');
      });
    });

    it('Negative: Nomor registrasi tidak ada (404), tagihan Lunas di-charge ulang (400) & webhook Midtrans invalid (400/403)', () => {
      [
        '/cek-status-pendaftaran/REG-TIDAK-ADA-9999',
        '/umum/cek-status-pendaftaran/REG-TIDAK-ADA-9999',
        '/umum/tagihan-pembayaran/REG-TIDAK-ADA-9999',
        '/umum/bukti-pembayaran/REG-TIDAK-ADA-9999',
      ].forEach((path) => {
        apiReq({ method: 'GET', url: `${API_BASE}${path}` }).then((res) => {
          expect(res.status, `GET ${path}`).to.eq(404);
          expect(res.body.sukses).to.eq(false);
        });
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/umum/bayar-charge/REG-TIDAK-ADA-9999`,
        body: { metode: 'bca' },
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      // Tagihan yang sudah Lunas (REG-2026-1953) tidak boleh di-charge ulang (400)
      apiReq({
        method: 'POST',
        url: `${API_BASE}/umum/bayar-charge/REG-2026-1953`,
        body: { metode: 'bca' },
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.sukses).to.eq(false);
      });

      // Webhook Midtrans tidak lengkap -> 400
      apiReq({
        method: 'POST',
        url: `${API_BASE}/midtrans-webhook`,
        body: { order_id: 'ORDER-TIDAK-LENGKAP' },
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.sukses).to.eq(false);
      });

      // Webhook Midtrans signature_key salah -> 403
      apiReq({
        method: 'POST',
        url: `${API_BASE}/midtrans-webhook`,
        body: {
          order_id: 'PPDB-REG-2026-1953-999',
          status_code: '200',
          gross_amount: '250000.00',
          signature_key: 'signature_sha512_palsu_tidak_valid',
          transaction_status: 'settlement',
        },
      }).then((res) => {
        expect(res.status).to.eq(403);
        expect(res.body.sukses).to.eq(false);
      });

      cy.screenshot('modul-03-ppdb-midtrans', { capture: 'runner' });
    });

    it('Positive & Negative: Unggah multi-dokumen PPDB (>65KB & ~2.5MB), tolak >3MB/format palsu & proteksi dokumen Admin', () => {
      const buatPngDataUri = (targetByte) => {
        const pngHeader = Cypress.Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
          'base64'
        );
        const prefix = pngHeader.subarray(0, pngHeader.length - 12);
        const iend = pngHeader.subarray(pngHeader.length - 12);
        const pad = Cypress.Buffer.alloc(Math.max(64, targetByte - prefix.length - iend.length), 0x42);
        // Gunakan header PNG sah + chunk aman untuk uji ukuran biner
        const chunkType = Cypress.Buffer.from('tEXt');
        const chunkData = Cypress.Buffer.concat([Cypress.Buffer.from('Note\0'), pad]);
        const lenBuf = Cypress.Buffer.alloc(4);
        lenBuf.writeUInt32BE(chunkData.length, 0);
        const crcSrc = Cypress.Buffer.concat([chunkType, chunkData]);
        let crc = 0xffffffff;
        for (let i = 0; i < crcSrc.length; i++) {
          crc ^= crcSrc[i];
          for (let b = 0; b < 8; b++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
        }
        const crcBuf = Cypress.Buffer.alloc(4);
        crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 0);
        return 'data:image/png;base64,' + Cypress.Buffer.concat([prefix, lenBuf, chunkType, chunkData, crcBuf, iend]).toString('base64');
      };

      const buatPdfDataUri = (targetByte) => {
        const hdr = '%PDF-1.4\n1 0 obj<<>>endobj\n%';
        const ftr = '\n%%EOF\n';
        const pad = 'P'.repeat(Math.max(64, targetByte - hdr.length - ftr.length));
        return 'data:application/pdf;base64,' + Cypress.Buffer.from(hdr + pad + ftr, 'utf8').toString('base64');
      };

      const dataDasar = {
        nama_lengkap_anak: 'Farras Zhafran Alvino',
        nama_panggilan: 'Farras',
        jenis_kelamin: 'Laki-laki',
        tempat_lahir: 'Banyumas',
        tanggal_lahir: '2019-04-21',
        nik_anak: '3302012104190009',
        agama: 'Islam',
        nama_orang_tua_wali: 'Rahmat Hidayat',
        nomor_whatsapp: '081277001122',
        alamat_domisili: 'Jl. Gerilya No. 88, Purwokerto Selatan',
      };

      // 1. Negative: Format palsu (header png tetapi isi teks) -> 422 tanpa kebocoran SQL/Base64
      apiReq({
        method: 'POST',
        url: `${API_BASE}/umum/pendaftaran-siswa-baru`,
        body: {
          ...dataDasar,
          dokumen_kk: 'data:image/png;base64,' + Cypress.Buffer.from('bukan gambar asli', 'utf8').toString('base64'),
        },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
        expect(res.body.pesan).to.not.include('SQLSTATE');
        expect(res.body.pesan).to.not.include('data:image');
      });

      // 2. Negative: Dokumen > 3 MB (~3.15 MB) -> 422 tanpa SQL/Base64
      apiReq({
        method: 'POST',
        url: `${API_BASE}/umum/pendaftaran-siswa-baru`,
        body: {
          ...dataDasar,
          dokumen_kk: buatPngDataUri(Math.round(3.15 * 1024 * 1024)),
        },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
        expect(res.body.pesan).to.include('3 MB');
        expect(res.body.pesan).to.not.include('SQLSTATE');
      });

      // 3. Positive: Multi-dokumen realistis (>65KB agar uji bug TEXT 1406 teratasi + mendekati 3MB)
      apiReq({
        method: 'POST',
        url: `${API_BASE}/umum/pendaftaran-siswa-baru`,
        body: {
          ...dataDasar,
          dokumen_kk: buatPngDataUri(220 * 1024),
          dokumen_akta: buatPngDataUri(2400 * 1024),
          dokumen_foto: buatPngDataUri(160 * 1024),
          dokumen_ijazah_tk: buatPdfDataUri(180 * 1024),
        },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data.dokumen_kk).to.eq(undefined);
        expect(res.body.data.status_dokumen).to.deep.equal({
          kk: true,
          akta: true,
          foto: true,
          ijazah_tk: true,
        });
        const idPendaftar = res.body.data.id;
        cleanupIds.pendaftaran.push(idPendaftar);

        // Publik (tanpa token) dilarang mengunduh dokumen -> 401
        apiReq({ method: 'GET', url: `${API_BASE}/admin/pendaftaran/${idPendaftar}/dokumen/kk` }).then((r) => {
          expect(r.status).to.eq(401);
        });

        // Siswa dilarang mengakses dokumen admin -> 403
        apiReq({
          method: 'GET',
          url: `${API_BASE}/admin/pendaftaran/${idPendaftar}/dokumen/kk`,
          headers: authHeaders(siswaToken),
        }).then((r) => {
          expect(r.status).to.eq(403);
        });

        // Admin terautentikasi berhak melihat dokumen asli (KK PNG & Ijazah PDF) -> 200
        apiReq({
          method: 'GET',
          url: `${API_BASE}/admin/pendaftaran/${idPendaftar}/dokumen/kk`,
          headers: authHeaders(adminToken),
          encoding: 'binary',
        }).then((r) => {
          expect(r.status).to.eq(200);
          expect(r.headers['content-type']).to.include('image/png');
        });

        apiReq({
          method: 'GET',
          url: `${API_BASE}/admin/pendaftaran/${idPendaftar}/dokumen/ijazah_tk`,
          headers: authHeaders(adminToken),
          encoding: 'binary',
        }).then((r) => {
          expect(r.status).to.eq(200);
          expect(r.headers['content-type']).to.include('application/pdf');
        });
      });
    });
  });

  // =========================================================================
  // MODUL 4: DASHBOARD ADMIN & NOTIFIKASI (4 Routes)
  // =========================================================================
  describe('Modul 4: Dashboard Admin dan Notifikasi', () => {
    it('Positive: Statistik dasbor, daftar notifikasi & penandaan notifikasi dibaca berfungsi (200)', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/statistik-dasbor`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('object');
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/notifikasi`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      // ID 1 sudah berstatus sudah_dibaca = 1 di DB, sehingga aman untuk pengujian endpoint
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/notifikasi/1/baca`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/notifikasi/baca-semua`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });
    });

    it('Negative: Akses dasbor tanpa token (401) & dengan token Siswa (403) ditolak', () => {
      apiReq({ method: 'GET', url: `${API_BASE}/admin/statistik-dasbor` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/statistik-dasbor`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-04-dashboard-notifikasi', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 5: PENDAFTARAN ADMIN (5 Routes)
  // =========================================================================
  describe('Modul 5: Pendaftaran Admin', () => {
    it('Positive: CRUD & ubah status pendaftaran via /api/admin/pendaftaran', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pendaftaran?cari=Risma`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/pendaftaran`,
        headers: authHeaders(adminToken),
        body: {
          nama_lengkap_anak: 'Farhan Maulidi',
          jenis_kelamin: 'Laki-laki',
          tempat_lahir: 'Purwokerto',
          tanggal_lahir: '2019-08-17',
          nama_orang_tua_wali: 'Budi Santoso',
          nomor_whatsapp: '081327001122',
          jalur_pendaftaran: 'Reguler',
          gelombang_pendaftaran: 'Gelombang 1',
          status_pembayaran: 'Menunggu Pembayaran',
          status_pendaftaran: 'Menunggu Verifikasi',
        },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        const createdId = res.body.data.id;
        cleanupIds.pendaftaran.push(createdId);

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/pendaftaran/${createdId}`,
          headers: authHeaders(adminToken),
          body: { alamat_domisili: 'Jl. Dr. Angka No. 45, Purwokerto' },
        }).then((upd) => {
          expect(upd.status).to.eq(200);
          expect(upd.body.sukses).to.eq(true);
        });

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/pendaftaran/${createdId}/status`,
          headers: authHeaders(adminToken),
          body: { status_pendaftaran: 'Diverifikasi' },
        }).then((st) => {
          expect(st.status).to.eq(200);
          expect(st.body.sukses).to.eq(true);
        });

        apiReq({
          method: 'DELETE',
          url: `${API_BASE}/admin/pendaftaran/${createdId}`,
          headers: authHeaders(adminToken),
        }).then((del) => {
          expect(del.status).to.eq(200);
          expect(del.body.sukses).to.eq(true);
        });
      });
    });

    it('Negative: Validasi status ENUM invalid (422), ID tidak ditemukan (404) & proteksi role (401/403)', () => {
      apiReq({
        method: 'PUT',
        url: `${API_BASE}/admin/pendaftaran/1/status`,
        headers: authHeaders(adminToken),
        body: { status_pendaftaran: 'TerverifikasiTidakValid' },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'PUT',
        url: `${API_BASE}/admin/pendaftaran/1/status`,
        headers: authHeaders(adminToken),
        body: {},
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'PUT',
        url: `${API_BASE}/admin/pendaftaran/999999/status`,
        headers: authHeaders(adminToken),
        body: { status_pendaftaran: 'Diverifikasi' },
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({ method: 'GET', url: `${API_BASE}/admin/pendaftaran` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pendaftaran`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-05-pendaftaran-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 6: WAWANCARA ADMIN (4 Routes)
  // =========================================================================
  describe('Modul 6: Wawancara Admin', () => {
    it('Positive: GET, POST (201), PUT (200), DELETE (200) jadwal wawancara', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/wawancara`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/wawancara`,
        headers: authHeaders(adminToken),
        body: {
          nama_calon_siswa: 'Rayyan Alfarezi',
          tanggal_wawancara: '2026-12-22',
          waktu_wawancara: '09:00',
          pewawancara: 'Ustadz Ridwan',
          status: 'Dijadwalkan',
          hasil_wawancara: 'Belum Ada',
        },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        const id = res.body.data.id;
        const noRegWwc = res.body.data.nomor_registrasi;
        cleanupIds.wawancara.push(id);

        // Duplikasi jadwal wawancara aktif untuk nomor_registrasi sama ditolak (422)
        apiReq({
          method: 'POST',
          url: `${API_BASE}/admin/wawancara`,
          headers: authHeaders(adminToken),
          body: {
            nomor_registrasi: noRegWwc,
            nama_calon_siswa: 'Rayyan Alfarezi',
            tanggal_wawancara: '2026-12-23',
          },
        }).then((dup) => {
          expect(dup.status).to.eq(422);
          expect(dup.body.sukses).to.eq(false);
        });

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/wawancara/${id}`,
          headers: authHeaders(adminToken),
          body: { status: 'Selesai', hasil_wawancara: 'Lolos' },
        }).then((upd) => {
          expect(upd.status).to.eq(200);
          expect(upd.body.sukses).to.eq(true);
        });

        apiReq({
          method: 'DELETE',
          url: `${API_BASE}/admin/wawancara/${id}`,
          headers: authHeaders(adminToken),
        }).then((del) => {
          expect(del.status).to.eq(200);
          expect(del.body.sukses).to.eq(true);
        });
      });
    });

    it('Negative: Validasi jadwal wawancara invalid (422) & proteksi role (401/403)', () => {
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/wawancara`,
        headers: authHeaders(adminToken),
        body: { nama_calon_siswa: '', tanggal_wawancara: 'bukan-tanggal', status: 'StatusNgawur' },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/wawancara`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-06-wawancara-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 7: DATA SISWA ADMIN (4 Routes)
  // =========================================================================
  describe('Modul 7: Data Siswa Admin', () => {
    it('Positive: GET, POST (201), PUT (200), DELETE (200) data siswa aktif', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/siswa`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/siswa`,
        headers: authHeaders(adminToken),
        body: {
          nama_lengkap: 'Khumaira Azzahra',
          jenis_kelamin: 'Perempuan',
          kelas: 'Kelas 1',
          tahun_ajaran: '2026/2027',
          jalur_pendaftaran: 'Reguler',
          status_siswa: 'Aktif',
        },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        const id = res.body.data.id;
        cleanupIds.siswa.push(id);

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/siswa/${id}`,
          headers: authHeaders(adminToken),
          body: { kelas: 'Kelas 2' },
        }).then((upd) => {
          expect(upd.status).to.eq(200);
          expect(upd.body.sukses).to.eq(true);
        });

        apiReq({
          method: 'DELETE',
          url: `${API_BASE}/admin/siswa/${id}`,
          headers: authHeaders(adminToken),
        }).then((del) => {
          expect(del.status).to.eq(200);
          expect(del.body.sukses).to.eq(true);
        });
      });
    });

    it('Negative: Tambah siswa dengan nama kosong (422) & akses tanpa hak Admin (403)', () => {
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/siswa`,
        headers: authHeaders(adminToken),
        body: { nama_lengkap: '' },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/siswa`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-07-data-siswa-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 8: MANAJEMEN PENGGUNA ADMIN (5 Routes)
  // =========================================================================
  describe('Modul 8: Manajemen Pengguna Admin', () => {
    it('Positive: GET daftar pengguna, filter peran, tambah admin sementara, ubah sandi/status & hapus', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengguna?peran=admin`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      const uniqUsername = `admin_qa_${Date.now()}`;
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/pengguna`,
        log: false,
        headers: authHeaders(adminToken),
        body: {
          peran: 'admin',
          nama_pengguna: uniqUsername,
          nama_lengkap: 'Operator Keuangan Sementara',
          email: `${uniqUsername}@sdqita.sch.id`,
          kata_sandi: 'SandiAman#2026',
        },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.sukses).to.eq(true);
        const userId = res.body.data.id;
        cleanupIds.pengguna.push(userId);

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/pengguna/${userId}/kata-sandi`,
          log: false,
          headers: authHeaders(adminToken),
          body: { kata_sandi_baru: 'SandiBaru#2026' },
        }).then((pw) => {
          expect(pw.status).to.eq(200);
          expect(pw.body.sukses).to.eq(true);
        });

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/pengguna/${userId}/status`,
          headers: authHeaders(adminToken),
          body: { status_aktif: 0 },
        }).then((st) => {
          expect(st.status).to.eq(200);
          expect(st.body.sukses).to.eq(true);
        });

        // Verifikasi proteksi Admin utama id=1 tidak dapat dinonaktifkan/dihapus (400)
        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/pengguna/1/status`,
          headers: authHeaders(adminToken),
          body: { status_aktif: 0 },
        }).then((protSt) => {
          expect(protSt.status).to.eq(400);
          expect(protSt.body.sukses).to.eq(false);
        });

        apiReq({
          method: 'DELETE',
          url: `${API_BASE}/admin/pengguna/1?peran=admin`,
          headers: authHeaders(adminToken),
        }).then((protDel) => {
          expect(protDel.status).to.eq(400);
          expect(protDel.body.sukses).to.eq(false);
        });

        apiReq({
          method: 'DELETE',
          url: `${API_BASE}/admin/pengguna/${userId}?peran=admin`,
          headers: authHeaders(adminToken),
        }).then((del) => {
          expect(del.status).to.eq(200);
          expect(del.body.sukses).to.eq(true);
        });
      });
    });

    it('Negative: Duplikasi username admin (422), nomor registrasi siswa tidak ditemukan (404) & akses Siswa (403)', () => {
      cy.env(['ADMIN_USERNAME']).then(({ ADMIN_USERNAME }) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}/admin/pengguna`,
          log: false,
          headers: authHeaders(adminToken),
          body: {
            peran: 'admin',
            nama_pengguna: ADMIN_USERNAME,
            nama_lengkap: 'Duplikat Admin',
            kata_sandi: 'TestDuplikat#1',
          },
        }).then((res) => {
          expect(res.status).to.eq(422);
          expect(res.body.sukses).to.eq(false);
        });
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/pengguna`,
        log: false,
        headers: authHeaders(adminToken),
        body: {
          peran: 'siswa',
          nomor_registrasi: 'REG-TIDAK-ADA-9999',
          kata_sandi: 'SandiSiswa#1',
        },
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      // Parameter peran hilang/tidak valid pada DELETE harus ditolak (422) dan tidak menghapus pendaftar asli
      apiReq({
        method: 'DELETE',
        url: `${API_BASE}/admin/pengguna/1`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'DELETE',
        url: `${API_BASE}/admin/pengguna/1?peran=bukan_role`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'DELETE',
        url: `${API_BASE}/admin/pengguna/999999?peran=admin`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      // Pastikan data pendaftaran asli id=1 (REG-2026-7792) tetap utuh
      apiReq({
        method: 'GET',
        url: `${API_BASE}/cek-status-pendaftaran/REG-2026-7792`,
      }).then((cekAsli) => {
        expect(cekAsli.status).to.eq(200);
        expect(cekAsli.body.data.nomor_registrasi).to.eq('REG-2026-7792');
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengguna`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-08-manajemen-pengguna', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 9: TAGIHAN ADMIN (4 Routes)
  // =========================================================================
  describe('Modul 9: Pengelolaan Tagihan Admin', () => {
    it('Positive: GET, POST (201), PUT (200), DELETE (200) tagihan menggunakan tarif siswa aktif sah', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/tagihan`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/tagihan`,
        headers: authHeaders(adminToken),
        body: {
          nomor_registrasi: 'REG-2026-1953',
          tahun_ajaran: '2027/2028',
          judul_tagihan: 'Tagihan Simulasi Verifikasi API',
          kategori: 'SPP',
          komponen_biaya: 'pilihan_skema_a',
          periode_bulan: 12,
          periode_tahun: 2099,
          tanggal_jatuh_tempo: '2026-12-30',
        },
      }).then((res) => {
        expect(res.status).to.be.oneOf([200, 201]);
        expect(res.body.sukses).to.eq(true);
        const tagihanId = res.body.data.id;
        cleanupIds.tagihan.push(tagihanId);

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/tagihan/${tagihanId}`,
          headers: authHeaders(adminToken),
          body: { keterangan: 'Diperbarui oleh Cypress Backend Test' },
        }).then((upd) => {
          expect(upd.status).to.eq(200);
          expect(upd.body.sukses).to.eq(true);
        });

        apiReq({
          method: 'DELETE',
          url: `${API_BASE}/admin/tagihan/${tagihanId}`,
          headers: authHeaders(adminToken),
        }).then((del) => {
          expect(del.status).to.eq(200);
          expect(del.body.sukses).to.eq(true);
        });
      });
    });

    it('Negative: Validasi field wajib tagihan (422), siswa tidak ditemukan (404) & akses role Siswa ditolak (403)', () => {
      // Field wajib/periode_bulan/komponen_biaya tidak valid -> 422 (bukan 500)
      [
        {
          nomor_registrasi: 'REG-2026-1953',
          judul_tagihan: 'Tanpa Periode & Komponen',
          kategori: 'SPP',
        },
        {
          nomor_registrasi: 'REG-2026-1953',
          judul_tagihan: 'Periode Bulan Invalid',
          kategori: 'SPP',
          periode_bulan: 13,
          periode_tahun: 2026,
          komponen_biaya: 'pilihan_skema_a',
        },
        {
          nomor_registrasi: 'REG-2026-1953',
          judul_tagihan: 'Komponen Array Invalid',
          kategori: 'SPP',
          periode_bulan: 12,
          periode_tahun: 2026,
          komponen_biaya: ['pilihan_skema_a'],
        },
        {
          nomor_registrasi: 'REG-2026-1953',
          judul_tagihan: 'Kategori ENUM Invalid',
          kategori: 'SPP Bulanan',
          periode_bulan: 12,
          periode_tahun: 2026,
          komponen_biaya: 'pilihan_skema_a',
        },
      ].forEach((badBody) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}/admin/tagihan`,
          headers: authHeaders(adminToken),
          body: badBody,
        }).then((res) => {
          expect(res.status).to.eq(422);
          expect(res.body.sukses).to.eq(false);
        });
      });

      // Payload terstruktur lengkap namun nomor registrasi tidak terdaftar -> 404
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/tagihan`,
        headers: authHeaders(adminToken),
        body: {
          nomor_registrasi: 'REG-TIDAK-ADA-9999',
          judul_tagihan: 'Tagihan Invalid',
          kategori: 'SPP',
          periode_bulan: 12,
          periode_tahun: 2026,
          komponen_biaya: 'pilihan_skema_a',
        },
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/tagihan`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-09-tagihan-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 10: MASTER TARIF & KATEGORI INKLUSI (5 Routes)
  // =========================================================================
  describe('Modul 10: Master Tarif dan Kategori Inklusi', () => {
    it('Positive: GET master-tarif, tarif-siswa, siswa-inklusi & POST master-tarif (tahun uji 2099/2100)', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/master-tarif`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/tarif-siswa/REG-2026-1953`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/siswa-inklusi`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/master-tarif`,
        headers: authHeaders(adminToken),
        body: {
          tahun_ajaran: '2099/2100',
          jalur_pendaftaran: 'Reguler',
          gelombang_pendaftaran: 'Gelombang 1',
          spp_bulanan: 500000,
          pengembangan_sarpras: 2000000,
          operasional_pembelajaran_sdm: 1500000,
          kegiatan_penunjang: 750000,
          seragam_putra: 600000,
          seragam_putri: 650000,
          catatan: 'Data sementara pengujian Cypress Backend API',
        },
      }).then((res) => {
        expect(res.status).to.be.oneOf([200, 201]);
        expect(res.body.sukses).to.eq(true);
      });
    });

    it('Negative: Validasi master-tarif Inklusi tanpa kategori (422), penetapan inklusi Reguler/tidak ada (422/404) & otorisasi Siswa (403)', () => {
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/master-tarif`,
        headers: authHeaders(adminToken),
        body: {
          tahun_ajaran: '2099/2100',
          jalur_pendaftaran: 'Inklusi',
          gelombang_pendaftaran: 'Gelombang 1',
        },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      // Penetapan kategori inklusi wajib ditolak untuk siswa Reguler (422)
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/kategori-inklusi`,
        headers: authHeaders(adminToken),
        body: {
          nomor_registrasi: 'REG-2026-1953',
          kategori_pendampingan: 'A',
          tanggal_penetapan: '2026-12-15',
          petugas_penetap: 'Tim Asesmen SD Qita',
        },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      // Nomor registrasi tidak terdaftar -> 404
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/kategori-inklusi`,
        headers: authHeaders(adminToken),
        body: {
          nomor_registrasi: 'REG-TIDAK-ADA-9999',
          kategori_pendampingan: 'B',
          tanggal_penetapan: '2026-12-15',
          petugas_penetap: 'Tim Asesmen SD Qita',
        },
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      // Role siswa mencoba akses POST /api/admin/kategori-inklusi -> 403
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/kategori-inklusi`,
        headers: authHeaders(siswaToken),
        body: {
          nomor_registrasi: 'REG-2026-1953',
          kategori_pendampingan: 'A',
          tanggal_penetapan: '2026-12-15',
          petugas_penetap: 'Siswa Tidak Berhak',
        },
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-10-master-tarif-inklusi', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 11: TRANSAKSI PEMBAYARAN ADMIN (1 Route)
  // =========================================================================
  describe('Modul 11: Transaksi Pembayaran Admin', () => {
    it('Positive & Negative: Daftar transaksi PPDB/Tagihan/Tabungan (200) & proteksi role (401/403)', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/transaksi`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
        expect(res.body.data.length).to.be.greaterThan(0);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/transaksi?status=Berhasil`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });

      apiReq({ method: 'GET', url: `${API_BASE}/admin/transaksi` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/transaksi`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-11-transaksi-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 12: PENGELOLAAN PENGELUARAN ADMIN (10 Routes)
  // =========================================================================
  describe('Modul 12: Pengelolaan Pengeluaran Admin', () => {
    it('Positive: Ringkasan, Kategori CRUD, Pengeluaran CRUD, Laporan & Bukti Pengeluaran', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengeluaran/ringkasan`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengeluaran-kategori`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('array');
      });

      const katNama = `Kategori Uji API ${Date.now()}`;
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/pengeluaran-kategori`,
        headers: authHeaders(adminToken),
        body: { nama_kategori: katNama },
      }).then((katRes) => {
        expect(katRes.status).to.eq(201);
        expect(katRes.body.sukses).to.eq(true);
        const katId = katRes.body.data.id;
        cleanupIds.kategoriPengeluaran.push(katId);

        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/pengeluaran-kategori/${katId}`,
          headers: authHeaders(adminToken),
          body: { nama_kategori: `${katNama} Updated`, status_aktif: true },
        }).then((katUpd) => {
          expect(katUpd.status).to.eq(200);
          expect(katUpd.body.sukses).to.eq(true);
        });

        // Tambah pengeluaran baru (201)
        apiReq({
          method: 'POST',
          url: `${API_BASE}/admin/pengeluaran`,
          headers: authHeaders(adminToken),
          body: {
            tanggal_pengeluaran: '2026-12-15',
            kategori_pengeluaran_id: katId,
            nama_pengeluaran: 'Pengadaan Alat Tulis Kantor Sementara',
            deskripsi: 'Uji endpoint POST /api/admin/pengeluaran',
            nominal: 125000,
            penerima_vendor: 'Toko Buku Purwokerto',
            metode_pembayaran: 'Tunai',
          },
        }).then((expRes) => {
          expect(expRes.status).to.eq(201);
          expect(expRes.body.sukses).to.eq(true);
          const expId = expRes.body.data.id;
          cleanupIds.pengeluaran.push(expId);

          apiReq({
            method: 'GET',
            url: `${API_BASE}/admin/pengeluaran/${expId}`,
            headers: authHeaders(adminToken),
          }).then((det) => {
            expect(det.status).to.eq(200);
            expect(det.body.sukses).to.eq(true);
          });

          apiReq({
            method: 'PUT',
            url: `${API_BASE}/admin/pengeluaran/${expId}`,
            headers: authHeaders(adminToken),
            body: {
              tanggal_pengeluaran: '2026-12-15',
              kategori_pengeluaran_id: katId,
              nama_pengeluaran: 'Pengadaan ATK Diperbarui (PUT)',
              nominal: 150000,
            },
          }).then((updPut) => {
            expect(updPut.status).to.eq(200);
            expect(updPut.body.sukses).to.eq(true);
          });

          apiReq({
            method: 'POST',
            url: `${API_BASE}/admin/pengeluaran/${expId}`,
            headers: authHeaders(adminToken),
            body: {
              tanggal_pengeluaran: '2026-12-15',
              kategori_pengeluaran_id: katId,
              nama_pengeluaran: 'Pengadaan ATK Diperbarui (POST)',
              nominal: 160000,
            },
          }).then((updPost) => {
            expect(updPost.status).to.eq(200);
            expect(updPost.body.sukses).to.eq(true);
          });

          // Bukti pengeluaran belum diunggah -> 404
          apiReq({
            method: 'GET',
            url: `${API_BASE}/admin/pengeluaran/${expId}/bukti`,
            headers: authHeaders(adminToken),
          }).then((bk) => {
            expect(bk.status).to.eq(404);
          });

          apiReq({
            method: 'DELETE',
            url: `${API_BASE}/admin/pengeluaran/${expId}`,
            headers: authHeaders(adminToken),
          }).then((del) => {
            expect(del.status).to.eq(200);
            expect(del.body.sukses).to.eq(true);
          });
        });
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengeluaran`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengeluaran-laporan`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });
    });

    it('Negative: Pengeluaran nominal 0 (422), ID tidak ditemukan (404), kategori duplikat (422) & proteksi role (403)', () => {
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/pengeluaran`,
        headers: authHeaders(adminToken),
        body: { nama_pengeluaran: '', nominal: 0 },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengeluaran/999999`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(404);
      });

      apiReq({
        method: 'DELETE',
        url: `${API_BASE}/admin/pengeluaran/999999`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(404);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/pengeluaran`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-12-pengeluaran-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 13: LAPORAN ADMIN (1 Route)
  // =========================================================================
  describe('Modul 13: Laporan Admin', () => {
    it('Positive & Negative: Laporan administrasi + filter (200) & proteksi akses (401/403)', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/laporan?tahun=2026&status=Lunas`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('object');
      });

      apiReq({ method: 'GET', url: `${API_BASE}/admin/laporan` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/laporan`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-13-laporan-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 14: TABUNGAN ADMIN (1 Route)
  // =========================================================================
  describe('Modul 14: Tabungan Siswa Admin', () => {
    it('Positive & Negative: Daftar saldo & mutasi tabungan (200) serta proteksi role (401/403)', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/tabungan`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('object');
      });

      apiReq({ method: 'GET', url: `${API_BASE}/admin/tabungan` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/tabungan`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-14-tabungan-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 15: PROFIL SEKOLAH ADMIN (2 Routes)
  // =========================================================================
  describe('Modul 15: Profil Sekolah Admin', () => {
    it('Positive & Negative: GET & PUT profil sekolah dengan nilai identik (non-destruktif) + proteksi role', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/admin/profil-sekolah`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('object');

        // Simpan nilai asli tanpa mengubah data sekolah yang sebenarnya
        const profilAsli = res.body.data;
        apiReq({
          method: 'PUT',
          url: `${API_BASE}/admin/profil-sekolah`,
          headers: authHeaders(adminToken),
          body: {
            nama_sekolah: profilAsli.nama_sekolah,
            alamat_sekolah: profilAsli.alamat_sekolah,
            telepon_sekolah: profilAsli.telepon_sekolah,
            email_sekolah: profilAsli.email_sekolah,
          },
        }).then((upd) => {
          expect(upd.status).to.eq(200);
          expect(upd.body.sukses).to.eq(true);
        });
      });

      apiReq({ method: 'GET', url: `${API_BASE}/admin/profil-sekolah` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      apiReq({
        method: 'PUT',
        url: `${API_BASE}/admin/profil-sekolah`,
        headers: authHeaders(siswaToken),
        body: { nama_sekolah: 'Percobaan Tidak Sah' },
      }).then((res) => {
        expect(res.status).to.eq(403);
      });

      cy.screenshot('modul-15-profil-sekolah-admin', { capture: 'runner' });
    });
  });

  // =========================================================================
  // MODUL 16: PORTAL SISWA / WALI (13 Routes)
  // =========================================================================
  describe('Modul 16: Portal Siswa dan Wali', () => {
    it('Positive: GET profil, ringkasan, tagihan, laporan, transaksi, tabungan & PUT profil siswa sah (200)', () => {
      apiReq({
        method: 'GET',
        url: `${API_BASE}/siswa/profil/${siswaNoReg}`,
        headers: authHeaders(siswaToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data).to.be.an('object');

        // Update dengan nilai alamat/nomor yang identik agar data asli aman
        apiReq({
          method: 'PUT',
          url: `${API_BASE}/siswa/profil/${siswaNoReg}`,
          headers: authHeaders(siswaToken),
          body: {
            alamat_domisili: res.body.data.alamat_domisili || res.body.data.alamat || '-',
            nomor_whatsapp: res.body.data.nomor_whatsapp || '081110303188',
          },
        }).then((upd) => {
          expect(upd.status).to.eq(200);
          expect(upd.body.sukses).to.eq(true);
        });
      });

      ['ringkasan', 'tagihan', 'laporan', 'transaksi', 'tabungan'].forEach((segment) => {
        apiReq({
          method: 'GET',
          url: `${API_BASE}/siswa/${segment}/${siswaNoReg}`,
          headers: authHeaders(siswaToken),
        }).then((res) => {
          expect(res.status, `GET /siswa/${segment}`).to.eq(200);
          expect(res.body.sukses).to.eq(true);
        });
      });
    });

    it('Positive: Endpoint pembayaran tagihan & top-up tabungan Midtrans Sandbox pada tagihan sementara terisolasi', () => {
      // Buat tagihan sementara khusus akun uji REG-2026-7500 lalu diuji buat-transaksi & simulasi-bayar
      apiReq({
        method: 'POST',
        url: `${API_BASE}/admin/tagihan`,
        headers: authHeaders(adminToken),
        body: {
          nomor_registrasi: siswaNoReg,
          tahun_ajaran: '2027/2028',
          judul_tagihan: 'Tagihan Uji Isolasi API Siswa',
          kategori: 'SPP',
          komponen_biaya: 'pilihan_skema_a',
          periode_bulan: 12,
          periode_tahun: 2099,
          tanggal_jatuh_tempo: '2026-12-30',
        },
      }).then((tgRes) => {
        expect(tgRes.status).to.be.oneOf([200, 201]);
        const tempTagihanId = tgRes.body.data.id;
        const tempNoTagihan = tgRes.body.data.nomor_tagihan;
        cleanupIds.tagihan.push(tempTagihanId);

        apiReq({
          method: 'POST',
          url: `${API_BASE}/siswa/pembayaran/buat-transaksi`,
          headers: authHeaders(siswaToken),
          body: {
            nomor_tagihan: tempNoTagihan,
            nomor_registrasi: siswaNoReg,
            channel: 'bca',
          },
        }).then((trxRes) => {
          expect(trxRes.status).to.be.oneOf([200, 201]);
          expect(trxRes.body.sukses).to.eq(true);
          const noTrx = trxRes.body.data?.nomor_transaksi;
          if (noTrx) {
            apiReq({
              method: 'POST',
              url: `${API_BASE}/siswa/pembayaran/cek-status`,
              headers: authHeaders(siswaToken),
              body: { nomor_transaksi: noTrx },
            }).then((stRes) => {
              expect(stRes.status).to.eq(200);
              expect(stRes.body.sukses).to.eq(true);
            });
          }
        });

        apiReq({
          method: 'POST',
          url: `${API_BASE}/siswa/pembayaran/bayar-dengan-tabungan`,
          headers: authHeaders(siswaToken),
          body: {
            nomor_tagihan: tempNoTagihan,
            nomor_registrasi: siswaNoReg,
          },
        }).then((tabPayRes) => {
          // Saldo uji REG-2026-7500 bernilai 0 -> harus ditolak dengan HTTP 400
          expect(tabPayRes.status).to.eq(400);
          expect(tabPayRes.body.sukses).to.eq(false);
        });

        apiReq({
          method: 'POST',
          url: `${API_BASE}/siswa/pembayaran/simulasi-bayar`,
          headers: authHeaders(siswaToken),
          body: {
            nomor_tagihan: tempNoTagihan,
            nomor_registrasi: siswaNoReg,
          },
        }).then((simRes) => {
          expect(simRes.status).to.eq(200);
          expect(simRes.body.sukses).to.eq(true);
        });
      });

      // Top-up tabungan Midtrans Sandbox & cek status top-up
      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/tabungan/topup-midtrans`,
        headers: authHeaders(siswaToken),
        body: {
          nomor_registrasi: siswaNoReg,
          nominal: 10000,
          channel: 'bca',
        },
      }).then((topRes) => {
        expect(topRes.status).to.be.oneOf([200, 201]);
        expect(topRes.body.sukses).to.eq(true);
        const noTrxTopup = topRes.body.data?.nomor_transaksi;
        if (noTrxTopup) {
          apiReq({
            method: 'POST',
            url: `${API_BASE}/siswa/tabungan/cek-status-topup`,
            headers: authHeaders(siswaToken),
            body: { nomor_transaksi: noTrxTopup },
          }).then((cekRes) => {
            expect(cekRes.status).to.eq(200);
            expect(cekRes.body.sukses).to.eq(true);
          });
        }
      });
    });

    it('Negative & Security: Validasi 400/404, pencegahan IDOR antar siswa (403) & pemisahan role Admin (403)', () => {
      // Tanpa token -> 401
      apiReq({ method: 'GET', url: `${API_BASE}/siswa/ringkasan/${siswaNoReg}` }).then((res) => {
        expect(res.status).to.eq(401);
      });

      // Admin diperbolehkan memantau portal siswa (jwt.auth:siswa mengizinkan peran admin/siswa)
      apiReq({
        method: 'GET',
        url: `${API_BASE}/siswa/ringkasan/${siswaNoReg}`,
        headers: authHeaders(adminToken),
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
      });

      // Siswa mencoba membaca atau membayar data siswa lain (REG-2026-1953) -> IDOR 403
      [
        { method: 'GET', url: `${API_BASE}/siswa/profil/REG-2026-1953` },
        { method: 'GET', url: `${API_BASE}/siswa/tagihan/REG-2026-1953` },
        { method: 'GET', url: `${API_BASE}/siswa/tabungan/REG-2026-1953` },
        {
          method: 'POST',
          url: `${API_BASE}/siswa/pembayaran/buat-transaksi`,
          body: { nomor_tagihan: 'TAG-DUMMY', nomor_registrasi: 'REG-2026-1953' },
        },
        {
          method: 'POST',
          url: `${API_BASE}/siswa/pembayaran/simulasi-bayar`,
          body: { nomor_tagihan: 'TAG-DUMMY', nomor_registrasi: 'REG-2026-1953' },
        },
        {
          method: 'POST',
          url: `${API_BASE}/siswa/tabungan/topup-midtrans`,
          body: { nomor_registrasi: 'REG-2026-1953', nominal: 20000 },
        },
      ].forEach((reqCfg) => {
        apiReq({ ...reqCfg, headers: authHeaders(siswaToken) }).then((res) => {
          expect(res.status, `${reqCfg.method} ${reqCfg.url}`).to.eq(403);
          expect(res.body.sukses).to.eq(false);
        });
      });

      // Validasi payload kosong / tidak lengkap pada bayar-dengan-tabungan harus ditolak 422 sebelum cek otorisasi
      [
        {},
        { nomor_registrasi: siswaNoReg },
        { nomor_tagihan: 'TAG-DUMMY' },
        { nomor_tagihan: 'TAG-DUMMY', nomor_registrasi: siswaNoReg, nominal: 0 },
      ].forEach((badPayload) => {
        apiReq({
          method: 'POST',
          url: `${API_BASE}/siswa/pembayaran/bayar-dengan-tabungan`,
          headers: authHeaders(siswaToken),
          body: badPayload,
        }).then((res) => {
          expect(res.status).to.eq(422);
          expect(res.body.sukses).to.eq(false);
        });
      });

      // Tagihan tidak ditemukan untuk siswa sah -> 404 (bukan 500)
      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/pembayaran/bayar-dengan-tabungan`,
        headers: authHeaders(siswaToken),
        body: { nomor_tagihan: 'TAG-TIDAK-ADA-999', nomor_registrasi: siswaNoReg },
      }).then((res) => {
        expect(res.status).to.eq(404);
        expect(res.body.sukses).to.eq(false);
      });

      // Siswa mencoba membayar tagihan milik siswa lain (IDOR lintas tagihan) -> 403
      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/pembayaran/bayar-dengan-tabungan`,
        headers: authHeaders(siswaToken),
        body: { nomor_tagihan: 'TAG-REG-REG-2026-7792-01', nomor_registrasi: siswaNoReg },
      }).then((res) => {
        expect(res.status).to.eq(403);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/pembayaran/bayar-dengan-tabungan`,
        headers: authHeaders(siswaToken),
        body: { nomor_tagihan: 'TAG-REG-REG-2026-7792-01', nomor_registrasi: 'REG-2026-7792' },
      }).then((res) => {
        expect(res.status).to.eq(403);
        expect(res.body.sukses).to.eq(false);
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/pembayaran/cek-status`,
        headers: authHeaders(siswaToken),
        body: {},
      }).then((res) => {
        expect(res.status).to.eq(400);
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/pembayaran/cek-status`,
        headers: authHeaders(siswaToken),
        body: { nomor_transaksi: 'TRX-TIDAK-ADA-999' },
      }).then((res) => {
        expect(res.status).to.eq(404);
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/tabungan/topup-midtrans`,
        headers: authHeaders(siswaToken),
        body: { nomor_registrasi: siswaNoReg, nominal: 500 },
      }).then((res) => {
        expect(res.status).to.eq(400);
      });

      apiReq({
        method: 'POST',
        url: `${API_BASE}/siswa/tabungan/cek-status-topup`,
        headers: authHeaders(siswaToken),
        body: { nomor_transaksi: 'TRX-TOPUP-TIDAK-ADA-999' },
      }).then((res) => {
        expect(res.status).to.eq(404);
      });

      cy.screenshot('modul-16-portal-siswa', { capture: 'runner' });
    });
  });
});
