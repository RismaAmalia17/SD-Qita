describe('Pengujian Halaman Kegiatan Sekolah — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 12. Navigasi dari Navbar ke Kegiatan Sekolah (/pendidikan/kegiatan) & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'Pendidikan').click();
    cy.get('.navigasi-desktop a[href="/pendidikan/kegiatan"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/pendidikan/kegiatan"]').click();
    cy.url().should('include', '/pendidikan/kegiatan');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Kegiatan Sekolah');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Kegiatan Sekolah & Ekstrakurikuler');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-5, 7 & 9-10. Daftar kegiatan rutin, ekstrakurikuler & agenda tahunan tampil lengkap tanpa duplikasi', () => {
    cy.visit('/pendidikan/kegiatan');

    // 1. Pembiasaan Harian (4 kartu)
    const judulSet = new Set();
    cy.get('.kisi-pembiasaan-rutin-grid .kartu-pembiasaan-box').should('have.length', 4).each(($card) => {
      cy.wrap($card).find('.tag-waktu-kegiatan').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('h3.judul-pembiasaan-h3').should('be.visible').invoke('text').then((t) => {
        const bersih = t.trim();
        expect(judulSet.has(bersih), `Duplikat pembiasaan: ${bersih}`).to.eq(false);
        judulSet.add(bersih);
      });
      cy.wrap($card).find('p.deskripsi-pembiasaan-p').should('be.visible').and('not.be.empty');
    });

    // 2. Ekstrakurikuler Pilihan (8 kartu)
    const ekskulSet = new Set();
    cy.get('.kisi-ekskul-halaman-lengkap .kartu-ekskul-lengkap-item').should('have.length', 8).each(($card) => {
      cy.wrap($card).find('.label-jadwal-ekskul').should('be.visible').and('contain.text', '14.00');
      cy.wrap($card).find('.label-bidang-ekskul').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('h3.nama-ekskul-lengkap-h3').should('be.visible').invoke('text').then((t) => {
        const bersih = t.trim();
        expect(ekskulSet.has(bersih), `Duplikat ekskul: ${bersih}`).to.eq(false);
        ekskulSet.add(bersih);
      });
      cy.wrap($card).find('p.keterangan-ekskul-p').should('be.visible').and('not.be.empty');
    });

    // 3. Agenda Tahunan (6 kartu)
    const agendaSet = new Set();
    cy.get('.kisi-agenda-tahunan-grid .kartu-agenda-tahunan-box').should('have.length', 6).each(($card) => {
      cy.wrap($card).find('.lencana-bulan-agenda').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('h3.judul-agenda-h3').should('be.visible').invoke('text').then((t) => {
        const bersih = t.trim();
        expect(agendaSet.has(bersih), `Duplikat agenda: ${bersih}`).to.eq(false);
        agendaSet.add(bersih);
      });
      cy.wrap($card).find('p.deskripsi-agenda-p').should('be.visible').and('not.be.empty');
    });
  });

  it('8 & 13. Tidak ada gambar rusak (broken image) & navigasi kembali ke Beranda berfungsi', () => {
    cy.visit('/pendidikan/kegiatan');

    cy.get('img').each(($img) => {
      cy.wrap($img).should(($el) => {
        expect($el[0].complete, `Gambar ${$el.attr('src')} selesai dimuat`).to.eq(true);
        expect($el[0].naturalWidth, `Gambar ${$el.attr('src')} memiliki lebar > 0`).to.be.greaterThan(0);
      });
    });

    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/pendidikan/kegiatan');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('#tautan-logo-sekolah').should('be.visible');
    cy.get('#tautan-logo-sekolah').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
  });

  it('14. Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768, isMobile: false },
      { nama: 'Tablet', w: 768, h: 1024, isMobile: true },
      { nama: 'Mobile', w: 375, h: 812, isMobile: true },
    ];

    viewports.forEach((vp) => {
      cy.viewport(vp.w, vp.h);
      cy.visit('/pendidikan/kegiatan');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kisi-pembiasaan-rutin-grid .kartu-pembiasaan-box').first().should('be.visible');
      cy.get('.kisi-ekskul-halaman-lengkap .kartu-ekskul-lengkap-item').first().should('be.visible');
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
    });
  });
});
