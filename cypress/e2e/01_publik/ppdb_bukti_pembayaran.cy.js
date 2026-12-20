describe('Pengujian Halaman Bukti Pembayaran PPDB — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-10 & 14-16. Membuka Bukti Pembayaran Lunas (REG-2026-1953) & menampilkan lembar bukti resmi', () => {
    cy.intercept('GET', '**/api/umum/bukti-pembayaran/*').as('ambilBukti');
    cy.visit('/ppdb/bukti/REG-2026-1953');

    cy.wait('@ambilBukti').then((interception) => {
      expect(interception.response.statusCode, 'Endpoint GET /api/umum/bukti-pembayaran/REG-2026-1953 harus tersedia (200)').to.eq(200);
    });

    cy.get('#lembar-cetak-bukti').scrollIntoView().should('be.visible').within(() => {
      cy.contains('SD QARYAH THAYYIBAH PURWOKERTO').should('be.visible');
      cy.contains('TANDA BUKTI PENDAFTARAN & PEMBAYARAN RESMI').should('be.visible');
      cy.contains('STATUS: PEMBAYARAN LUNAS').should('be.visible');
      cy.contains('REG-2026-1953').should('be.visible');
      cy.contains('Risma Amalia Putri').should('be.visible');
      cy.contains('250.000').should('be.visible');
    });

    cy.get('#tombol-cetak-slip').should('be.visible').and('contain.text', 'Cetak / Simpan PDF');
  });

  it('11-12 & 28. Transaksi pending (REG-2026-7792) tidak menghasilkan bukti pembayaran lunas', () => {
    cy.visit('/ppdb/bukti/REG-2026-7792');
    cy.get('#lembar-cetak-bukti').should('not.exist');
    cy.get('.kotak-notif-galat').should('be.visible').and('contain.text', 'Akses Bukti Pendaftaran Dibatasi');
  });

  it('25-26. Nomor registrasi tidak valid (REG-2026-0000) ditangani dengan pesan galat tanpa error JS', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/ppdb/bukti/REG-2026-0000');
    cy.get('#lembar-cetak-bukti').should('not.exist');
    cy.get('.kotak-notif-galat').scrollIntoView().should('be.visible');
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
      cy.visit('/ppdb/bukti/REG-2026-1953');

      cy.get('.baris-kendali-cetak-atas').should('be.visible');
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
