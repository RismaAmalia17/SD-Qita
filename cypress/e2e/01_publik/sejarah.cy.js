describe('Pengujian Halaman Sejarah Sekolah — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2. Halaman Sejarah Sekolah (/profil/sejarah) berhasil dibuka & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/profil/sejarah');
    cy.url().should('include', '/profil/sejarah');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Sejarah Sekolah');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Sejarah & Perjalanan SD Qita');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-4. Narasi pengantar sejarah sekolah tampil lengkap dan tidak terpotong', () => {
    cy.visit('/profil/sejarah');

    cy.get('.kotak-narasi-pengantar-sejarah').should('be.visible').within(() => {
      cy.get('h2.judul-sub-kotak-teks').should('be.visible').and('contain.text', 'Semangat Awal Pendirian');
      cy.get('p.paragraf-sejarah-teks').should('be.visible').invoke('text').then((txt) => {
        expect(txt.trim().length).to.be.greaterThan(50);
      });
    });
  });

  it('5-6 & 9. Linimasa kronologi sejarah, urutan tahun (2015-2026) & tata letak tersusun rapi', () => {
    cy.visit('/profil/sejarah');

    cy.get('.seksi-linimasa-kronologis').scrollIntoView().should('be.visible');
    cy.get('.seksi-linimasa-kronologis h2.judul-seksi-besar').should('be.visible').and('contain.text', 'Linimasa Capaian SD Qita');

    const tahunHarapan = ['2015', '2018', '2021', '2024', '2026'];
    cy.get('.alur-linimasa-vertikal .baris-linimasa-vertikal')
      .should('have.length', 5)
      .each(($row, idx) => {
        cy.wrap($row).find('.lencana-tahun-bulat').should('be.visible').and('contain.text', tahunHarapan[idx]);
        cy.wrap($row).find('.tag-status-linimasa').should('be.visible').and('not.be.empty');
        cy.wrap($row).find('.judul-capaian-linimasa').should('be.visible').and('not.be.empty');
        cy.wrap($row).find('.uraian-capaian-linimasa').should('be.visible').invoke('text').then((txt) => {
          expect(txt.trim().length).to.be.greaterThan(20);
        });
      });
  });

  it('10-11. Navigasi breadcrumb & tombol kembali ke Beranda berfungsi', () => {
    cy.visit('/profil/sejarah');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/profil"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/profil"]').click();
    cy.url().should('include', '/profil');

    cy.visit('/profil/sejarah');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/profil/sejarah');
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
      cy.visit('/profil/sejarah');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kotak-narasi-pengantar-sejarah').should('be.visible');
      cy.get('.alur-linimasa-vertikal').should('be.visible');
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
