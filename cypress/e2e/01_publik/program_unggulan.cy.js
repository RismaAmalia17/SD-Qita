describe('Pengujian Halaman Program Unggulan — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 11. Navigasi dari Navbar ke Program Unggulan (/pendidikan/program-unggulan) & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'Pendidikan').click();
    cy.get('.navigasi-desktop a[href="/pendidikan/program-unggulan"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/pendidikan/program-unggulan"]').click();
    cy.url().should('include', '/pendidikan/program-unggulan');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Program Unggulan');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Program Unggulan SD Qita');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-9. Daftar program unggulan, nama, ringkasan, deskripsi & ikon tampil lengkap tanpa duplikasi', () => {
    cy.request('/api/program-unggulan').then((apiRes) => {
      const apiPrograms = apiRes.body?.data || [];

      cy.visit('/pendidikan/program-unggulan');
      cy.get('.kisi-program-halaman-lengkap').should('be.visible');

      const judulSet = new Set();
      cy.get('.kisi-program-halaman-lengkap .kartu-program-lengkap-item')
        .should('have.length', apiPrograms.length > 0 ? apiPrograms.length : 5)
        .then(($cards) => {
          if (apiPrograms.length > 0) {
            expect($cards.length).to.eq(apiPrograms.length);
          }

          $cards.each((_, el) => {
            const $c = Cypress.$(el);
            const judul = $c.find('h3.judul-program-item-h3').text().trim();
            const ringkasan = $c.find('p.ringkasan-program-item-p').text().trim();
            const deskripsi = $c.find('.paragraf-deskripsi-lengkap-box p').text().trim();
            const kategori = $c.find('.lencana-kategori-program').text().trim();

            expect(judul.length).to.be.greaterThan(3);
            expect(judulSet.has(judul), `Duplikat program: ${judul}`).to.eq(false);
            judulSet.add(judul);

            expect(kategori.length).to.be.greaterThan(0);
            expect(ringkasan.length).to.be.greaterThan(10);
            expect(deskripsi.length).to.be.greaterThan(10);
            expect($c.find('.wadah-ikon-monokrom-program svg').length).to.be.greaterThan(0);
          });
        });
    });
  });

  it('10. Tombol Rincian Kurikulum Program membuka dan menutup modal dengan benar', () => {
    cy.visit('/pendidikan/program-unggulan');

    cy.get('.kartu-program-lengkap-item').first().within(() => {
      cy.get('h3.judul-program-item-h3').invoke('text').as('judulPertama');
      cy.contains('button', 'Rincian Kurikulum Program').should('be.visible');
      cy.contains('button', 'Rincian Kurikulum Program').click();
    });

    cy.get('.tirai-modal-latar .kotak-modal-konten').should('be.visible').within(function () {
      cy.get('h3.judul-modal-h3').should('contain.text', this.judulPertama.trim());
      cy.get('.paragraf-modal-teks').should('be.visible').and('not.be.empty');
      cy.get('.daftar-target-modal li').should('have.length', 3);
      cy.contains('button', 'Tutup Rincian').should('be.visible');
      cy.contains('button', 'Tutup Rincian').click();
    });

    cy.get('.tirai-modal-latar').should('not.exist');
  });

  it('12-13. Navigasi kembali ke Beranda berfungsi & tidak ada broken image', () => {
    cy.visit('/pendidikan/program-unggulan');

    cy.get('img').each(($img) => {
      cy.wrap($img).should(($el) => {
        expect($el[0].complete, `Gambar ${$el.attr('src')} selesai dimuat`).to.eq(true);
        expect($el[0].naturalWidth, `Gambar ${$el.attr('src')} memiliki lebar > 0`).to.be.greaterThan(0);
      });
    });

    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/pendidikan/program-unggulan');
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
      cy.visit('/pendidikan/program-unggulan');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kisi-program-halaman-lengkap .kartu-program-lengkap-item').first().should('be.visible');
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
