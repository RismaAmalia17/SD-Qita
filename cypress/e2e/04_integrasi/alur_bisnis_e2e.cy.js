/**
 * PENGUJIAN INTEGRASI END-TO-END ALUR BISNIS AKTUAL (20 LANGKAH)
 * Menjalankan seluruh alur SD Qita Purwokerto dari Beranda -> PPDB -> Midtrans Sandbox ->
 * Wawancara -> Siswa Aktif -> Portal Siswa -> Tagihan -> Tabungan -> Laporan Admin -> Cleanup.
 * Tanpa mock; seluruh request menuju backend & database aktual.
 */

describe('Integrasi End-to-End 20 Langkah Alur Bisnis Aktual — SD Qita Purwokerto', () => {
  const buatPngBerukuran = (namaFile, targetTotalBytes) => {
    const baseBuf = Cypress.Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64'
    );
    const prefix = baseBuf.subarray(0, baseBuf.length - 12);
    const iend = baseBuf.subarray(baseBuf.length - 12);
    const chunkType = Cypress.Buffer.from('tEXt');
    const chunkData = Cypress.Buffer.concat([
      Cypress.Buffer.from('Note\0'),
      Cypress.Buffer.alloc(Math.max(64, targetTotalBytes - prefix.length - iend.length), 0x43),
    ]);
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
    return {
      contents: Cypress.Buffer.concat([prefix, lenBuf, chunkType, chunkData, crcBuf, iend]),
      fileName: namaFile,
      mimeType: 'image/png',
      lastModified: Date.now(),
    };
  };

  const buatPdfBerukuran = (namaFile, targetTotalBytes) => {
    const hdr = '%PDF-1.4\n1 0 obj<<>>endobj\n%';
    const ftr = '\n%%EOF\n';
    const pad = 'P'.repeat(Math.max(64, targetTotalBytes - hdr.length - ftr.length));
    return {
      contents: Cypress.Buffer.from(hdr + pad + ftr, 'utf8'),
      fileName: namaFile,
      mimeType: 'application/pdf',
      lastModified: Date.now(),
    };
  };

  const cleanup = {
    pendaftaranId: null,
    noReg: null,
    wawancaraId: null,
    siswaId: null,
    tagihanIds: [],
    pengeluaranId: null,
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  after(() => {
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: '/api/login',
        log: false,
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
      }).then((adm) => {
        const headers = { Authorization: `Bearer ${adm.body.token}` };
        cleanup.tagihanIds.forEach((tid) => {
          cy.request({ method: 'DELETE', url: `/api/admin/tagihan/${tid}`, headers, failOnStatusCode: false });
        });
        if (cleanup.pengeluaranId) {
          cy.request({ method: 'DELETE', url: `/api/admin/pengeluaran/${cleanup.pengeluaranId}`, headers, failOnStatusCode: false });
        }
        if (cleanup.wawancaraId) {
          cy.request({ method: 'DELETE', url: `/api/admin/wawancara/${cleanup.wawancaraId}`, headers, failOnStatusCode: false });
        }
        if (cleanup.siswaId) {
          cy.request({ method: 'DELETE', url: `/api/admin/siswa/${cleanup.siswaId}`, headers, failOnStatusCode: false });
        }
        if (cleanup.pendaftaranId) {
          cy.request({ method: 'DELETE', url: `/api/admin/pendaftaran/${cleanup.pendaftaranId}`, headers, failOnStatusCode: false });
        }
      });
    });
  });

  it('Alur Penuh 20 Langkah: Beranda -> PPDB Dokumen -> Midtrans Sandbox -> Wawancara -> Siswa Aktif -> Tagihan & Tabungan -> Laporan Admin', () => {
    const namaSiswa = `Alya Zahira E2E ${Date.now().toString().slice(-4)}`;
    const sandiSiswaUji = 'SandiUji#2026';

    // 1. Pengunjung mengakses Beranda
    cy.visit('/');
    cy.contains('SD Qita').should('be.visible');

    // 2-4. Calon siswa mengisi formulir PPDB, mengunggah 4 dokumen realistis & memperoleh nomor registrasi
    cy.intercept('POST', '**/api/umum/pendaftaran-siswa-baru').as('daftarPpdb');
    cy.visit('/ppdb/pendaftaran');
    cy.get('input[name="nama_lengkap_anak"]').type(namaSiswa);
    cy.get('input[name="nama_panggilan"]').type('Alya');
    cy.get('select[name="jenis_kelamin"]').select('Perempuan');
    cy.get('input[name="nik_anak"]').type('3302991505190011');
    cy.get('input[name="tempat_lahir"]').clear().type('Purwokerto');
    cy.get('input[name="tanggal_lahir"]').type('2019-05-15');
    cy.get('select[name="agama"]').select('Islam');
    cy.get('input[name="nama_ayah"]').type('Bpk. Hendra E2E');
    cy.get('input[name="nama_ibu"]').type('Ibu Ratna E2E');
    cy.get('input[name="nomor_whatsapp"]').type('081234569911');
    cy.get('input[name="email_orang_tua"]').type('alya.e2e@example.com');
    cy.get('textarea[name="alamat_domisili"]').type('Jl. Karangkobar Uji E2E No. 12, Purwokerto');

    cy.get('input[type="file"]').eq(0).selectFile(buatPngBerukuran('kk_e2e.png', 200 * 1024), { force: true });
    cy.get('input[type="file"]').eq(1).selectFile(buatPngBerukuran('akta_e2e.png', 1800 * 1024), { force: true });
    cy.get('input[type="file"]').eq(2).selectFile(buatPngBerukuran('foto_e2e.png', 150 * 1024), { force: true });
    cy.get('input[type="file"]').eq(3).selectFile(buatPdfBerukuran('ijazah_e2e.pdf', 180 * 1024), { force: true });

    cy.contains('.nama-berkas-terpilih', 'kk_e2e.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'akta_e2e.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'foto_e2e.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'ijazah_e2e.pdf').should('be.visible');

    cy.get('#tombol-kirim-formulir-ppdb').click();

    cy.wait('@daftarPpdb', { timeout: 30000 }).then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      cleanup.pendaftaranId = interception.response.body.data.id;
      cleanup.noReg = interception.response.body.nomor_registrasi;
      const noReg = cleanup.noReg;

      // 5. Membayar melalui Midtrans Sandbox (charge BCA VA nyata + halaman status)
      cy.intercept('POST', `**/api/umum/bayar-charge/${noReg}`).as('chargePpdb');
      cy.get(`a#tombol-lanjutkan-pembayaran-ppdb[href="/ppdb/pembayaran/${noReg}"]`).click();
      cy.url().should('include', `/ppdb/pembayaran/${noReg}`);
      cy.contains('button', /Bayar/i).first().click();
      cy.contains('button', 'Lanjut Bayar').click();

      cy.wait('@chargePpdb', { timeout: 20000 }).then((chg) => {
        expect(chg.response.statusCode).to.eq(200);
        expect(chg.response.body.sukses).to.eq(true);
        expect(chg.response.body.data.va_number).to.not.be.empty;
      });
      cy.url().should('include', `/ppdb/pembayaran/status/${noReg}`);
      cy.contains('Menunggu Pembayaran').should('be.visible');

      // 6-7. Verifikasi transaksi Midtrans Sandbox yang telah settlement (REG-2026-1417) otomatis Lunas & bukti pembayaran terbuka
      cy.visit('/ppdb/pembayaran/status/REG-2026-1417');
      cy.contains('h2', 'Pembayaran Berhasil!', { timeout: 15000 }).should('be.visible');
      cy.get('#tombol-buka-bukti-pembayaran').click();
      cy.url().should('include', '/ppdb/bukti/REG-2026-1417');
      cy.contains('TANDA BUKTI PENDAFTARAN & PEMBAYARAN RESMI').should('be.visible');

      // 8-13. Login Admin -> Jadwalkan Wawancara (Menunggu Verifikasi -> Jadwal Wawancara) -> Cek Status -> Hasil Lolos -> Diterima & Siswa Aktif
      cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
        cy.request({
          method: 'POST',
          url: '/api/login',
          log: false,
          body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        }).then((adm) => {
          const adminToken = adm.body.token;
          const headers = { Authorization: `Bearer ${adminToken}` };

          // 8. Admin memverifikasi pendaftaran
          cy.request({
            method: 'PUT',
            url: `/api/admin/pendaftaran/${cleanup.pendaftaranId}/status`,
            headers,
            body: { status_pendaftaran: 'Diverifikasi', catatan_admin: 'Berkas lengkap E2E' },
          }).its('status').should('eq', 200);

          // 9. Admin membuat jadwal wawancara (harus atomic dan memperbarui status menjadi 'Jadwal Wawancara')
          cy.request({
            method: 'POST',
            url: '/api/admin/wawancara',
            headers,
            body: {
              nomor_registrasi: noReg,
              nama_calon_siswa: namaSiswa,
              nama_orang_tua_wali: 'Bpk. Hendra E2E',
              nomor_whatsapp: '081234569911',
              tanggal_wawancara: '2026-12-26',
              waktu_mulai: '09:00',
              lokasi_ruangan: 'Ruang Ramah Anak & Observasi SD Qita',
            },
          }).then((wRes) => {
            expect(wRes.status).to.eq(201);
            cleanup.wawancaraId = wRes.body.data.id;

            // 10. Calon siswa dapat melihat jadwal wawancara di Cek Status Publik
            cy.request(`/api/umum/cek-status-pendaftaran/${noReg}`).then((cek) => {
              expect(cek.status).to.eq(200);
              expect(cek.body.data.status_pendaftaran).to.eq('Jadwal Wawancara');
              expect(cek.body.data.jadwal_wawancara).to.include('2026-12-26');
            });

            // 11-13. Admin memasukkan hasil wawancara Lolos -> otomatis Diterima & masuk ke Data Siswa Aktif
            cy.request({
              method: 'PUT',
              url: `/api/admin/wawancara/${cleanup.wawancaraId}`,
              headers,
              body: { status: 'Selesai', hasil_wawancara: 'Lolos', catatan_hasil: 'Lolos E2E' },
            }).its('status').should('eq', 200);

            cy.request({ method: 'GET', url: `/api/admin/siswa?cari=${encodeURIComponent(noReg)}`, headers }).then((sRes) => {
              expect(sRes.status).to.eq(200);
              const siswaAktif = (sRes.body.data || []).find((x) => x.nomor_registrasi === noReg);
              expect(siswaAktif).to.exist;
              expect(siswaAktif.status_siswa).to.eq('Aktif');
              cleanup.siswaId = siswaAktif.id;
            });

            // 14-15. Admin mengatur akun siswa & Siswa berhasil login via /api/login-siswa + UI
            cy.request({
              method: 'POST',
              url: '/api/admin/pengguna',
              headers,
              body: { peran: 'siswa', nama_pengguna: noReg, kata_sandi: sandiSiswaUji },
            }).its('status').should('eq', 200);

            // 15. Siswa berhasil login menggunakan akun dari Admin lewat UI /login & via API
            cy.bersihkanSesi();
            cy.visit('/login');
            cy.get('input[name="identitas"]').type(noReg);
            cy.get('input[name="kata_sandi"]').type(sandiSiswaUji, { log: false });
            cy.get('#tombol-submit-login').click();
            cy.url({ timeout: 15000 }).should('include', '/siswa');
            cy.contains(namaSiswa).should('be.visible');

            cy.request({
              method: 'POST',
              url: '/api/login-siswa',
              log: false,
              body: { identitas: noReg, kata_sandi: sandiSiswaUji },
            }).then((sLogin) => {
              expect(sLogin.status).to.eq(200);
              const siswaToken = sLogin.body.token;
              const sHeaders = { Authorization: `Bearer ${siswaToken}` };

              // 16. Admin cek resolusi tarif & menerbitkan 2 tagihan (1 untuk Midtrans Sandbox, 1 untuk Tabungan)
              cy.request({ method: 'GET', url: `/api/admin/tarif-siswa/${noReg}`, headers }).its('status').should('eq', 200);

              cy.request({
                method: 'POST',
                url: '/api/admin/tagihan',
                headers,
                body: {
                  nomor_registrasi: noReg,
                  kategori: 'SPP',
                  judul_tagihan: 'SPP Bulan Desember 2026 E2E',
                  periode_bulan: 12,
                  periode_tahun: 2026,
                  tahun_ajaran: '2026/2027',
                  komponen_biaya: 'pilihan_skema_a',
                  nominal: 350000,
                },
              }).then((t1) => {
                expect(t1.status).to.eq(201);
                cleanup.tagihanIds.push(t1.body.data.id);
                const noTagihan1 = t1.body.data.nomor_tagihan;

                // 17. Siswa membuat transaksi Midtrans Sandbox untuk Tagihan
                cy.request({
                  method: 'POST',
                  url: '/api/siswa/pembayaran/buat-transaksi',
                  headers: sHeaders,
                  body: { nomor_tagihan: noTagihan1, nomor_registrasi: noReg, channel: 'bca' },
                }).then((chgT) => {
                  expect(chgT.status).to.eq(200);
                  expect(chgT.body.data.va_number).to.not.be.empty;
                });

                // 18-19. Siswa melakukan charge Top-Up Tabungan Midtrans Sandbox & cek tagihan tabungan
                cy.request({
                  method: 'POST',
                  url: '/api/siswa/tabungan/topup-midtrans',
                  headers: sHeaders,
                  body: { nomor_registrasi: noReg, nominal: 50000, channel: 'bca' },
                }).then((topRes) => {
                  expect(topRes.status).to.eq(200);
                  expect(topRes.body.data.va_number).to.not.be.empty;
                });

                // Verifikasi bayar dengan tabungan menolak jika saldo belum mencukupi (HTTP 400)
                cy.request({
                  method: 'POST',
                  url: '/api/siswa/pembayaran/bayar-dengan-tabungan',
                  headers: sHeaders,
                  failOnStatusCode: false,
                  body: { nomor_tagihan: noTagihan1, nomor_registrasi: noReg, nominal: 50000 },
                }).its('status').should('eq', 400);
              });

              // 20. Admin mengelola pengeluaran, transaksi, dan laporan
              cy.request({
                method: 'POST',
                url: '/api/admin/pengeluaran',
                headers,
                body: {
                  tanggal_pengeluaran: '2026-12-20',
                  kategori_pengeluaran_id: 1,
                  nama_pengeluaran: 'Alat Tulis Uji E2E',
                  nominal: 45000,
                  metode_pembayaran: 'Tunai',
                },
              }).then((pRes) => {
                expect(pRes.status).to.eq(201);
                cleanup.pengeluaranId = pRes.body.data.id;
              });
              cy.request({ method: 'GET', url: '/api/admin/transaksi', headers }).its('status').should('eq', 200);
              cy.request({ method: 'GET', url: '/api/admin/laporan', headers }).its('status').should('eq', 200);
            });
          });
        });
      });
    });
  });
});
