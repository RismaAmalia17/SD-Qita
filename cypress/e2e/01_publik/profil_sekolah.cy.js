describe('Pengujian Halaman Profil Sekolah — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2. Halaman Profil Sekolah (/profil) berhasil dibuka & judul/identitas halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/profil');
    cy.url().should('include', '/profil');
    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Profil Sekolah');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Profil Lembaga SD Qita');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-6. Informasi profil, deskripsi, logo/gambar, Data Identitas Resmi & Tiga Nilai Inti tampil tanpa data kosong', () => {
    cy.visit('/profil');

    // Logo & identitas visual
    cy.get('.bingkai-logo-profil-sekolah').should('be.visible').within(() => {
      cy.get('img.gambar-logo-profil-besar').should('be.visible').and(($img) => {
        expect($img[0].complete).to.eq(true);
        expect($img[0].naturalWidth).to.be.greaterThan(0);
      });
      cy.get('.nama-sekolah-logo-profil').should('be.visible').and('not.be.empty');
      cy.get('.lencana-welcoming-profil').should('be.visible').and('contain.text', 'Welcoming School');
    });

    // Uraian profil & visi utama
    cy.get('.isi-uraian-profil').should('be.visible').within(() => {
      cy.get('h2.judul-seksi-besar').should('be.visible').and('not.be.empty');
      cy.get('p.paragraf-deskripsi').should('have.length.at.least', 2);
      cy.get('p.paragraf-deskripsi').each(($p) => {
        expect($p.text().trim().length).to.be.greaterThan(20);
      });
      cy.get('.sorotan-visi-profil-kartu .teks-sorotan-visi').should('be.visible').and('not.be.empty');
    });

    // Data Identitas Resmi Sekolah (8 item)
    cy.get('.kotak-data-legalitas-resmi').scrollIntoView().should('be.visible');
    cy.get('.kotak-data-legalitas-resmi .butir-data-identitas').should('have.length', 8).each(($row) => {
      cy.wrap($row).find('.label-identitas').should('not.be.empty');
      cy.wrap($row).find('.nilai-identitas').invoke('text').then((txt) => {
        expect(txt.trim().length).to.be.greaterThan(0);
      });
    });

    // Tiga Nilai Inti SD Qita
    cy.get('.bagian-nilai-inti-sekolah').scrollIntoView().should('be.visible');
    cy.get('.bagian-nilai-inti-sekolah .kartu-nilai-bersih').should('have.length', 3).each(($card) => {
      cy.wrap($card).find('.judul-nilai-teks').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('.deskripsi-nilai-teks').should('be.visible').and('not.be.empty');
    });
  });

  it('7-8. Tautan breadcrumb dan navigasi kembali ke Beranda berfungsi', () => {
    cy.visit('/profil');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    // Kembali ke /profil lalu uji klik logo navbar ke Beranda
    cy.visit('/profil');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('#tautan-logo-sekolah').should('be.visible');
    cy.get('#tautan-logo-sekolah').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
  });

  it('9-11. Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768, isMobile: false },
      { nama: 'Tablet', w: 768, h: 1024, isMobile: true },
      { nama: 'Mobile', w: 375, h: 812, isMobile: true },
    ];

    viewports.forEach((vp) => {
      cy.viewport(vp.w, vp.h);
      cy.visit('/profil');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kotak-data-legalitas-resmi').scrollIntoView().should('be.visible');
      cy.get('.bagian-nilai-inti-sekolah').scrollIntoView().should('be.visible');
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
