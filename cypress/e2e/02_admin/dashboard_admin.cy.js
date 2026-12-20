describe('Pengujian Dashboard Admin — Website SD Qita Purwokerto', () => {
  const loginAdminMelaluiUi = () => {
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        cy.visit('/admin/dashboard', {
          onBeforeLoad(win) {
            win.localStorage.setItem('sd_qita_token', res.body.token);
            win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
          },
        });
      });
    });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('A-B. Tampilan Dashboard, identitas admin, sidebar & kesesuaian 4 kartu statistik dengan API database', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.intercept('GET', '**/api/admin/statistik-dasbor').as('getStats');
    loginAdminMelaluiUi();

    cy.url().should('include', '/admin/dashboard');
    cy.wait('@getStats').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const stats = interception.response.body.data;
      const ks = stats.kartu_statistik;

      // Welcome hero & info admin
      cy.get('.sd-admin-welcome-title').should('be.visible').and('contain.text', 'Selamat Datang');
      cy.get('.sd-admin-sidebar').should('be.visible');

      // 4 Kartu Statistik cocok dengan angka database (gunakan .should agar menunggu render React)
      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').should('have.length', 4);
      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(0).should('contain.text', 'Total Pendaftar');
      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(0).find('.sd-admin-stat-value').should('have.text', String(ks.total_pendaftar.jumlah));

      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(1).should('contain.text', 'Total Siswa Aktif');
      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(1).find('.sd-admin-stat-value').should('have.text', String(ks.total_siswa.jumlah));

      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(2).should('contain.text', 'Tagihan Aktif').and('contain.text', 'Rp');
      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(2).find('.sd-admin-stat-value').should('have.text', String(ks.tagihan_aktif.jumlah));

      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(3).should('contain.text', 'Transaksi Berhasil').and('contain.text', 'Rp');
      cy.get('.sd-admin-stat-grid .sd-admin-stat-card').eq(3).find('.sd-admin-stat-value').should('have.text', String(ks.transaksi_pembayaran.jumlah));
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('C. Pengujian Grafik: Grafik pendaftaran bulanan & status pembayaran tampil sesuai data database', () => {
    cy.intercept('GET', '**/api/admin/statistik-dasbor').as('getStats');
    loginAdminMelaluiUi();

    cy.wait('@getStats').then((interception) => {
      const grafik = interception.response.body.data.grafik;
      const labels = grafik.pendaftaran_bulanan.label || [];
      const sp = grafik.status_pembayaran || {};

      // Grafik 1: Perkembangan Pendaftaran Siswa (12 bulan + tooltip title)
      cy.get('.sd-admin-charts-grid .sd-admin-card').eq(0).should('be.visible').within(() => {
        cy.get('.sd-admin-card-title').should('contain.text', 'Grafik Perkembangan Pendaftaran Siswa');
        labels.forEach((bln, idx) => {
          cy.contains('span', bln).should('be.visible');
          const nilai = Number(grafik.pendaftaran_bulanan.data[idx] || 0);
          cy.get(`[title="${bln}: ${nilai} pendaftar"]`).should('exist');
        });
      });

      // Grafik 2: Status Transaksi Pembayaran
      cy.get('.sd-admin-charts-grid .sd-admin-card').eq(1).should('be.visible').within(() => {
        cy.get('.sd-admin-card-title').should('contain.text', 'Status Transaksi Pembayaran');
        cy.contains('Berhasil / Settled').parent().should('contain.text', `${Number(sp.berhasil ?? 0)} Transaksi`);
        cy.contains('Menunggu Pembayaran').parent().should('contain.text', `${Number(sp.menunggu ?? 0)} Transaksi`);
        cy.contains('Kedaluwarsa / Expired').parent().should('contain.text', `${Number(sp.kedaluwarsa ?? 0)} Transaksi`);
        cy.contains('Gagal / Cancelled').parent().should('contain.text', `${Number(sp.gagal ?? 0)} Transaksi`);
      });
    });
  });

  it('D-E. Pengujian Pendaftar Terbaru & Transaksi Terbaru: cocok dengan DB, tombol detail & Lihat Semua', () => {
    cy.intercept('GET', '**/api/admin/statistik-dasbor').as('getStats');
    loginAdminMelaluiUi();

    cy.wait('@getStats').then((interception) => {
      const tabel = interception.response.body.data.tabel_terbaru;
      const pendaftarList = tabel.pendaftar || [];
      const transaksiList = tabel.transaksi || [];

      // D. Pendaftar PPDB Terbaru
      cy.contains('.sd-admin-card', 'Pendaftar PPDB Terbaru').within(() => {
        if (pendaftarList.length > 0) {
          cy.get('tbody tr').should('have.length', pendaftarList.length);
          cy.get('tbody tr').first().should('contain.text', pendaftarList[0].nama_lengkap_anak);
          cy.get('tbody tr').first().should('contain.text', pendaftarList[0].nomor_registrasi);
          cy.get('tbody tr').first().should('contain.text', pendaftarList[0].status_pendaftaran);
        }
      });

      // E. Transaksi Pembayaran Terbaru
      cy.contains('.sd-admin-card', 'Transaksi Pembayaran Terbaru').within(() => {
        if (transaksiList.length > 0) {
          cy.get('tbody tr').should('have.length', transaksiList.length);
          cy.get('tbody tr').first().should('contain.text', transaksiList[0].nomor_transaksi);
          cy.get('tbody tr').first().should('contain.text', transaksiList[0].nama_siswa);
          cy.get('tbody tr').first().should('contain.text', 'Rp');
          cy.get('tbody tr').first().should('contain.text', transaksiList[0].status_transaksi);
        }
      });

      // Klik Lihat Semua pada Pendaftar Terbaru -> /admin/pendaftaran
      cy.contains('.sd-admin-card', 'Pendaftar PPDB Terbaru').contains('button', 'Lihat Semua').click();
      cy.url().should('include', '/admin/pendaftaran');

      // Kembali ke dashboard, lalu klik Lihat Semua pada Transaksi Terbaru -> /admin/transaksi
      cy.visit('/admin/dashboard');
      cy.contains('.sd-admin-card', 'Transaksi Pembayaran Terbaru').contains('button', 'Lihat Semua').click();
      cy.url().should('include', '/admin/transaksi');
    });
  });

  it('F-G. Pengujian Notifikasi & Navigasi seluruh menu Sidebar', () => {
    loginAdminMelaluiUi();

    // F. Notifikasi
    cy.get('.sd-admin-notif-btn').should('be.visible').click();
    cy.contains('Notifikasi Pembayaran').should('be.visible');
    cy.get('.sd-admin-notif-btn').click();

    // G. Navigasi seluruh menu Sidebar (cek URL tujuan setiap menu)
    const menuRoutes = [
      { label: 'Pendaftaran Siswa Baru', path: '/admin/pendaftaran' },
      { label: 'Wawancara', path: '/admin/wawancara' },
      { label: 'Data Siswa', path: '/admin/siswa' },
      { label: 'Pengguna', path: '/admin/pengguna' },
      { label: 'Tagihan', path: '/admin/tagihan' },
      { label: 'Master Tarif', path: '/admin/master-tarif' },
      { label: 'Transaksi Pembayaran', path: '/admin/transaksi' },
      { label: 'Pengeluaran', path: '/admin/pengeluaran' },
      { label: 'Laporan Admin', path: '/admin/laporan' },
      { label: 'Tabungan', path: '/admin/tabungan' },
      { label: 'Profil Sekolah', path: '/admin/profil-sekolah' },
      { label: 'Dashboard', path: '/admin/dashboard' },
    ];

    menuRoutes.forEach((m) => {
      cy.get('.sd-admin-sidebar').contains('button', m.label).click();
      cy.url().should('include', m.path);
    });
  });

  it('Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768 },
      { nama: 'Tablet', w: 768, h: 1024 },
      { nama: 'Mobile', w: 375, h: 812 },
    ];

    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        viewports.forEach((vp) => {
          const jsErrors = [];
          cy.on('window:before:load', (win) => {
            win.addEventListener('error', (e) => jsErrors.push(e.message));
          });

          cy.viewport(vp.w, vp.h);
          cy.visit('/admin/dashboard', {
            onBeforeLoad(win) {
              win.localStorage.setItem('sd_qita_token', res.body.token);
              win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
            },
          });

          cy.get('.sd-admin-welcome-title').should('be.visible');
          cy.get('.sd-admin-welcome-hero').should(($el) => {
            const minLebar = vp.w <= 768 ? vp.w - 60 : vp.w - 340;
            expect($el[0].getBoundingClientRect().width).to.be.greaterThan(minLebar);
          });
          cy.get('.sd-admin-stat-grid .sd-admin-stat-card').first().should('be.visible');

          cy.window().then((win) => {
            const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
            expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
          });

          cy.wrap(jsErrors).should('have.length', 0);
        });
      });
    });
  });
});
