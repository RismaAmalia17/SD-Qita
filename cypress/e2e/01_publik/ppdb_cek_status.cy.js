describe('Pengujian Halaman Cek Status PPDB — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-4. Pengujian Tampilan: Navigasi dari Navbar, judul, petunjuk, kolom input & tombol Cek Status', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'PPDB').click();
    cy.get('.navigasi-desktop a[href="/ppdb/cek-status"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/ppdb/cek-status"]').click();
    cy.url().should('include', '/ppdb/cek-status');

    cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Pengecekan Status Pendaftaran');
    cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');
    cy.get('.kotak-pencarian-status-premium').within(() => {
      cy.get('h2.judul-seksi-besar').should('be.visible').and('contain.text', 'Masukkan Nomor Registrasi');
      cy.get('p.keterangan-seksi-tengah').should('be.visible').and('contain.text', 'REG-2026-1001');
      cy.get('#input-nomor-registrasi-page').should('be.visible').and('be.enabled');
      cy.get('#tombol-submit-cek-status').should('be.visible').and('be.enabled').and('contain.text', 'Periksa Status');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('5-10 & 18-20. Pencarian status valid, kecocokan DB, perbedaan status bayar & perlindungan data pribadi', () => {
    cy.intercept('GET', '**/api/umum/cek-status-pendaftaran/*').as('cekStatus');
    cy.visit('/ppdb/cek-status');

    // 1. Cek data belum lunas (REG-2026-7792)
    cy.get('#input-nomor-registrasi-page').type('REG-2026-7792');
    cy.get('#tombol-submit-cek-status').click();

    cy.wait('@cekStatus').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const dbData = interception.response.body.data;

      cy.get('.kartu-hasil-status-resmi').scrollIntoView().should('be.visible').within(() => {
        cy.get('.nama-calon-teks').should('contain.text', dbData.nama_lengkap_anak);
        cy.get('.lencana-status-kuning').should('contain.text', 'Menunggu Bayar');
        cy.contains('.lencana-kategori-monokrom', dbData.status_pendaftaran).should('be.visible');
        cy.contains('.nilai-rincian-status', dbData.nomor_registrasi).should('be.visible');
        cy.contains('.nilai-rincian-status', dbData.status_pembayaran).should('be.visible');
        cy.get(`a[href="/ppdb/pembayaran/${dbData.nomor_registrasi}"]`).should('be.visible');
        cy.get('.keterangan-keamanan-data').should('be.visible');

        // Pastikan data sensitif (NIK, WA, Alamat) tidak diekspos di halaman publik
        cy.root().invoke('text').then((teksKartu) => {
          if (dbData.nik_anak) expect(teksKartu).to.not.include(dbData.nik_anak);
          if (dbData.nomor_whatsapp) expect(teksKartu).to.not.include(dbData.nomor_whatsapp);
          if (dbData.alamat_domisili) expect(teksKartu).to.not.include(dbData.alamat_domisili);
        });
      });
    });

    // 2. Cek data sudah lunas (REG-2026-1953) & pastikan tidak tertukar
    cy.get('#input-nomor-registrasi-page').clear().type('REG-2026-1953');
    cy.get('#tombol-submit-cek-status').click();

    cy.wait('@cekStatus').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const dbData = interception.response.body.data;

      cy.get('.kartu-hasil-status-resmi').scrollIntoView().should('be.visible').within(() => {
        cy.get('.nama-calon-teks')
          .should('contain.text', dbData.nama_lengkap_anak)
          .and('not.contain.text', 'Muhammad Farhan');
        cy.get('.lencana-status-hijau').should('contain.text', 'Biaya Lunas');
        cy.contains('.nilai-rincian-status', 'Lunas').should('be.visible');
        cy.get(`a[href="/ppdb/bukti/${dbData.nomor_registrasi}"]`).should('be.visible');
      });
    });
  });

  it('11-17. Pengujian Validasi: input kosong, spasi, nomor tidak terdaftar & format tidak valid tanpa error JS', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.intercept('GET', '**/api/umum/cek-status-pendaftaran/*').as('cekStatus');
    cy.visit('/ppdb/cek-status');

    // 11-12a. Submit kosong -> validasi HTML5 required
    cy.get('#tombol-submit-cek-status').click();
    cy.get('#input-nomor-registrasi-page:invalid').should('have.length', 1);

    // 11-12b. Submit spasi saja -> validasi JS menampilkan pesan
    cy.get('#input-nomor-registrasi-page').type('   ');
    cy.get('#tombol-submit-cek-status').click();
    cy.get('.kotak-galat-pencarian').should('be.visible').and('contain.text', 'Silakan masukkan nomor registrasi terlebih dahulu.');

    // 13-14. Nomor registrasi tidak terdaftar
    cy.get('#input-nomor-registrasi-page').clear().type('REG-2026-0000');
    cy.get('#tombol-submit-cek-status').click();
    cy.wait('@cekStatus').its('response.statusCode').should('eq', 404);
    cy.get('.kotak-galat-pencarian').should('be.visible').and('contain.text', 'Nomor registrasi tidak ditemukan.');

    // 15-17. Format tidak valid -> ditangani dengan aman tanpa crash
    cy.get('#input-nomor-registrasi-page').clear().type('INVALID-FORMAT-123');
    cy.get('#tombol-submit-cek-status').click();
    cy.wait('@cekStatus').its('response.statusCode').should('eq', 404);
    cy.get('.kotak-galat-pencarian').should('be.visible');

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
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
      cy.visit('/ppdb/cek-status');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('#input-nomor-registrasi-page').should('be.visible');
      cy.get('#tombol-submit-cek-status').should('be.visible');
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
