describe('Pengujian Halaman Beranda — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-3. Memuat Beranda, Logo & Identitas SD Qita, serta Navbar tampil lengkap', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.visit('/');
    cy.get('header.bilah-navigasi').should('be.visible');
    cy.get('#tautan-logo-sekolah').should('be.visible').and('contain.text', 'SD Qita');
    cy.get('#tautan-logo-sekolah img.gambar-logo-asli').should('be.visible');

    // Menu navigasi utama desktop
    cy.get('.navigasi-desktop').should('be.visible');
    cy.get('.navigasi-desktop').within(() => {
      cy.contains('Beranda').should('be.visible');
      cy.contains('Profil').should('be.visible');
      cy.contains('Pendidikan').should('be.visible');
      cy.contains('Galeri').should('be.visible');
      cy.contains('PPDB').should('be.visible');
      cy.contains('Kontak').should('be.visible');
    });

    // Tombol Login tampil saat belum login
    cy.get('#tombol-navbar-login').should('be.visible').and('contain.text', 'Login');
    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('4-6. Hero Section tampil (judul, deskripsi, gambar, dan tombol CTA utama)', () => {
    cy.visit('/');
    cy.get('section.seksi-hero-beranda').should('be.visible').within(() => {
      cy.get('h1').should('be.visible').and('not.be.empty');
      cy.get('p').first().should('be.visible').and('not.be.empty');
      cy.get('img').should('have.length.at.least', 1);
      cy.get('a.tombol-cta-hero.primer').should('be.visible').and('have.attr', 'href', '/ppdb/pendaftaran');
      cy.get('a.tombol-cta-hero.sekunder').should('be.visible').and('have.attr', 'href', '/profil');
    });
  });

  it('7-14. Seksi Profil, Sambutan, Program Unggulan, Kegiatan, Video, Testimoni, Lokasi/WA & Footer tampil', () => {
    cy.visit('/');

    // Sekilas Profil Sekolah
    cy.get('section.seksi-sekilas-qita').should('exist').scrollIntoView().should('be.visible');
    cy.get('section.seksi-sekilas-qita a[href="/profil"]').should('be.visible');

    // Sambutan Kepala Sekolah
    cy.get('section.seksi-sambutan-kepala').should('exist').scrollIntoView().should('be.visible');

    // Program Unggulan
    cy.get('section.seksi-program-unggulan-beranda').should('exist').scrollIntoView().should('be.visible');
    cy.get('section.seksi-program-unggulan-beranda a[href="/pendidikan/program-unggulan"]').should('be.visible');

    // Artikel / Kegiatan Sekolah
    cy.get('section.seksi-artikel-beranda').should('exist').scrollIntoView().should('be.visible');
    cy.get('section.seksi-artikel-beranda a[href="/pendidikan/kegiatan"]').should('have.length.at.least', 1);

    // Video Profil & Testimoni
    cy.get('section.seksi-video-profil-beranda').should('exist').scrollIntoView().should('be.visible');
    cy.get('section.seksi-testimoni-beranda').should('exist').scrollIntoView().should('be.visible');

    // Lokasi & Tautan WhatsApp
    cy.get('section.seksi-lokasi-beranda#lokasi-kontak').should('exist').scrollIntoView().should('be.visible');
    cy.get('section.seksi-lokasi-beranda#lokasi-kontak a[href*="wa.me"]').should('be.visible').and('have.attr', 'href').and('include', '6283131555501');

    // Footer
    cy.get('footer.kaki-halaman').scrollIntoView().should('be.visible')
      .and('contain.text', 'SD Qita Purwokerto')
      .and('contain.text', '083131555501');
  });

  it('15. Memastikan seluruh gambar pada halaman Beranda berhasil dimuat (naturalWidth > 0)', () => {
    cy.visit('/');
    cy.get('img').each(($img) => {
      cy.wrap($img).scrollIntoView();
      cy.wrap($img).should(($el) => {
        expect($el[0].complete, `Gambar ${$el.attr('src')} selesai dimuat`).to.eq(true);
        expect($el[0].naturalWidth, `Gambar ${$el.attr('src')} memiliki lebar > 0`).to.be.greaterThan(0);
      });
    });
  });

  it('16. Pengujian Navigasi dari Beranda ke halaman tujuan & kembali ke Beranda', () => {
    // CTA Hero -> Pendaftaran PPDB
    cy.visit('/');
    cy.get('a.tombol-cta-hero.primer').click();
    cy.url().should('include', '/ppdb/pendaftaran');

    // Logo kembali ke Beranda
    cy.get('#tautan-logo-sekolah').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);

    // CTA Sekunder -> Profil Sekolah
    cy.get('a.tombol-cta-hero.sekunder').click();
    cy.url().should('include', '/profil');

    // Kembali ke Beranda & cek link Program Unggulan
    cy.get('#tautan-logo-sekolah').click();
    cy.get('section.seksi-program-unggulan-beranda a[href="/pendidikan/program-unggulan"]').click();
    cy.url().should('include', '/pendidikan/program-unggulan');

    // Kembali ke Beranda & cek link Kontak di Navbar terhubung ke WhatsApp 087711555501
    cy.get('#tautan-logo-sekolah').click();
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    cy.get('.navigasi-desktop a[href="https://wa.me/6287711555501"]')
      .should('be.visible')
      .and('have.attr', 'target', '_blank');
  });

  it('17. Pengujian Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812)', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768, isMobile: false },
      { nama: 'Tablet', w: 768, h: 1024, isMobile: true },
      { nama: 'Mobile', w: 375, h: 812, isMobile: true },
    ];

    viewports.forEach((vp) => {
      cy.viewport(vp.w, vp.h);
      cy.visit('/');
      cy.get('section.seksi-hero-beranda').should('be.visible');
      cy.get('footer.kaki-halaman').should('exist');

      if (vp.isMobile) {
        cy.get('#tombol-hamburger-mobile').should('be.visible');
      } else {
        cy.get('.navigasi-desktop').should('be.visible');
      }

      // Pastikan tidak ada horizontal overflow yang tidak perlu
      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });
    });
  });
});
