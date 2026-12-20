describe('Pengujian Modul Transaksi Pembayaran (Admin) — Website SD Qita Purwokerto', () => {
  const loginAdmin = () => {
    return cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      return cy.request({
        method: 'POST',
        url: 'http://127.0.0.1:5000/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        return res.body;
      });
    });
  };

  const bukaHalamanTransaksi = (authData) => {
    cy.visit('/admin/transaksi', {
      onBeforeLoad(win) {
        win.localStorage.setItem('sd_qita_token', authData.token);
        win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
      },
    });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('A. Tampilan Daftar Transaksi (Data DB Aktual): judul, header kolom, kesesuaian API & tombol Segarkan', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/transaksi*').as('getTransaksi');
      bukaHalamanTransaksi(authData);

      cy.url().should('include', '/admin/transaksi');
      cy.get('.sd-admin-card-title')
        .should('be.visible')
        .and('contain.text', 'Pemantauan Transaksi Pembayaran');

      cy.wait('@getTransaksi').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.sukses).to.eq(true);
        const listDb = interception.response.body.data || [];
        expect(listDb.length).to.be.greaterThan(0);

        // Verifikasi seluruh header kolom tabel
        cy.get('.sd-admin-table thead').within(() => {
          [
            'No',
            'ID Transaksi',
            'No. Tagihan',
            'Nama Siswa',
            'Jenis Pembayaran',
            'Nominal',
            'Metode Pembayaran',
            'Tanggal Transaksi',
            'Status Pembayaran',
            'Detail',
          ].forEach((kolom) => {
            cy.contains('th', kolom).should('be.visible');
          });
        });

        cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
        cy.get('.sd-admin-table tbody tr').first().within(() => {
          cy.contains(listDb[0].nomor_transaksi).should('be.visible');
          cy.contains(listDb[0].nama_siswa).should('be.visible');
          cy.contains(listDb[0].jenis_pembayaran).should('be.visible');
          cy.contains(listDb[0].status_transaksi).should('be.visible');
          cy.get('td').eq(5).invoke('text').should('match', /Rp\s*[\d.]+/);
        });
      });

      // Uji tombol Segarkan memanggil ulang GET /api/admin/transaksi
      cy.intercept('GET', '**/api/admin/transaksi*').as('getTransaksiRefresh');
      cy.contains('button', 'Segarkan').should('be.visible').click();
      cy.wait('@getTransaksiRefresh').its('response.statusCode').should('eq', 200);
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('C & D. Verifikasi Transaksi Tagihan Siswa & Top-Up Tabungan dari DB Aktual (PPDB tidak digabung di /admin/transaksi)', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/transaksi*').as('getTransaksi');
      bukaHalamanTransaksi(authData);

      cy.wait('@getTransaksi').then((interception) => {
        const listDb = interception.response.body.data || [];
        const trxTagihan = listDb.filter((t) => t.sumber_transaksi === 'tagihan');
        const trxTabungan = listDb.filter((t) => t.sumber_transaksi === 'topup_tabungan');
        const trxPpdb = listDb.filter((t) => t.sumber_transaksi === 'ppdb');

        expect(trxTagihan.length, 'Transaksi tagihan siswa harus tersedia di DB').to.be.greaterThan(0);
        expect(trxTabungan.length, 'Transaksi top-up tabungan harus tersedia di DB').to.be.greaterThan(0);
        expect(trxPpdb.length, 'Transaksi PPDB tidak termasuk dalam /api/admin/transaksi').to.eq(0);

        // Periksa 1 transaksi tagihan siswa tampil lengkap sesuai API
        const sampleTagihan = trxTagihan[0];
        cy.contains('.sd-admin-table tbody tr', sampleTagihan.nomor_transaksi).within(() => {
          cy.contains(sampleTagihan.nomor_tagihan).should('be.visible');
          cy.contains(sampleTagihan.nama_siswa).should('be.visible');
          cy.contains(sampleTagihan.jenis_pembayaran).should('be.visible');
          cy.contains(sampleTagihan.metode_pembayaran).should('be.visible');
          cy.contains(sampleTagihan.status_transaksi).should('be.visible');
        });

        // Periksa 1 transaksi top-up tabungan siswa tampil sesuai API
        const sampleTabungan = trxTabungan[0];
        cy.contains('.sd-admin-table tbody tr', sampleTabungan.nomor_transaksi).within(() => {
          cy.get('td').eq(2).should('contain.text', '-');
          cy.contains(sampleTabungan.nama_siswa).should('be.visible');
          cy.contains('Top-Up Tabungan Siswa').should('be.visible');
          cy.contains(sampleTabungan.metode_pembayaran).should('be.visible');
          cy.contains(sampleTabungan.status_transaksi).should('be.visible');
        });
      });
    });
  });

  it('E. Pencarian Transaksi (Data DB Aktual): no. transaksi, nama siswa, no. registrasi, tanpa hasil & reset', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/transaksi*').as('getTransaksi');
      bukaHalamanTransaksi(authData);

      cy.wait('@getTransaksi').then((interception) => {
        const listDb = interception.response.body.data || [];
        const target = listDb.find((t) => t.sumber_transaksi === 'tagihan') || listDb[0];
        expect(target).to.exist;

        // 1. Cari berdasarkan nomor transaksi
        cy.intercept('GET', `**/api/admin/transaksi*${new URLSearchParams({ cari: target.nomor_transaksi }).toString()}*`).as('cariNomor');
        cy.get('.sd-admin-search-input').type(target.nomor_transaksi, { delay: 0 });
        cy.wait('@cariNomor');
        cy.get('.sd-admin-table tbody tr').should('have.length.at.least', 1);
        cy.get('.sd-admin-table tbody').should('contain.text', target.nomor_transaksi);

        // 2. Cari berdasarkan nama siswa
        const kataNama = target.nama_siswa.split(' ')[0];
        cy.intercept('GET', `**/api/admin/transaksi*${new URLSearchParams({ cari: kataNama }).toString()}*`).as('cariNama');
        cy.get('.sd-admin-search-input').clear().type(kataNama, { delay: 0 });
        cy.wait('@cariNama');
        cy.get('.sd-admin-table tbody').should('contain.text', target.nama_siswa);

        // 3. Cari berdasarkan nomor registrasi
        cy.intercept('GET', `**/api/admin/transaksi*${new URLSearchParams({ cari: target.nomor_registrasi }).toString()}*`).as('cariReg');
        cy.get('.sd-admin-search-input').clear().type(target.nomor_registrasi, { delay: 0 });
        cy.wait('@cariReg');
        cy.get('.sd-admin-table tbody').should('contain.text', target.nomor_transaksi);

        // 4. Pencarian tanpa hasil
        cy.intercept('GET', '**/api/admin/transaksi*cari=TRX-TIDAK-ADA-999*').as('cariKosong');
        cy.get('.sd-admin-search-input').clear().type('TRX-TIDAK-ADA-999', { delay: 0 });
        cy.wait('@cariKosong').its('response.body.total').should('eq', 0);
        cy.contains('Belum ada transaksi pembayaran yang tercatat.').should('be.visible');

        // 5. Reset pencarian mengembalikan seluruh daftar awal
        cy.intercept('GET', '**/api/admin/transaksi').as('cariReset');
        cy.get('.sd-admin-search-input').clear();
        cy.wait('@cariReset').its('response.body.total').should('eq', listDb.length);
        cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
      });
    });
  });

  it('F. Filter Status Pembayaran (Data DB Aktual): Berhasil, Menunggu Pembayaran, Gagal, Kedaluwarsa, kombinasi & reset', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/transaksi*').as('getTransaksi');
      bukaHalamanTransaksi(authData);

      cy.wait('@getTransaksi').then((interception) => {
        const listDb = interception.response.body.data || [];

        // 1. Filter Berhasil
        cy.intercept('GET', '**/api/admin/transaksi*status=Berhasil*').as('filterBerhasil');
        cy.get('.sd-admin-filter-group select').select('Berhasil');
        cy.wait('@filterBerhasil').then((res) => {
          const rows = res.response.body.data || [];
          expect(rows.length).to.be.greaterThan(0);
          expect(rows.every((r) => r.status_transaksi === 'Berhasil')).to.eq(true);
          cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
          cy.get('.sd-admin-table tbody tr').first().find('.sd-badge-success').should('contain.text', 'Berhasil');
        });

        // 2. Filter Menunggu Pembayaran (tidak boleh dianggap Berhasil/Lunas)
        cy.intercept('GET', `**/api/admin/transaksi*${new URLSearchParams({ status: 'Menunggu Pembayaran' }).toString()}*`).as('filterPending');
        cy.get('.sd-admin-filter-group select').select('Menunggu Pembayaran');
        cy.wait('@filterPending').then((res) => {
          const rows = res.response.body.data || [];
          expect(rows.length).to.be.greaterThan(0);
          expect(rows.every((r) => r.status_transaksi === 'Menunggu Pembayaran')).to.eq(true);
          cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
          cy.get('.sd-admin-table tbody tr').first().find('.sd-badge-warning').should('contain.text', 'Menunggu Pembayaran');
        });

        // 3. Filter Gagal & Kedaluwarsa
        cy.intercept('GET', '**/api/admin/transaksi*status=Gagal*').as('filterGagal');
        cy.get('.sd-admin-filter-group select').select('Gagal');
        cy.wait('@filterGagal').its('response.statusCode').should('eq', 200);

        cy.intercept('GET', '**/api/admin/transaksi*status=Kedaluwarsa*').as('filterExpired');
        cy.get('.sd-admin-filter-group select').select('Kedaluwarsa');
        cy.wait('@filterExpired').its('response.statusCode').should('eq', 200);

        // 4. Kombinasi pencarian + filter status
        const sample = listDb.find((r) => r.status_transaksi === 'Berhasil');
        const kata = sample.nama_siswa.split(' ')[0];
        cy.intercept('GET', `**/api/admin/transaksi*${new URLSearchParams({ cari: kata, status: 'Berhasil' }).toString()}*`).as('filterKombinasi');
        cy.get('.sd-admin-filter-group select').select('Berhasil');
        cy.get('.sd-admin-search-input').type(kata, { delay: 0 });
        cy.wait('@filterKombinasi').then((res) => {
          const rows = res.response.body.data || [];
          expect(rows.every((r) => r.status_transaksi === 'Berhasil')).to.eq(true);
        });

        // 5. Reset filter mengembalikan daftar awal
        cy.intercept('GET', '**/api/admin/transaksi').as('filterReset');
        cy.get('.sd-admin-search-input').clear();
        cy.get('.sd-admin-filter-group select').select('');
        cy.wait('@filterReset').its('response.body.total').should('eq', listDb.length);
        cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
      });
    });
  });

  it('G. Detail Transaksi (Data DB Aktual): buka & tutup modal detail transaksi Tagihan dan Tabungan sesuai data API', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/transaksi*').as('getTransaksi');
      bukaHalamanTransaksi(authData);

      cy.wait('@getTransaksi').then((interception) => {
        const listDb = interception.response.body.data || [];
        const trxTagihan = listDb.find((t) => t.sumber_transaksi === 'tagihan');
        const trxTabungan = listDb.find((t) => t.sumber_transaksi === 'topup_tabungan');

        // 1. Detail transaksi tagihan
        cy.contains('.sd-admin-table tbody tr', trxTagihan.nomor_transaksi)
          .find('button[title="Lihat Detail Transaksi"]')
          .click();

        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Rincian Transaksi Pembayaran').should('be.visible');
          cy.contains(`Status: ${trxTagihan.status_transaksi}`).should('be.visible');
          cy.contains(trxTagihan.nomor_transaksi).should('be.visible');
          cy.contains(trxTagihan.nomor_tagihan).should('be.visible');
          cy.contains(trxTagihan.nama_siswa).should('be.visible');
          cy.contains(trxTagihan.jenis_pembayaran).should('be.visible');
          cy.contains(trxTagihan.metode_pembayaran).should('be.visible');
          cy.contains('button', 'Tutup Rincian').click();
        });
        cy.get('.sd-admin-modal').should('not.exist');

        // 2. Detail transaksi top-up tabungan
        cy.contains('.sd-admin-table tbody tr', trxTabungan.nomor_transaksi)
          .find('button[title="Lihat Detail Transaksi"]')
          .click();

        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Rincian Transaksi Pembayaran').should('be.visible');
          cy.contains(trxTabungan.nomor_transaksi).should('be.visible');
          cy.contains(trxTabungan.nama_siswa).should('be.visible');
          cy.contains('Top-Up Tabungan Siswa').should('be.visible');
          cy.contains(trxTabungan.metode_pembayaran).should('be.visible');
          cy.get('button.sd-admin-toggle-sidebar-btn').click();
        });
        cy.get('.sd-admin-modal').should('not.exist');
      });
    });
  });

  it('H. Integritas Status Pembayaran: verifikasi badge & detail untuk status Berhasil, Menunggu Pembayaran, Gagal & Kedaluwarsa (Simulasi Mock)', () => {
    const mockTransaksi = [
      {
        id: 901,
        nomor_transaksi: 'TRX-SIM-BERHASIL-01',
        nomor_tagihan: 'TAG-SIM-01',
        nama_siswa: 'Aditya Pratama',
        jenis_pembayaran: 'SPP Bulanan',
        nominal: 300000,
        metode_pembayaran: 'Midtrans Gateway (BCA Virtual Account)',
        dibuat_pada: '2026-12-01 09:00:00',
        status_transaksi: 'Berhasil',
        sumber_transaksi: 'tagihan',
      },
      {
        id: 902,
        nomor_transaksi: 'TRX-SIM-PENDING-02',
        nomor_tagihan: 'TAG-SIM-02',
        nama_siswa: 'Nabila Putri Ramadhani',
        jenis_pembayaran: 'SPP Bulanan',
        nominal: 325000,
        metode_pembayaran: 'Midtrans Gateway (BRI Virtual Account)',
        dibuat_pada: '2026-12-02 10:00:00',
        status_transaksi: 'Menunggu Pembayaran',
        sumber_transaksi: 'tagihan',
      },
      {
        id: 903,
        nomor_transaksi: 'TRX-SIM-GAGAL-03',
        nomor_tagihan: 'TAG-SIM-03',
        nama_siswa: 'Alya Safitri',
        jenis_pembayaran: 'Kegiatan Penunjang',
        nominal: 150000,
        metode_pembayaran: 'Midtrans Gateway (QRIS)',
        dibuat_pada: '2026-12-03 11:00:00',
        status_transaksi: 'Gagal',
        sumber_transaksi: 'tagihan',
      },
      {
        id: 904,
        nomor_transaksi: 'TRX-SIM-EXPIRED-04',
        nomor_tagihan: '-',
        nama_siswa: 'Muhammad Fajar Maulana',
        jenis_pembayaran: 'Top-Up Tabungan Siswa',
        nominal: 50000,
        metode_pembayaran: 'BCA Virtual Account',
        dibuat_pada: '2026-12-04 12:00:00',
        status_transaksi: 'Kedaluwarsa',
        sumber_transaksi: 'topup_tabungan',
      },
    ];

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/transaksi*', {
        statusCode: 200,
        body: { sukses: true, total: mockTransaksi.length, data: mockTransaksi },
      }).as('getMockTransaksi');

      bukaHalamanTransaksi(authData);
      cy.wait('@getMockTransaksi');

      cy.contains('.sd-admin-table tbody tr', 'TRX-SIM-BERHASIL-01')
        .find('.sd-badge-success').should('contain.text', 'Berhasil');
      cy.contains('.sd-admin-table tbody tr', 'TRX-SIM-PENDING-02')
        .find('.sd-badge-warning').should('contain.text', 'Menunggu Pembayaran');
      cy.contains('.sd-admin-table tbody tr', 'TRX-SIM-GAGAL-03')
        .find('.sd-badge-danger').should('contain.text', 'Gagal');
      cy.contains('.sd-admin-table tbody tr', 'TRX-SIM-EXPIRED-04')
        .find('.sd-badge-danger').should('contain.text', 'Kedaluwarsa');

      // Pastikan status pada modal detail tidak tertukar
      cy.contains('.sd-admin-table tbody tr', 'TRX-SIM-GAGAL-03')
        .find('button[title="Lihat Detail Transaksi"]').click();
      cy.get('.sd-admin-modal').should('be.visible').and('contain.text', 'Status: Gagal');
      cy.contains('button', 'Tutup Rincian').click();
    });
  });

  it('I. Error Handling (Simulasi Mock): kondisi kosong, error server 500 & respons JSON tidak valid tidak memunculkan halaman putih', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginAdmin().then((authData) => {
      // 1. Kondisi data kosong
      cy.intercept('GET', '**/api/admin/transaksi*', {
        statusCode: 200,
        body: { sukses: true, total: 0, data: [] },
      }).as('getTransaksiKosong');
      bukaHalamanTransaksi(authData);
      cy.wait('@getTransaksiKosong');
      cy.contains('Belum ada transaksi pembayaran yang tercatat.').should('be.visible');

      // 2. Kegagalan server (500)
      cy.intercept('GET', '**/api/admin/transaksi*', {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal memuat transaksi dari server.' },
      }).as('getTransaksi500');
      bukaHalamanTransaksi(authData);
      cy.wait('@getTransaksi500');
      cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Pemantauan Transaksi Pembayaran');

      // 3. Respons API tidak valid (non-JSON / malformed)
      cy.intercept('GET', '**/api/admin/transaksi*', {
        statusCode: 502,
        headers: { 'content-type': 'text/html' },
        body: '<html>Bad Gateway</html>',
      }).as('getTransaksiInvalid');
      bukaHalamanTransaksi(authData);
      cy.wait('@getTransaksiInvalid');
      cy.get('.sd-admin-card-title').should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('Responsivitas Halaman Transaksi Pembayaran (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & bebas error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768 },
      { nama: 'Tablet', w: 768, h: 1024 },
      { nama: 'Mobile', w: 375, h: 812 },
    ];

    loginAdmin().then((authData) => {
      viewports.forEach((vp) => {
        const jsErrors = [];
        cy.on('window:before:load', (win) => {
          win.addEventListener('error', (e) => jsErrors.push(e.message));
        });

        cy.viewport(vp.w, vp.h);
        bukaHalamanTransaksi(authData);

        cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Pemantauan Transaksi Pembayaran');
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
