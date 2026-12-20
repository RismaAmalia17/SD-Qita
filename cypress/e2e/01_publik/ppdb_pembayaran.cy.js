describe('Pengujian Halaman Pembayaran PPDB — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1. Halaman Pembayaran PPDB (/ppdb/pembayaran) berhasil dibuka & form input manual tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/ppdb/pembayaran');
    cy.url().should('include', '/ppdb/pembayaran');
    cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Pembayaran Biaya Pendaftaran PPDB');
    cy.get('.alur-tahapan-ppdb .item-tahap-ppdb').should('have.length', 3);
    cy.get('.baris-formulir-cari-status input.input-registrasi-teks').should('be.visible');
    cy.get('.baris-formulir-cari-status button[type="submit"]').should('be.visible').and('contain.text', 'Lihat Tagihan');

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('2-10. Memuat tagihan REG-2026-7792, menampilkan identitas siswa, rincian biaya Rupiah & tombol bayar', () => {
    cy.intercept('GET', '**/api/umum/tagihan-pembayaran/*').as('ambilTagihan');
    cy.visit('/ppdb/pembayaran/REG-2026-7792');

    cy.wait('@ambilTagihan').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.sukses).to.eq(true);
    });

    cy.get('.kartu-rincian-tagihan-premium').scrollIntoView().should('be.visible').within(() => {
      cy.get('.judul-tagihan-teks').should('contain.text', 'Biaya Formulir & Seleksi Observasi');
      cy.get('.status-tagihan-lencana').should('contain.text', 'Menunggu Pembayaran');
      cy.contains('.nilai-teks-tagihan', 'REG-2026-7792').should('be.visible');
      cy.contains('.nilai-teks-tagihan', 'Muhammad Farhan Al-Ghifari').should('be.visible');
      cy.get('.angka-total-bayar').should('be.visible').and('contain.text', 'Rp').and('contain.text', '250.000');
      cy.get('#tombol-bayar-midtrans').should('be.visible').and('be.enabled').and('contain.text', '250.000');
    });
  });

  it('11 & 20. Tagihan yang sudah lunas (REG-2026-1953) tidak dapat dibayar ulang', () => {
    cy.visit('/ppdb/pembayaran/REG-2026-1953');
    cy.url().should('include', '/ppdb/pembayaran/status/REG-2026-1953');

    cy.request({
      method: 'POST',
      url: '/api/umum/bayar-charge/REG-2026-1953',
      body: { metode: 'bca' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.sukses).to.eq(false);
    });
  });

  it('12-18 & 21. Modal metode pembayaran, request charge Midtrans Sandbox, kegagalan token & keamanan nominal', () => {
    cy.visit('/ppdb/pembayaran/REG-2026-7792');
    cy.get('#tombol-bayar-midtrans').scrollIntoView().should('be.visible');
    cy.get('#tombol-bayar-midtrans').click();

    // Modal pilih metode muncul
    cy.contains('h3', 'Pilih Metode Pembayaran').should('be.visible');
    cy.contains('Virtual Account (BCA/BNI/BRI/CIMB)').should('be.visible');
    cy.contains('QRIS').should('be.visible');

    // Uji skenario 18: kegagalan memperoleh respon/token Midtrans ditangani dengan pesan galat
    cy.intercept('POST', '**/api/umum/bayar-charge/*', {
      statusCode: 422,
      body: { sukses: false, pesan: 'Gagal terhubung ke Midtrans Sandbox (simulasi error).' },
    }).as('chargeGagal');

    cy.contains('button', 'Lanjut Bayar').click();
    cy.wait('@chargeGagal').then((interception) => {
      // Pastikan frontend hanya mengirim metode, tidak mengirim/memanipulasi nominal
      expect(interception.request.body).to.deep.equal({ metode: 'bca' });
    });
    cy.get('.kotak-notif-galat').scrollIntoView().should('be.visible').and('contain.text', 'Midtrans Sandbox');

    // Uji skenario 12-17: proses charge Midtrans Sandbox sebenarnya
    cy.intercept('POST', '**/api/umum/bayar-charge/*').as('chargeMidtrans');
    cy.get('#tombol-bayar-midtrans').click();
    cy.contains('button', 'Lanjut Bayar').click();

    cy.wait('@chargeMidtrans').then((interception) => {
      expect(interception.request.body).to.deep.equal({ metode: 'bca' });
      expect([200, 422]).to.include(interception.response.statusCode);
      if (interception.response.statusCode === 200) {
        expect(interception.response.body.sukses).to.eq(true);
        expect(interception.response.body.data.nominal).to.eq(250000);
        cy.url().should('include', '/ppdb/pembayaran/status/REG-2026-7792');
      } else {
        cy.get('.kotak-notif-galat').scrollIntoView().should('be.visible');
      }
    });
  });

  it('23. Parameter nomor registrasi tidak valid ditangani dengan pesan galat tanpa error JS', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/ppdb/pembayaran/REG-2026-0000');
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
      cy.visit('/ppdb/pembayaran/REG-2026-7792');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kartu-rincian-tagihan-premium').scrollIntoView().should('be.visible');
      cy.get('#tombol-bayar-midtrans').scrollIntoView().should('be.visible');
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
