describe('Pengujian Halaman Kurikulum — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 11. Navigasi dari Navbar ke Kurikulum (/pendidikan/kurikulum) & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'Pendidikan').click();
    cy.get('.navigasi-desktop a[href="/pendidikan/kurikulum"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/pendidikan/kurikulum"]').click();
    cy.url().should('include', '/pendidikan/kurikulum');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Kurikulum');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Kurikulum SD Qita');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-5 & 8-9. Konsep Kurikulum, 5 Output Integritas & 5 Aspek Kurikulum tampil lengkap tanpa duplikasi', () => {
    cy.visit('/pendidikan/kurikulum');

    // Konsep Pendidikan
    cy.get('.kotak-visi-besar-premium').should('be.visible').within(() => {
      cy.get('.lencana-visi-label').should('contain.text', 'Konsep Pendidikan SD QiTa');
      cy.get('p.paragraf-deskripsi').should('be.visible').invoke('text').then((txt) => {
        expect(txt.trim().length).to.be.greaterThan(40);
      });
    });

    // 5 Output Integritas
    cy.get('.kisi-tabel-identitas .butir-data-identitas').should('have.length', 5).each(($el, idx) => {
      cy.wrap($el).should('contain.text', `0${idx + 1}`).and('not.be.empty');
    });

    // Tab 1 (Default): Lima Aspek Kurikulum
    const aspekSet = new Set();
    cy.get('.daftar-kartu-misi-vertikal .kartu-misi-vertikal-item').should('have.length', 5).each(($card, idx) => {
      cy.wrap($card).find('.wadah-nomor-misi').should('contain.text', `0${idx + 1}`);
      cy.wrap($card).find('h3.judul-butir-misi').invoke('text').then((nama) => {
        const bersih = nama.trim();
        expect(aspekSet.has(bersih), `Duplikat aspek: ${bersih}`).to.eq(false);
        aspekSet.add(bersih);
      });
      cy.wrap($card).find('p.paragraf-deskripsi').should('be.visible').and('not.be.empty');
    });
  });

  it('7 & 10. Tab Mata Pelajaran & Muatan Lokal serta Tab Alur Belajar Harian berfungsi lengkap', () => {
    cy.visit('/pendidikan/kurikulum');

    // Klik Tab 2: Mata Pelajaran & Muatan Lokal
    cy.contains('button.tombol-tab-fase-pilihan', 'Mata Pelajaran & Muatan Lokal').should('be.visible');
    cy.contains('button.tombol-tab-fase-pilihan', 'Mata Pelajaran & Muatan Lokal').click();
    cy.contains('h3.judul-pilar-box-h3', 'Mata Pelajaran Pokok').scrollIntoView().should('be.visible');
    cy.contains('h3.judul-pilar-box-h3', 'Muatan Lokal Khas SD QiTa').scrollIntoView().should('be.visible');
    cy.contains('Pendidikan Agama Islam dan Budi Pekerti').should('be.visible');
    cy.contains('Budaya Banyumasan').should('be.visible');

    // Klik Tab 3: Alur Belajar Harian & Penilaian
    cy.contains('button.tombol-tab-fase-pilihan', 'Alur Belajar Harian & Penilaian').should('be.visible');
    cy.contains('button.tombol-tab-fase-pilihan', 'Alur Belajar Harian & Penilaian').click();
    cy.contains('Alur Kegiatan Pembelajaran Harian').scrollIntoView().should('be.visible');
    cy.contains('07.00 – 07.15').should('be.visible');
    cy.contains('Sistem Penilaian Holistik').scrollIntoView().should('be.visible');
  });

  it('12-13. Navigasi kembali ke Beranda berfungsi & tidak ada broken image', () => {
    cy.visit('/pendidikan/kurikulum');

    cy.get('img').each(($img) => {
      cy.wrap($img).should(($el) => {
        expect($el[0].complete, `Gambar ${$el.attr('src')} selesai dimuat`).to.eq(true);
        expect($el[0].naturalWidth, `Gambar ${$el.attr('src')} memiliki lebar > 0`).to.be.greaterThan(0);
      });
    });

    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/pendidikan/kurikulum');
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
      cy.visit('/pendidikan/kurikulum');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.kotak-visi-besar-premium').should('be.visible');
      cy.get('.baris-tombol-pilihan-fase').should('be.visible');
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
