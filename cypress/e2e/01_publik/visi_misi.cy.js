describe('Pengujian Halaman Visi dan Misi — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2. Halaman Visi dan Misi (/profil/visi-misi) berhasil dibuka & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.visit('/profil/visi-misi');
    cy.url().should('include', '/profil/visi-misi');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Visi & Misi');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Visi & Misi SD Qita');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-4. Bagian Visi Sekolah ditampilkan & isi pernyataan visi tampil lengkap', () => {
    cy.visit('/profil/visi-misi');
    cy.get('.kotak-visi-besar-premium').should('be.visible').within(() => {
      cy.get('.lencana-visi-label').should('be.visible').and('contain.text', 'Visi Utama Sekolah');
      cy.get('h2.teks-visi-fokus').should('be.visible').invoke('text').then((txt) => {
        expect(txt.trim().length).to.be.greaterThan(20);
      });
      cy.get('.keterangan-visi-uraian').should('be.visible').and('not.be.empty');
    });
  });

  it('5-9. Bagian Misi Sekolah, seluruh poin misi & urutannya sesuai data tersimpan', () => {
    cy.request('/api/profil-sekolah').then((apiRes) => {
      const misiApi = apiRes.body?.data?.misi;
      const expectedMisi = misiApi
        ? misiApi.split('\n').map((b) => b.replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean)
        : null;

      cy.visit('/profil/visi-misi');
      cy.get('.seksi-misi-berurutan').scrollIntoView().should('be.visible');
      cy.get('.seksi-misi-berurutan h2.judul-seksi-besar').should('be.visible').and('contain.text', 'Misi SD Qita');

      cy.get('.daftar-kartu-misi-vertikal .kartu-misi-vertikal-item')
        .should('have.length.at.least', 1)
        .then(($cards) => {
          if (expectedMisi && expectedMisi.length > 0) {
            expect($cards.length).to.eq(expectedMisi.length);
          }

          $cards.each((idx, el) => {
            const nomor = Cypress.$(el).find('.wadah-nomor-misi').text().trim();
            const isi = Cypress.$(el).find('.teks-isi-misi').text().trim();
            expect(nomor).to.eq(`0${idx + 1}`);
            expect(isi.length).to.be.greaterThan(10);
            if (expectedMisi && expectedMisi[idx]) {
              expect(isi).to.eq(expectedMisi[idx]);
            }
          });
        });
    });
  });

  it('10-11. Navigasi breadcrumb & tombol kembali ke Beranda berfungsi', () => {
    cy.visit('/profil/visi-misi');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/profil"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/profil"]').click();
    cy.url().should('include', '/profil');

    cy.visit('/profil/visi-misi');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/profil/visi-misi');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('#tautan-logo-sekolah').should('be.visible');
    cy.get('#tautan-logo-sekolah').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
  });

  it('12. Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768, isMobile: false },
      { nama: 'Tablet', w: 768, h: 1024, isMobile: true },
      { nama: 'Mobile', w: 375, h: 812, isMobile: true },
    ];

    viewports.forEach((vp) => {
      cy.viewport(vp.w, vp.h);
      cy.visit('/profil/visi-misi');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kotak-visi-besar-premium').should('be.visible');
      cy.get('.daftar-kartu-misi-vertikal').should('be.visible');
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
