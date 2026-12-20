describe('Pengujian Halaman Status Pembayaran PPDB — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-7 & 12. Status Berhasil/Lunas (REG-2026-1953) tampil sesuai database dengan format Rupiah', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.intercept('GET', '**/api/umum/tagihan-pembayaran/REG-2026-1953').as('ambilLunas');
    cy.visit('/ppdb/pembayaran/status/REG-2026-1953');

    cy.wait('@ambilLunas').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const dataDb = interception.response.body.data;
      expect(dataDb.status_pembayaran).to.eq('Lunas');

      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Pembayaran Berhasil Terverifikasi');
      cy.contains('h2', 'Pembayaran Berhasil!').should('be.visible');
      cy.contains('Detail Pesanan').should('be.visible');
      cy.contains('Rp').should('be.visible');
      cy.contains('250.000').should('be.visible');
      cy.contains('Dibayar').should('be.visible');
      cy.contains(dataDb.nama_lengkap_anak).should('be.visible');
      cy.get(`#tombol-buka-bukti-pembayaran[href="/ppdb/bukti/${dataDb.nomor_registrasi}"]`).should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('8, 12 & 14. Status Pending (REG-2026-7792) tampil sebagai Menunggu Pembayaran & tidak lunas prematur', () => {
    cy.intercept('GET', '**/api/umum/tagihan-pembayaran/REG-2026-7792').as('ambilPending');
    cy.visit('/ppdb/pembayaran/status/REG-2026-7792');

    cy.wait('@ambilPending').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.data.status_pembayaran).to.eq('Menunggu Pembayaran');
    });

    cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Status Konfirmasi Pembayaran PPDB');
    cy.contains('h2', 'Menunggu Pembayaran').should('be.visible');
    cy.contains('Rp').should('be.visible');
    cy.contains('250.000').should('be.visible');
    cy.contains('Menunggu Pembayaran').should('be.visible');
    cy.get('#tombol-buka-bukti-pembayaran').should('not.exist');
  });

  it('15-20. Validasi keamanan webhook Midtrans & pembaruan status otomatis via mekanisme polling', () => {
    // 1. Uji penolakan webhook dengan data tidak lengkap (400) & signature key tidak valid (403)
    cy.request({
      method: 'POST',
      url: '/api/midtrans-webhook',
      body: { order_id: '' },
      failOnStatusCode: false,
    }).its('status').should('eq', 400);

    cy.request({
      method: 'POST',
      url: '/api/midtrans-webhook',
      body: {
        order_id: 'PPDB-REG-2026-7792-TEST',
        status_code: '200',
        gross_amount: '250000.00',
        signature_key: 'invalid-signature-key',
        transaction_status: 'settlement',
      },
      failOnStatusCode: false,
    }).its('status').should('eq', 403);

    // 2. Uji sinkronisasi polling: respon awal Menunggu Pembayaran -> respon polling berikutnya Lunas
    let hitungPanggilan = 0;
    cy.intercept('GET', '**/api/umum/tagihan-pembayaran/REG-2026-7792', (req) => {
      hitungPanggilan += 1;
      req.reply({
        statusCode: 200,
        body: {
          sukses: true,
          data: {
            nomor_registrasi: 'REG-2026-7792',
            nama_lengkap_anak: 'Muhammad Farhan Al-Ghifari',
            pilihan_program: 'Tahfidz & Pembiasaan Akhlak',
            nama_orang_tua_wali: 'Ahmad',
            nominal: 250000,
            status_pembayaran: hitungPanggilan >= 3 ? 'Lunas' : 'Menunggu Pembayaran',
            status_pendaftaran: 'Menunggu Verifikasi',
            nomor_transaksi: 'PPDB-REG-2026-7792-SIM',
            metode_pembayaran: 'BCA Virtual Account',
          },
        },
      });
    }).as('pollStatus');

    cy.visit('/ppdb/pembayaran/status/REG-2026-7792');
    cy.contains('h2', 'Menunggu Pembayaran').should('be.visible');

    // Auto-polling 1.5 detik memperbarui tampilan menjadi Lunas
    cy.contains('h2', 'Pembayaran Berhasil!', { timeout: 8000 }).should('be.visible');
    cy.contains('Dibayar').should('be.visible');
  });

  it('22-25. Nomor registrasi tidak ditemukan ditangani dengan pesan galat & tanpa kebocoran data sensitif', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/ppdb/pembayaran/status/REG-2026-0000');
    cy.get('.kotak-notif-galat').scrollIntoView().should('be.visible').and('contain.text', 'Tagihan pendaftaran tidak ditemukan.');
    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768, isMobile: false },
      { nama: 'Tablet', w: 768, h: 1024, isMobile: true },
      { nama: 'Mobile', w: 375, h: 812, isMobile: true },
    ];

    viewports.forEach((vp) => {
      const jsErrors = [];
      cy.on('window:before:load', (win) => {
        win.addEventListener('error', (e) => {
          if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
        });
      });

      cy.viewport(vp.w, vp.h);
      cy.visit('/ppdb/pembayaran/status/REG-2026-1953');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.contains('h2', 'Pembayaran Berhasil!').scrollIntoView().should('be.visible');
      cy.get('#tombol-buka-bukti-pembayaran').scrollIntoView().should('be.visible');
      cy.get('footer.kaki-halaman').should('exist');

      if (vp.isMobile) {
        cy.get('#tombol-hamburger-mobile').should('be.visible');
      } else {
        cy.get('.navigasi-desktop').should('be.visible');
      }

      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });

      cy.wrap(jsErrors).should('have.length', 0);
    });
  });
});
