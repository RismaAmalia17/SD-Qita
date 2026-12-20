describe('Pengujian Modul Pengelolaan Pengeluaran (Admin) — Website SD Qita Purwokerto', () => {
  const API_BASE = 'http://127.0.0.1:5000/api';

  // PNG 1x1 pixel valid untuk simulasi nota/kuitansi tanpa data pribadi
  const PNG_VALID_BASE64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

  const buatBufferPdfValid = () =>
    Cypress.Buffer.from(
      '%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \ntrailer<< /Size 4 /Root 1 0 R >>\nstartxref\n182\n%%EOF',
      'utf8'
    );

  const loginAdmin = () => {
    return cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      return cy.request({
        method: 'POST',
        url: `${API_BASE}/auth/login`,
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        return res.body;
      });
    });
  };

  const bukaHalamanPengeluaran = (authData) => {
    cy.visit('/admin/pengeluaran', {
      timeout: 90000,
      onBeforeLoad(win) {
        win.localStorage.setItem('sd_qita_token', authData.token);
        win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
      },
    });
  };

  const pasangInterceptUtama = () => {
    cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\/ringkasan(\?.*)?$/ }).as('getRingkasan');
    cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran(\?.*)?$/ }).as('getDaftar');
    cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran-kategori$/ }).as('getKategori');
  };

  const bukaDanTungguPengeluaran = (authData) => {
    pasangInterceptUtama();
    bukaHalamanPengeluaran(authData);
    return cy.wait(['@getRingkasan', '@getDaftar', '@getKategori'], { timeout: 25000 });
  };

  const arsipkanPengeluaranApi = (token, id) => {
    if (!id) return;
    cy.request({
      method: 'DELETE',
      url: `${API_BASE}/admin/pengeluaran/${id}`,
      headers: { Authorization: `Bearer ${token}` },
      failOnStatusCode: false,
    });
  };

  const buatPengeluaranTerisolasiApi = (token, overrides = {}) => {
    const today = new Date().toISOString().slice(0, 10);
    return cy.request({
      method: 'POST',
      url: `${API_BASE}/admin/pengeluaran`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        tanggal_pengeluaran: overrides.tanggal_pengeluaran || today,
        kategori_pengeluaran_id: overrides.kategori_pengeluaran_id || 1,
        nama_pengeluaran: overrides.nama_pengeluaran || 'Pengadaan Alat Tulis Kantor Sekolah',
        deskripsi: overrides.deskripsi || 'Pembelian perlengkapan administrasi ruang tata usaha.',
        nominal: overrides.nominal || 125000,
        penerima_vendor: overrides.penerima_vendor || 'Toko Buku Merdeka Purwokerto',
        metode_pembayaran: overrides.metode_pembayaran || 'Tunai',
      },
    }).then((res) => {
      expect(res.status).to.eq(201);
      return res.body.data;
    });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('A & C. Dashboard Ringkasan Keuangan & Daftar Pengeluaran (Data DB Aktual) serta tombol Segarkan', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginAdmin().then((authData) => {
      bukaDanTungguPengeluaran(authData).then(([interRing, interDaftar, interKat]) => {
        cy.url().should('include', '/admin/pengeluaran');
        cy.contains('.sd-admin-card-title', 'Laporan Pengeluaran').should('be.visible');
        cy.contains('.sd-admin-card-title', 'Riwayat Pengeluaran Sekolah').should('be.visible');

        expect(interRing.response.statusCode).to.eq(200);
        const r = interRing.response.body.data.ringkasan;

        cy.get('.sd-admin-stat-grid .sd-admin-stat-card').should('have.length', 3);
        cy.contains('.sd-admin-stat-card', 'Total Pemasukan')
          .should('contain.text', 'Rp')
          .and('contain.text', new Intl.NumberFormat('id-ID').format(r.total_pemasukan));
        cy.contains('.sd-admin-stat-card', 'Total Pengeluaran')
          .should('contain.text', 'Rp')
          .and('contain.text', new Intl.NumberFormat('id-ID').format(r.total_pengeluaran));
        cy.contains('.sd-admin-stat-card', 'Selisih Pemasukan & Pengeluaran')
          .should('contain.text', 'Rp');

        expect(interDaftar.response.statusCode).to.eq(200);
        const rows = interDaftar.response.body.data || [];
        const pag = interDaftar.response.body.pagination;

        cy.contains('.sd-admin-card-subtitle', `Total ${pag.total} transaksi ditemukan`).should('be.visible');

        // Verifikasi seluruh header kolom tabel pengeluaran (9 kolom)
        cy.get('.sd-admin-table thead').within(() => {
          ['No', 'Tanggal', 'Nama Pengeluaran', 'Kategori', 'Penerima / Vendor', 'Nominal', 'Metode', 'Bukti', 'Aksi'].forEach((kol) => {
            cy.contains('th', kol).should('be.visible');
          });
        });

        expect(rows.length).to.be.greaterThan(0);
        cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
        cy.get('.sd-admin-table tbody tr').first().within(() => {
          cy.contains(rows[0].nama_pengeluaran).should('be.visible');
          cy.contains(rows[0].kode_pengeluaran).should('be.visible');
          cy.contains(rows[0].kategori.nama_kategori).should('be.visible');
          cy.contains(new Intl.NumberFormat('id-ID').format(rows[0].nominal)).should('be.visible');
        });

        expect(interKat.response.statusCode).to.eq(200);
      });

      // Verifikasi modul grafik tidak tersedia pada /admin/pengeluaran (N/A)
      cy.get('canvas, .recharts-wrapper').should('not.exist');

      // Uji tombol Segarkan
      cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\/ringkasan(\?.*)?$/ }).as('refreshRingkasan');
      cy.contains('button', 'Segarkan').should('be.visible').click();
      cy.wait('@refreshRingkasan').its('response.statusCode').should('eq', 200);
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('D. Tambah Pengeluaran: validasi wajib, nominal 0/huruf/negatif, simpan data valid & persistensi setelah reload', () => {
    loginAdmin().then((authData) => {
      let createdId = null;

      bukaDanTungguPengeluaran(authData);

      // Buka modal Tambah Pengeluaran
      cy.contains('button', 'Tambah Pengeluaran').click();
      cy.get('.sd-admin-modal').should('be.visible').within(() => {
        cy.contains('.sd-admin-modal-title', 'Tambah Pengeluaran Baru').should('be.visible');

        // 1. Validasi field wajib kosong (HTML5 required mencegah pengiriman ke API)
        cy.contains('button', 'Simpan Pengeluaran').click();
        cy.get('input[placeholder*="Kertas HVS"]:invalid').should('have.length', 1);

        // 2. Uji input nominal 0 ditolak validasi JS (pastikan kategori terisi agar submit mencapai JS validation)
        cy.get('select').eq(0).select('ATK dan Administrasi');
        cy.get('input[placeholder*="Kertas HVS"]').type('Pengadaan Buku Pelajaran');
        cy.get('input[inputmode="numeric"]').type('0');
        cy.contains('button', 'Simpan Pengeluaran').click();
      });
      cy.contains('Nominal pengeluaran harus lebih besar dari Rp 0.').should('be.visible');

      // 3. Uji input huruf diabaikan oleh sanitizer UI (tetap kosong) & tanda minus dibersihkan
      cy.get('.sd-admin-modal').within(() => {
        cy.get('input[inputmode="numeric"]').clear().type('abc');
        cy.get('input[inputmode="numeric"]').should('have.value', '');

        cy.get('input[inputmode="numeric"]').type('-150000');
        cy.get('input[inputmode="numeric"]').should('have.value', '150.000');
      });

      // 4. Verifikasi langsung validasi backend terhadap nominal tidak valid (huruf)
      cy.request({
        method: 'POST',
        url: `${API_BASE}/admin/pengeluaran`,
        headers: { Authorization: `Bearer ${authData.token}` },
        failOnStatusCode: false,
        body: {
          tanggal_pengeluaran: new Date().toISOString().slice(0, 10),
          kategori_pengeluaran_id: 1,
          nama_pengeluaran: 'Pembelian Kertas Administrasi',
          nominal: 'abc',
        },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.sukses).to.eq(false);
      });

      // 5. Simpan pengeluaran baru yang valid dan realistis
      const today = new Date().toISOString().slice(0, 10);
      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran$/ }).as('tambahPengeluaran');

      cy.get('.sd-admin-modal').within(() => {
        cy.get('input[type="date"]').clear().type(today);
        cy.get('select').eq(0).select('ATK dan Administrasi');
        cy.get('input[placeholder*="Kertas HVS"]').clear().type('Pembelian Alat Tulis Kantor Administrasi');
        cy.get('input[inputmode="numeric"]').clear().type('150000');
        cy.contains('Rp 150.000').should('be.visible');
        cy.get('select').eq(1).select('Transfer Bank');
        cy.get('input[placeholder*="Toko ATK"]').clear().type('Toko Buku Merdeka Purwokerto');
        cy.get('textarea').clear().type('Pengadaan kertas HVS A4, spidol papan tulis, dan map arsip tata usaha.');
        cy.contains('button', 'Simpan Pengeluaran').click();
      });

      cy.wait('@tambahPengeluaran').then((interception) => {
        expect(interception.response.statusCode).to.eq(201);
        expect(interception.response.body.sukses).to.eq(true);
        createdId = interception.response.body.data.id;
        cy.log(`ID Pengeluaran D dibuat: ${createdId}`);
      });

      cy.contains('Data pengeluaran berhasil dicatat.').should('be.visible');
      cy.get('.sd-admin-modal').should('not.exist');
      cy.contains('.sd-admin-table tbody tr', 'Pembelian Alat Tulis Kantor Administrasi').within(() => {
        cy.contains('ATK dan Administrasi').should('be.visible');
        cy.contains('Toko Buku Merdeka Purwokerto').should('be.visible');
        cy.contains('Rp 150.000').should('be.visible');
        cy.contains('Transfer Bank').should('be.visible');
      });

      // Pastikan tersimpan persisten setelah reload lalu bersihkan
      pasangInterceptUtama();
      cy.reload();
      cy.wait(['@getRingkasan', '@getDaftar', '@getKategori'], { timeout: 25000 });
      cy.contains('.sd-admin-table tbody tr', 'Pembelian Alat Tulis Kantor Administrasi')
        .should('be.visible')
        .then(() => {
          arsipkanPengeluaranApi(authData.token, createdId);
        });
    });
  });

  it('E, G & H. Upload Bukti (PNG & PDF valid, tolak format & ukuran > 5MB), Detail & Melihat Bukti Pengeluaran', () => {
    loginAdmin().then((authData) => {
      const createdIds = [];

      bukaDanTungguPengeluaran(authData);

      // 1. Cek baris DB tanpa bukti menampilkan "-" dan modal detail aman dibuka
      cy.get('.sd-admin-table tbody tr').then(($rows) => {
        const rowTanpaBukti = [...$rows].find((tr) => tr.querySelectorAll('td')[7]?.innerText.trim() === '-');
        if (rowTanpaBukti) {
          cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\/\d+$/ }).as('detailTanpaBukti');
          cy.wrap(rowTanpaBukti).find('button[title="Detail"]').click();
          cy.wait('@detailTanpaBukti');
          cy.get('.sd-admin-modal').should('be.visible').and('contain.text', 'Detail Pengeluaran');
          cy.contains('Bukti Pengeluaran').should('not.exist');
          cy.contains('.sd-admin-modal button', 'Tutup').click();
          cy.get('.sd-admin-modal').should('not.exist');
        }
      });

      // 2. Uji upload format file tidak diizinkan (.txt) ditolak backend
      cy.contains('button', 'Tambah Pengeluaran').click();
      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran$/ }).as('uploadInvalidFormat');
      cy.get('.sd-admin-modal').within(() => {
        cy.get('select').eq(0).select('ATK dan Administrasi');
        cy.get('input[placeholder*="Kertas HVS"]').type('Pengadaan Bahan Praktik IPA');
        cy.get('input[inputmode="numeric"]').type('90000');
        cy.get('input[type="file"]').selectFile(
          {
            contents: Cypress.Buffer.from('catatan teks bukan bukti', 'utf8'),
            fileName: 'catatan_kuitansi.txt',
            mimeType: 'text/plain',
          },
          { force: true }
        );
        cy.contains('button', 'Simpan Pengeluaran').click();
      });
      cy.wait('@uploadInvalidFormat').then((interception) => {
        expect(interception.response.statusCode).to.eq(422);
      });
      cy.contains('Bukti harus berupa gambar (JPG, PNG, WEBP) atau PDF.').should('be.visible');

      // 3. Uji upload ukuran file melebihi batas (> 5 MB) ditolak backend
      const pngHeader = Cypress.Buffer.from(PNG_VALID_BASE64, 'base64');
      const over5MbBuffer = Cypress.Buffer.concat([
        pngHeader,
        Cypress.Buffer.alloc(5 * 1024 * 1024 + 4096, 0),
      ]);
      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran$/ }).as('uploadOversize');
      cy.get('.sd-admin-modal').within(() => {
        cy.get('input[type="file"]').selectFile(
          {
            contents: over5MbBuffer,
            fileName: 'nota_resolusi_besar.png',
            mimeType: 'image/png',
          },
          { force: true }
        );
        cy.contains('button', 'Simpan Pengeluaran').click();
      });
      cy.wait('@uploadOversize', { timeout: 25000 }).then((interception) => {
        expect(interception.response.statusCode).to.eq(422);
      });
      cy.contains('Ukuran file bukti maksimal 5 MB.').should('be.visible');

      // 4. Upload PNG valid & lihat detail serta preview gambar bukti
      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran$/ }).as('uploadPngValid');
      cy.get('.sd-admin-modal').within(() => {
        cy.get('select').eq(0).select('Kebersihan');
        cy.get('input[placeholder*="Kertas HVS"]').clear().type('Pembelian Perlengkapan Kebersihan Kelas');
        cy.get('input[inputmode="numeric"]').clear().type('85000');
        cy.get('input[placeholder*="Toko ATK"]').clear().type('Koperasi Sekolah Sejahtera');
        cy.get('textarea').clear().type('Pembelian sabun cuci tangan, cairan pel lantai, dan tisu kelas.');
        cy.get('input[type="file"]').selectFile(
          {
            contents: pngHeader,
            fileName: 'nota_perlengkapan_kebersihan.png',
            mimeType: 'image/png',
          },
          { force: true }
        );
        cy.contains('button', 'Simpan Pengeluaran').click();
      });

      cy.wait('@uploadPngValid').then((interception) => {
        expect(interception.response.statusCode).to.eq(201);
        const pngId = interception.response.body.data.id;
        createdIds.push(pngId);
        cy.log(`ID Pengeluaran Bukti PNG: ${pngId}`);

        cy.intercept('GET', `**/api/admin/pengeluaran/${pngId}`).as('detailPng');
        cy.intercept('GET', `**/api/admin/pengeluaran/${pngId}/bukti`).as('buktiPng');

        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan Kebersihan Kelas')
          .find('button[title="Lihat Bukti"]')
          .click();

        cy.wait('@detailPng').its('response.statusCode').should('eq', 200);
        cy.wait('@buktiPng').then((bRes) => {
          expect(bRes.response.statusCode).to.eq(200);
        });

        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('Pembelian Perlengkapan Kebersihan Kelas').should('be.visible');
          cy.contains('Rp 85.000').should('be.visible');
          cy.contains('Koperasi Sekolah Sejahtera').should('be.visible');
          cy.contains('nota_perlengkapan_kebersihan.png').should('be.visible');
          cy.get('img[alt="Bukti Pengeluaran"]')
            .should('be.visible')
            .and(($img) => {
              expect($img[0].complete).to.eq(true);
              expect($img[0].naturalWidth).to.be.greaterThan(0);
            });
          cy.contains('button', 'Tutup').click();
        });

        // Simulasi file bukti gagal diakses (404) ditangani pesan error yang sesuai
        cy.intercept('GET', `**/api/admin/pengeluaran/${pngId}/bukti`, {
          statusCode: 404,
          body: { sukses: false, pesan: 'File bukti tidak ditemukan di penyimpanan.' },
        }).as('buktiMissing');
        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan Kebersihan Kelas')
          .find('button[title="Lihat Bukti"]')
          .click();
        cy.wait('@buktiMissing');
        cy.get('.sd-admin-modal').should('contain.text', 'Bukti tidak dapat dimuat.');
        cy.contains('.sd-admin-modal button', 'Tutup').click();
      });

      // 5. Upload PDF valid & verifikasi tautan Buka Dokumen PDF
      cy.contains('button', 'Tambah Pengeluaran').click();
      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran$/ }).as('uploadPdfValid');
      cy.get('.sd-admin-modal').within(() => {
        cy.get('select').eq(0).select('Pemeliharaan dan Perbaikan');
        cy.get('input[placeholder*="Kertas HVS"]').type('Biaya Perawatan Taman Sekolah');
        cy.get('input[inputmode="numeric"]').type('220000');
        cy.get('input[type="file"]').selectFile(
          {
            contents: buatBufferPdfValid(),
            fileName: 'kuitansi_perawatan_taman.pdf',
            mimeType: 'application/pdf',
          },
          { force: true }
        );
        cy.contains('button', 'Simpan Pengeluaran').click();
      });

      cy.wait('@uploadPdfValid').then((interception) => {
        expect(interception.response.statusCode).to.eq(201);
        const pdfId = interception.response.body.data.id;
        createdIds.push(pdfId);
        cy.log(`ID Pengeluaran Bukti PDF: ${pdfId}`);

        cy.intercept('GET', `**/api/admin/pengeluaran/${pdfId}/bukti`).as('buktiPdf');
        cy.contains('.sd-admin-table tbody tr', 'Biaya Perawatan Taman Sekolah')
          .find('button[title="Detail"]')
          .click();
        cy.wait('@buktiPdf').its('response.statusCode').should('eq', 200);
        cy.get('.sd-admin-modal').within(() => {
          cy.contains('kuitansi_perawatan_taman.pdf').should('be.visible');
          cy.contains('a', 'Buka Dokumen PDF')
            .should('be.visible')
            .and('have.attr', 'href')
            .and('match', /^blob:/);
          cy.contains('button', 'Tutup').click();
        });
      }).then(() => {
        createdIds.forEach((id) => arsipkanPengeluaranApi(authData.token, id));
      });
    });
  });

  it('F. Edit Pengeluaran: pre-fill data lama, ubah deskripsi/kategori/nominal/bukti & persistensi setelah reload', () => {
    loginAdmin().then((authData) => {
      buatPengeluaranTerisolasiApi(authData.token, {
        nama_pengeluaran: 'Pemeliharaan AC Ruang Guru',
        nominal: 180000,
        penerima_vendor: 'CV Sejuk Mandiri',
      }).then((created) => {
        cy.log(`ID Pengeluaran F dibuat: ${created.id}`);
        bukaDanTungguPengeluaran(authData);

        cy.contains('.sd-admin-table tbody tr', 'Pemeliharaan AC Ruang Guru')
          .find('button[title="Edit"]')
          .click();

        cy.intercept('POST', `**/api/admin/pengeluaran/${created.id}`).as('updatePengeluaran');
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('.sd-admin-modal-title', 'Edit Catatan Pengeluaran').should('be.visible');
          cy.get('input[placeholder*="Kertas HVS"]').should('have.value', 'Pemeliharaan AC Ruang Guru');
          cy.get('input[inputmode="numeric"]').should('have.value', '180.000');

          cy.get('select').eq(0).select('Pemeliharaan dan Perbaikan');
          cy.get('input[placeholder*="Kertas HVS"]').clear().type('Pemeliharaan AC dan Kipas Ruang Guru');
          cy.get('input[inputmode="numeric"]').clear().type('240000');
          cy.get('select').eq(1).select('QRIS');
          cy.get('input[placeholder*="Toko ATK"]').clear().type('CV Cahaya Teknik Purwokerto');
          cy.get('textarea').clear().type('Servis rutin unit pendingin ruang guru semester ganjil.');
          cy.get('input[type="file"]').selectFile(
            {
              contents: Cypress.Buffer.from(PNG_VALID_BASE64, 'base64'),
              fileName: 'nota_servis_ac.png',
              mimeType: 'image/png',
            },
            { force: true }
          );
          cy.contains('button', 'Simpan Perubahan').click();
        });

      cy.wait('@updatePengeluaran').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.sukses).to.eq(true);
      });
      cy.contains('Data pengeluaran berhasil diperbarui.').should('be.visible');
      cy.contains('.sd-admin-table tbody tr', 'Pemeliharaan AC dan Kipas Ruang Guru').should('be.visible');

      // Verifikasi perubahan tetap tersimpan setelah reload
      pasangInterceptUtama();
      cy.reload();
      cy.wait(['@getRingkasan', '@getDaftar', '@getKategori'], { timeout: 30000 });
      cy.contains('.sd-admin-table tbody tr', 'Pemeliharaan AC dan Kipas Ruang Guru', { timeout: 20000 }).within(() => {
          cy.contains('Pemeliharaan dan Perbaikan').should('be.visible');
          cy.contains('Rp 240.000').should('be.visible');
          cy.contains('CV Cahaya Teknik Purwokerto').should('be.visible');
          cy.contains('QRIS').should('be.visible');
          cy.get('button[title="Lihat Bukti"]').should('be.visible');
        });

        arsipkanPengeluaranApi(authData.token, created.id);
      });
    });
  });

  it('I. Arsip Pengeluaran (Soft Delete): batalkan tidak mengubah data & konfirmasi mengarsipkan data', () => {
    loginAdmin().then((authData) => {
      buatPengeluaranTerisolasiApi(authData.token, {
        nama_pengeluaran: 'Pembelian Perlengkapan P3K UKS',
        nominal: 95000,
      }).then((created) => {
        cy.log(`ID Pengeluaran I dibuat: ${created.id}`);
        bukaDanTungguPengeluaran(authData);

        // 1. Batalkan pengarsipan tidak mengubah data
        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan P3K UKS')
          .find('button[title="Arsipkan / Hapus"]')
          .click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('Konfirmasi Arsipkan Pengeluaran').should('be.visible');
          cy.contains('Pembelian Perlengkapan P3K UKS').should('be.visible');
          cy.contains('button', 'Batal').click();
        });
        cy.get('.sd-admin-modal').should('not.exist');
        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan P3K UKS').should('be.visible');

        // 2. Konfirmasi arsipkan memanggil DELETE (soft delete)
        cy.intercept('DELETE', `**/api/admin/pengeluaran/${created.id}`).as('arsipPengeluaran');
        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan P3K UKS')
          .find('button[title="Arsipkan / Hapus"]')
          .click();
        cy.get('.sd-admin-modal').within(() => {
          cy.contains('button', 'Ya, Arsipkan').click();
        });

        cy.wait('@arsipPengeluaran').then((interception) => {
          expect(interception.response.statusCode).to.eq(200);
          expect(interception.response.body.sukses).to.eq(true);
        });
        cy.contains('Catatan pengeluaran berhasil diarsipkan (soft delete).').should('be.visible');
        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan P3K UKS').should('not.exist');

        pasangInterceptUtama();
        cy.reload();
        cy.wait(['@getRingkasan', '@getDaftar', '@getKategori'], { timeout: 25000 });
        cy.contains('.sd-admin-table tbody tr', 'Pembelian Perlengkapan P3K UKS').should('not.exist');
      });
    });
  });

  it('J. Pengelolaan Kategori: tambah, validasi duplikat/kosong, edit nama, nonaktifkan/aktifkan & transaksi terkait tetap utuh', () => {
    loginAdmin().then((authData) => {
      const namaKategoriUnik = `Perlengkapan Perpustakaan ${Date.now().toString().slice(-4)}`;
      const namaKategoriEdit = `${namaKategoriUnik} Sekolah`;
      let katId = null;
      let trxTerkaitId = null;

      bukaDanTungguPengeluaran(authData);

      cy.contains('button', 'Kelola Kategori').click();
      cy.get('.sd-admin-modal').should('be.visible').within(() => {
        cy.contains('.sd-admin-modal-title', 'Master Kategori Pengeluaran').should('be.visible');

        // 1. Validasi kategori kosong
        cy.contains('button', 'Tambah').click();
        cy.get('input[placeholder*="Tambah nama kategori baru"]:invalid').should('have.length', 1);
      });

      // 2. Validasi kategori duplikat ditolak backend
      cy.intercept('POST', '**/api/admin/pengeluaran-kategori').as('tambahKatDuplikat');
      cy.get('.sd-admin-modal').within(() => {
        cy.get('input[placeholder*="Tambah nama kategori baru"]').type('ATK dan Administrasi');
        cy.contains('button', 'Tambah').click();
      });
      cy.wait('@tambahKatDuplikat').its('response.statusCode').should('eq', 422);
      cy.contains('Nama kategori tersebut sudah terdaftar.').should('be.visible');

      // 3. Tambah kategori baru
      cy.intercept('POST', '**/api/admin/pengeluaran-kategori').as('tambahKatBaru');
      cy.get('.sd-admin-modal').within(() => {
        cy.get('input[placeholder*="Tambah nama kategori baru"]').clear().type(namaKategoriUnik);
        cy.contains('button', 'Tambah').click();
      });
      cy.wait('@tambahKatBaru').then((interception) => {
        expect(interception.response.statusCode).to.eq(201);
        expect(interception.response.body.pesan).to.eq('Kategori pengeluaran berhasil ditambahkan.');
        katId = interception.response.body.data.id;
        cy.log(`ID Kategori J dibuat: ${katId}`);
      });

      cy.contains('Kategori pengeluaran berhasil ditambahkan.').should('be.visible');
      cy.get('.sd-admin-modal').should('contain.text', namaKategoriUnik);

      // Buat 1 pengeluaran terisolasi pada kategori baru agar dampak penonaktifan kategori teruji aman
      cy.then(() => {
        return buatPengeluaranTerisolasiApi(authData.token, {
          kategori_pengeluaran_id: katId,
          nama_pengeluaran: 'Pengadaan Rak Buku Bacaan Siswa',
          nominal: 310000,
        }).then((trx) => {
          trxTerkaitId = trx.id;
          cy.log(`ID Pengeluaran Terkait Kategori J: ${trxTerkaitId}`);
        });
      });

      // Satu alias PUT untuk seluruh pembaruan kategori (edit nama, nonaktifkan, aktifkan)
      cy.intercept('PUT', '**/api/admin/pengeluaran-kategori/*').as('simpanKategori');

      // 4. Edit nama kategori
      cy.get('.sd-admin-modal').within(() => {
        cy.contains('div', namaKategoriUnik)
          .closest('div[style*="justify-content: space-between"]')
          .contains('button', 'Edit')
          .click();
        cy.get(`input[value="${namaKategoriUnik}"]`).clear().type(namaKategoriEdit);
        cy.contains('button', 'Simpan').click();
      });
      cy.wait('@simpanKategori').its('response.statusCode').should('eq', 200);
      cy.contains('Kategori pengeluaran berhasil diperbarui.').should('be.visible');
      cy.get('.sd-admin-modal').should('contain.text', namaKategoriEdit);

      // Reload & verifikasi transaksi terkait tidak rusak ketika kategori dinonaktifkan
      pasangInterceptUtama();
      cy.reload();
      cy.wait(['@getRingkasan', '@getDaftar', '@getKategori'], { timeout: 25000 });
      cy.contains('.sd-admin-table tbody tr', 'Pengadaan Rak Buku Bacaan Siswa')
        .should('contain.text', namaKategoriEdit);

      cy.contains('button', 'Kelola Kategori').click();
      cy.get('.sd-admin-modal').within(() => {
        cy.contains('div', namaKategoriEdit)
          .closest('div[style*="justify-content: space-between"]')
          .within(() => {
            cy.contains('(1 transaksi)').should('be.visible');
            cy.contains('button', 'Nonaktifkan').click();
          });
      });
      cy.wait('@simpanKategori').then((res) => {
        expect(res.response.statusCode).to.eq(200);
        expect(res.response.body.data.status_aktif).to.eq(false);
      });

      pasangInterceptUtama();
      cy.reload();
      cy.wait(['@getRingkasan', '@getDaftar', '@getKategori'], { timeout: 25000 });
      cy.contains('.sd-admin-table tbody tr', 'Pengadaan Rak Buku Bacaan Siswa')
        .should('contain.text', namaKategoriEdit);

      cy.contains('button', 'Kelola Kategori').click();
      cy.get('.sd-admin-modal').within(() => {
        cy.contains('div', namaKategoriEdit)
          .closest('div[style*="justify-content: space-between"]')
          .within(() => {
            cy.contains('button', 'Aktifkan').should('be.visible').click();
          });
      });
      cy.wait('@simpanKategori').then((res) => {
        expect(res.response.statusCode).to.eq(200);
        expect(res.response.body.data.status_aktif).to.eq(true);
        cy.get('.sd-admin-modal button.sd-admin-toggle-sidebar-btn').click();
        arsipkanPengeluaranApi(authData.token, trxTerkaitId);
      });
    });
  });

  it('K. Filter Periode, Kategori, Pencarian & Urutan pada Toolbar Utama serta Modal Laporan', () => {
    loginAdmin().then((authData) => {
      buatPengeluaranTerisolasiApi(authData.token, {
        tanggal_pengeluaran: '2026-11-10',
        kategori_pengeluaran_id: 4, // Kebersihan
        nama_pengeluaran: 'Pengadaan Sapu Lantai November',
        nominal: 75000,
      }).then((created) => {
        cy.log(`ID Pengeluaran K dibuat: ${created.id}`);
        bukaDanTungguPengeluaran(authData);

        // 1. Filter bulan November 2026
        cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\?.*bulan=11.*tahun=2026/ }).as('filterNov');
        cy.get('.sd-admin-filter-group select').eq(1).select('November');
        cy.get('.sd-admin-filter-group select').eq(2).select('2026');
        cy.wait('@filterNov', { timeout: 25000 }).then((res) => {
          const rows = res.response.body.data || [];
          expect(rows.some((r) => r.id === created.id)).to.eq(true);
        });
        cy.contains('.sd-admin-table tbody tr', 'Pengadaan Sapu Lantai November').should('be.visible');

        // 2. Uji periode tanpa transaksi (Januari 2025)
        cy.get('.sd-admin-filter-group select').eq(1).select('Semua Bulan');
        cy.get('.sd-admin-filter-group select').eq(2).select('Semua Tahun');
        cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\?.*tanggal_mulai=2025-01-01.*tanggal_akhir=2025-01-31/ }).as('filterKosong');
        cy.get('input[title="Dari tanggal"]').clear().type('2025-01-01');
        cy.get('input[title="Sampai tanggal"]').clear().type('2025-01-31');
        cy.wait('@filterKosong', { timeout: 25000 }).its('response.body.data').should('have.length', 0);
        cy.contains('Belum ada catatan pengeluaran yang sesuai filter.').should('be.visible');

        // 3. Uji tanggal awal setelah tanggal akhir (graceful 0 hasil, tidak crash)
        cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\?.*tanggal_mulai=2026-12-20.*tanggal_akhir=2026-11-01/ }).as('filterTerbalik');
        cy.get('input[title="Dari tanggal"]').clear().type('2026-12-20');
        cy.get('input[title="Sampai tanggal"]').clear().type('2026-11-01');
        cy.wait('@filterTerbalik', { timeout: 25000 }).its('response.statusCode').should('eq', 200);
        cy.contains('Belum ada catatan pengeluaran yang sesuai filter.').should('be.visible');

        // 4. Filter rentang valid mengembalikan data tepat periode & memengaruhi ringkasan
        cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\/ringkasan\?.*tanggal_mulai=2026-11-01.*tanggal_akhir=2026-11-30/ }).as('ringkasanNov');
        cy.get('input[title="Dari tanggal"]').clear().type('2026-11-01');
        cy.get('input[title="Sampai tanggal"]').clear().type('2026-11-30');
        cy.wait('@ringkasanNov', { timeout: 25000 }).then((res) => {
          expect(res.response.body.data.ringkasan.total_pengeluaran).to.be.at.least(75000);
        });

        // 5. Kembalikan filter ke kondisi awal & uji urutan terlama + pencarian singkat (4 karakter)
        cy.get('input[title="Dari tanggal"]').clear();
        cy.get('input[title="Sampai tanggal"]').clear();
        cy.get('.sd-admin-filter-group select').eq(3).select('terlama');
        cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\?.*cari=Sapu.*urutan=terlama/ }).as('cariSapu');
        cy.get('.sd-admin-search-input').type('Sapu', { delay: 0 });
        cy.wait('@cariSapu', { timeout: 25000 }).then((res) => {
          const rows = res.response.body.data || [];
          expect(rows.some((r) => r.id === created.id)).to.eq(true);
        });
        cy.contains('.sd-admin-table tbody tr', 'Pengadaan Sapu Lantai November').should('be.visible');

        arsipkanPengeluaranApi(authData.token, created.id);
      });
    });
  });

  it('L & M. Ekspor Excel (.xls) & Cetak PDF: verifikasi isi file Excel terunduh dan konten HTML cetak sesuai data API', () => {
    loginAdmin().then((authData) => {
      bukaDanTungguPengeluaran(authData);

      cy.intercept('GET', '**/api/admin/pengeluaran-laporan*').as('getLaporan');
      cy.contains('button', 'Laporan & Ekspor').click();

      cy.wait('@getLaporan', { timeout: 25000 }).then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        const lap = interception.response.body.data;
        expect(lap.rincian.length).to.be.greaterThan(0);

        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('.sd-admin-modal-title', 'Laporan & Rekapitulasi Pengeluaran').should('be.visible');
          cy.contains(lap.identitas_sekolah).should('be.visible');
          cy.contains(lap.periode_label).should('be.visible');
          cy.contains(new Intl.NumberFormat('id-ID').format(lap.total_pengeluaran)).should('be.visible');
        });

        // 1. Uji Cetak / Unduh PDF — stub window.open untuk memverifikasi HTML cetak yang sebenarnya dihasilkan
        let writtenHtml = '';
        const printSpy = cy.spy().as('windowPrintSpy');
        const closeSpy = cy.spy().as('documentCloseSpy');

        cy.window().then((win) => {
          cy.stub(win, 'open').callsFake(() => ({
            document: {
              write: (html) => {
                writtenHtml += html;
              },
              close: closeSpy,
            },
            print: printSpy,
          }));
        });

        cy.contains('.sd-admin-modal button', 'Cetak / Unduh PDF').click();
        cy.get('@documentCloseSpy').should('have.been.calledOnce');
        cy.wrap(null).then(() => {
          expect(writtenHtml).to.include('SD QITA PURWOKERTO');
          expect(writtenHtml).to.include(lap.judul_laporan);
          expect(writtenHtml).to.include(lap.periode_label);
          expect(writtenHtml).to.include('Total Keseluruhan Pengeluaran:');
          expect(writtenHtml).to.include('window.print()');
          lap.rincian.forEach((item) => {
            expect(writtenHtml).to.include(item.nama_pengeluaran);
            expect(writtenHtml).to.include(item.kode_pengeluaran);
          });
        });

        // 2. Uji Ekspor Excel — unduh file .xls & verifikasi isi file nyata di cypress/downloads
        const today = new Date().toISOString().slice(0, 10);
        const namaFileExcel = `Laporan_Pengeluaran_SD_Qita_${today}.xls`;

        cy.contains('.sd-admin-modal button', 'Ekspor Excel').click();
        cy.contains('File Excel laporan pengeluaran berhasil diunduh.').should('be.visible');

        cy.readFile(`${Cypress.config('downloadsFolder')}/${namaFileExcel}`, 'utf8').then((excelContent) => {
          expect(excelContent).to.include('SD QITA PURWOKERTO - LAPORAN PENGELUARAN');
          expect(excelContent).to.include(lap.periode_label);
          expect(excelContent).to.include('TOTAL KESELURUHAN');
          expect(excelContent).to.include(String(lap.total_pengeluaran));
          expect(excelContent).to.include('REKAPITULASI PER KATEGORI');
          lap.rincian.forEach((item) => {
            expect(excelContent).to.include(item.kode_pengeluaran);
            expect(excelContent).to.include(item.nama_pengeluaran);
            expect(excelContent).to.include(String(item.nominal));
          });
        });
      });
    });
  });

  it('N & Responsivitas: Error Handling (Simulasi Mock) & tampilan Desktop 1366x768, Tablet 768x1024, Mobile 375x812', () => {
    loginAdmin().then((authData) => {
      // 1. Simulasi API daftar & ringkasan & kategori gagal (HTTP 500) tidak memunculkan white screen
      cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran\/ringkasan(\?.*)?$/, times: 1 }, { statusCode: 500, body: { sukses: false, pesan: 'Server error' } }).as('errRing');
      cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran(\?.*)?$/, times: 1 }, { statusCode: 500, body: { sukses: false, pesan: 'Server error' } }).as('errList');
      cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran-kategori$/, times: 1 }, { statusCode: 500, body: { sukses: false, pesan: 'Server error' } }).as('errKat');

      bukaHalamanPengeluaran(authData);
      cy.wait(['@errRing', '@errList', '@errKat'], { timeout: 25000 });
      cy.contains('.sd-admin-card-title', 'Laporan Pengeluaran').should('be.visible');
      cy.contains('Belum ada catatan pengeluaran yang sesuai filter.').should('be.visible');

      // 2. Simulasi gagal memuat laporan saat membuka modal Laporan & Ekspor
      cy.intercept({ method: 'GET', url: /\/api\/admin\/pengeluaran-laporan(\?.*)?$/, times: 1 }, {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal menyusun laporan pengeluaran.' },
      }).as('errLap');
      cy.contains('button', 'Laporan & Ekspor').click();
      cy.wait('@errLap');
      cy.contains('Gagal menyusun laporan pengeluaran.').should('be.visible');
      cy.get('.sd-admin-modal button.sd-admin-toggle-sidebar-btn').click();

      // 3. Simulasi penyimpanan kategori gagal (500)
      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran-kategori$/, times: 1 }, {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal menyimpan kategori.' },
      }).as('errSaveKat');
      cy.contains('button', 'Kelola Kategori').click();
      cy.get('.sd-admin-modal input[placeholder*="Tambah nama kategori baru"]').type('Kategori Perlengkapan Gagal');
      cy.contains('.sd-admin-modal button', 'Tambah').click();
      cy.wait('@errSaveKat');
      cy.contains('Gagal menyimpan kategori.').should('be.visible');
      cy.get('.sd-admin-modal button.sd-admin-toggle-sidebar-btn').click();

      // 4. Simulasi penyimpanan pengeluaran gagal (500) setelah memuat ulang kategori asli
      bukaDanTungguPengeluaran(authData);

      cy.intercept({ method: 'POST', url: /\/api\/admin\/pengeluaran$/, times: 1 }, {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal menyimpan pengeluaran pada server.' },
      }).as('errSaveExp');
      cy.contains('button', 'Tambah Pengeluaran').click();
      cy.get('.sd-admin-modal').within(() => {
        cy.get('select').eq(0).select('ATK dan Administrasi');
        cy.get('input[placeholder*="Kertas HVS"]').type('Pengadaan Kertas Administrasi Sekolah');
        cy.get('input[inputmode="numeric"]').type('50000');
        cy.contains('button', 'Simpan Pengeluaran').click();
      });
      cy.wait('@errSaveExp');
      cy.contains('Gagal menyimpan pengeluaran pada server.').should('be.visible');
      cy.contains('.sd-admin-modal button', 'Batal').click();

      // 5. Pengujian Responsivitas pada 3 ukuran layar
      const viewports = [
        { nama: 'Desktop', w: 1366, h: 768 },
        { nama: 'Tablet', w: 768, h: 1024 },
        { nama: 'Mobile', w: 375, h: 812 },
      ];

      viewports.forEach((vp) => {
        const jsErrors = [];
        cy.on('window:before:load', (win) => {
          win.addEventListener('error', (e) => jsErrors.push(e.message));
        });

        cy.viewport(vp.w, vp.h);
        bukaDanTungguPengeluaran(authData);
        cy.contains('.sd-admin-card-title', 'Laporan Pengeluaran').should('be.visible');
        cy.get('.sd-admin-table-container').should('be.visible');

        cy.window().then((win) => {
          const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
          expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
        });

        cy.wrap(jsErrors).should('have.length', 0);
      });
    });
  });
});
