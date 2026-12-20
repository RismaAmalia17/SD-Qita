describe('Pengujian Halaman Fasilitas — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 12. Navigasi dari Navbar ke Fasilitas (/fasilitas) & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.visit('/');
    cy.get('.navigasi-desktop a[href="/fasilitas"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/fasilitas"]').click();
    cy.url().should('include', '/fasilitas');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Fasilitas');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Sarana & Fasilitas Sekolah');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-5, 9 & 10. Daftar 6 fasilitas tampil lengkap dengan kategori, deskripsi, spesifikasi & tanpa duplikasi', () => {
    cy.visit('/fasilitas');

    cy.get('.kepala-seksi-tengah').within(() => {
      cy.get('.subjudul-seksi-kecil').should('be.visible').and('contain.text', 'Daftar Sarana Unggulan');
      cy.get('h2.judul-seksi-besar').should('be.visible').and('contain.text', 'Fasilitas Penunjang Akademik & Karakter');
      cy.get('p.keterangan-seksi-tengah').should('be.visible').and('not.be.empty');
    });

    const namaFasilitasSet = new Set();
    cy.get('.kisi-fasilitas-halaman-lengkap .kartu-fasilitas-lengkap-item').should('have.length', 6).each(($card) => {
      cy.wrap($card).find('.lencana-kategori-fasilitas').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('h3.judul-fasilitas-item-h3').should('be.visible').invoke('text').then((t) => {
        const bersih = t.trim();
        expect(bersih).to.not.be.empty;
        expect(namaFasilitasSet.has(bersih), `Duplikat fasilitas: ${bersih}`).to.eq(false);
        namaFasilitasSet.add(bersih);
      });
      cy.wrap($card).find('p.deskripsi-fasilitas-item-p').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('.spesifikasi-fasilitas-box').should('be.visible').within(() => {
        cy.get('strong').should('contain.text', 'Fitur Utama:');
        cy.get('p').should('be.visible').and('not.be.empty');
      });
    });
  });

  it('6-8, 11 & 13. Banner foto fasilitas, keterangan gambar, tidak ada broken image & navigasi kembali ke Beranda', () => {
    cy.visit('/fasilitas');

    cy.get('.wadah-banner-fasilitas-besar').should('be.visible').within(() => {
      cy.get('img.gambar-fasilitas-utama-lebar')
        .should('be.visible')
        .and('have.attr', 'src', '/aset/fasilitas_sekolah.jpg')
        .and('have.attr', 'alt')
        .and('not.be.empty');
      cy.get('.keterangan-lencana-fasilitas')
        .should('be.visible')
        .and('contain.text', 'Standar Keamanan Fasilitas & Sekolah Ramah Anak');
    });

    cy.get('img').each(($img) => {
      cy.wrap($img).should(($el) => {
        expect($el[0].complete, `Gambar ${$el.attr('src')} selesai dimuat`).to.eq(true);
        expect($el[0].naturalWidth, `Gambar ${$el.attr('src')} memiliki lebar > 0`).to.be.greaterThan(0);
      });
    });

    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/fasilitas');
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
      const jsErrors = [];
      cy.on('window:before:load', (win) => {
        win.addEventListener('error', (e) => jsErrors.push(e.message));
      });

      cy.viewport(vp.w, vp.h);
      cy.visit('/fasilitas');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('img.gambar-fasilitas-utama-lebar').should('be.visible');
      cy.get('.kisi-fasilitas-halaman-lengkap .kartu-fasilitas-lengkap-item').first().should('be.visible');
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
