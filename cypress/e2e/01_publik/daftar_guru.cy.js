describe('Pengujian Halaman Daftar Guru — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 12. Navigasi dari Navbar ke Daftar Guru (/profil/guru) & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'Profil').click();
    cy.get('.navigasi-desktop a[href="/profil/guru"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/profil/guru"]').click();
    cy.url().should('include', '/profil/guru');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Daftar Guru');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Dewan Guru & Tenaga Pendidik');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-9. Daftar guru, nama, jabatan, bidang, pendidikan, foto/avatar tampil rapi & tidak duplikat', () => {
    cy.visit('/profil/guru');

    cy.get('.kotak-standar-guru-premium').should('be.visible');
    cy.get('.kisi-kartu-guru-lengkap').should('be.visible');

    const namaSet = new Set();
    cy.get('.kisi-kartu-guru-lengkap .kartu-guru-lengkap-item')
      .should('have.length', 8)
      .each(($card) => {
        cy.wrap($card).find('.label-jabatan-guru').should('be.visible').and('not.be.empty');
        cy.wrap($card).find('h3.nama-guru-item-h3').should('be.visible').invoke('text').then((nama) => {
          const bersih = nama.trim();
          expect(bersih.length).to.be.greaterThan(3);
          expect(namaSet.has(bersih), `Duplikat nama guru: ${bersih}`).to.eq(false);
          namaSet.add(bersih);
        });
        cy.wrap($card).find('.bidang-guru-baris').should('be.visible').and('not.be.empty');
        cy.wrap($card).find('.pendidikan-guru-baris').should('be.visible').and('not.be.empty');
        cy.wrap($card).find('.wadah-foto-guru-item').should('be.visible');
      });
  });

  it('10. Memastikan seluruh gambar pada halaman Daftar Guru tidak broken', () => {
    cy.visit('/profil/guru');
    cy.get('img').each(($img) => {
      cy.wrap($img).scrollIntoView();
      cy.wrap($img).should(($el) => {
        expect($el[0].complete, `Gambar ${$el.attr('src')} selesai dimuat`).to.eq(true);
        expect($el[0].naturalWidth, `Gambar ${$el.attr('src')} memiliki lebar > 0`).to.be.greaterThan(0);
      });
    });
  });

  it('11 & 13. Tautan breadcrumb & navigasi kembali ke Beranda berfungsi', () => {
    cy.visit('/profil/guru');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/profil"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/profil"]').click();
    cy.url().should('include', '/profil');

    cy.visit('/profil/guru');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/profil/guru');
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
      cy.visit('/profil/guru');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kisi-kartu-guru-lengkap .kartu-guru-lengkap-item').first().should('be.visible');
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
