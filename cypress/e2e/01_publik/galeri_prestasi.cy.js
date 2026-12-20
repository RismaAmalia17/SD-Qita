describe('Pengujian Halaman Galeri Prestasi — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 14. Navigasi dari Navbar ke Galeri Prestasi (/galeri/prestasi) & judul halaman tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'Galeri').click();
    cy.get('.navigasi-desktop a[href="/galeri/prestasi"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/galeri/prestasi"]').click();
    cy.url().should('include', '/galeri/prestasi');

    cy.get('section.banner-halaman-sub').should('be.visible').within(() => {
      cy.get('.jalur-navigasi-remah').should('be.visible').and('contain.text', 'Prestasi Siswa');
      cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Galeri Prestasi & Juara Siswa');
      cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('3-11. Seluruh 8 dokumentasi prestasi tampil lengkap, gambar valid tanpa distorsi & tanpa duplikasi', () => {
    cy.visit('/galeri/prestasi');

    const judulSet = new Set();
    cy.get('.grid-prestasi-kotak-foto .kartu-prestasi-kotak-item').should('have.length', 8).each(($card) => {
      cy.wrap($card).scrollIntoView();
      cy.wrap($card).find('.lencana-kategori-atas-foto').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('.lencana-tahun-atas-foto').should('be.visible').invoke('text').then((tahun) => {
        expect(tahun.trim()).to.match(/^\d{4}$/);
      });

      cy.wrap($card).find('img.gambar-prestasi-kotak').scrollIntoView().should('be.visible').and(($img) => {
        expect($img[0].complete, `Gambar ${$img.attr('src')} selesai dimuat`).to.eq(true);
        expect($img[0].naturalWidth, `Gambar ${$img.attr('src')} naturalWidth > 0`).to.be.greaterThan(0);
        expect($img[0].naturalHeight, `Gambar ${$img.attr('src')} naturalHeight > 0`).to.be.greaterThan(0);

        const rect = $img[0].getBoundingClientRect();
        expect(rect.width).to.be.greaterThan(0);
        expect(rect.height).to.be.greaterThan(0);
        const objectFit = window.getComputedStyle($img[0]).objectFit;
        expect(['cover', 'contain', 'scale-down']).to.include(objectFit);
      });

      cy.wrap($card).find('.badge-tingkat-prestasi').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('.badge-tipe-prestasi').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('h3.judul-prestasi-kotak').should('be.visible').invoke('text').then((t) => {
        const bersih = t.trim();
        expect(bersih).to.not.be.empty;
        expect(judulSet.has(bersih), `Duplikat prestasi: ${bersih}`).to.eq(false);
        judulSet.add(bersih);
      });
      cy.wrap($card).find('.peraih-prestasi-kotak').should('be.visible').and('not.be.empty');
      cy.wrap($card).find('p.deskripsi-prestasi-kotak').should('be.visible').and('not.be.empty');
    });
  });

  it('12-13 & 15. Fitur filter kategori, modal lightbox perbesar foto & navigasi kembali ke Beranda', () => {
    cy.visit('/galeri/prestasi');

    // Uji Filter Kategori (Skenario 13)
    const cekFilter = [
      { label: 'Tahfidz & Keagamaan', jumlah: 2 },
      { label: 'Akademik & Bahasa', jumlah: 2 },
      { label: 'Olahraga', jumlah: 2 },
      { label: 'Seni & Budaya', jumlah: 1 },
      { label: 'Kepanduan', jumlah: 1 },
      { label: 'Semua Prestasi (8)', jumlah: 8 },
    ];

    cekFilter.forEach((f) => {
      cy.get('.baris-filter-prestasi-kotak').contains('button.tombol-tab-kotak', f.label).click();
      cy.get('.baris-filter-prestasi-kotak').contains('button.tombol-tab-kotak', f.label).should('have.class', 'aktif');
      cy.get('.grid-prestasi-kotak-foto .kartu-prestasi-kotak-item').should('have.length', f.jumlah);
    });

    // Uji Lightbox Modal Foto (Skenario 12)
    cy.get('.grid-prestasi-kotak-foto .kartu-prestasi-kotak-item').first().find('.wadah-foto-prestasi-kotak').click();
    cy.get('.modal-lightbox-latar[role="dialog"]').should('be.visible').within(() => {
      cy.get('img.gambar-foto-lightbox').should('be.visible').and(($img) => {
        expect($img[0].complete).to.eq(true);
        expect($img[0].naturalWidth).to.be.greaterThan(0);
      });
      cy.get('.judul-lightbox').should('be.visible').and('not.be.empty');
      cy.get('.deskripsi-lightbox').should('be.visible').and('not.be.empty');
      cy.get('.tombol-tutup-lightbox').should('be.visible');
      cy.get('.tombol-tutup-lightbox').click();
    });
    cy.get('.modal-lightbox-latar').should('not.exist');

    // Navigasi kembali ke Beranda (Skenario 15)
    cy.scrollTo('top');
    cy.get('.jalur-navigasi-remah a[href="/"]').should('be.visible');
    cy.get('.jalur-navigasi-remah a[href="/"]').click({ scrollBehavior: 'center' });
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    cy.visit('/galeri/prestasi');
    cy.get('h1.judul-halaman-sub').should('be.visible');
    cy.get('#tautan-logo-sekolah').should('be.visible');
    cy.get('#tautan-logo-sekolah').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
  });

  it('16. Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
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
      cy.visit('/galeri/prestasi');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('.baris-filter-prestasi-kotak .tombol-tab-kotak').first().should('be.visible');
      cy.get('.grid-prestasi-kotak-foto .kartu-prestasi-kotak-item').first().should('be.visible');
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
