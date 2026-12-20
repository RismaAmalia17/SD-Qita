describe('Pengujian Halaman Login Admin — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-6 & 24. Pengujian Tampilan: Halaman Login dibuka, logo SD Qita, input & toggle password', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.visit('/');
    cy.get('#tombol-navbar-login').should('be.visible').click();
    cy.url().should('include', '/login');

    cy.get('.kotak-kartu-login').should('be.visible').within(() => {
      cy.get('[role="tablist"]').should('not.exist');
      cy.get('img.gambar-logo-login')
        .should('be.visible')
        .and('have.attr', 'src', '/aset/logo_sd_qita.png')
        .and(($img) => {
          expect($img[0].complete).to.eq(true);
          expect($img[0].naturalWidth).to.be.greaterThan(0);
        });
      cy.get('h1.judul-login-sekolah').should('be.visible').and('contain.text', 'Portal Masuk SD Qita');
      cy.get('input[name="identitas"]').should('be.visible').and('be.enabled');
      cy.get('input[name="kata_sandi"]')
        .should('be.visible')
        .and('have.attr', 'type', 'password');

      // Toggle tampil/sembunyikan kata sandi (Skenario 6)
      cy.get('.tombol-toggle-sandi').should('be.visible').click();
      cy.get('input[name="kata_sandi"]').should('have.attr', 'type', 'text');
      cy.get('.tombol-toggle-sandi').click();
      cy.get('input[name="kata_sandi"]').should('have.attr', 'type', 'password');

      cy.get('#tombol-submit-login').should('be.visible').and('be.enabled').and('contain.text', 'Masuk ke Sistem');
    });

    cy.screenshot('tampilan-login-setelah-diperbaiki');
    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('Login Siswa/Wali melalui formulir /login tetap berfungsi & mengarahkan ke /siswa/dashboard', () => {
    cy.env(['SISWA_USERNAME', 'SISWA_PASSWORD']).then(({ SISWA_USERNAME, SISWA_PASSWORD }) => {
      cy.intercept('POST', '**/api/auth/login').as('loginSiswa');
      cy.visit('/login');

      cy.get('input[name="identitas"]').type(SISWA_USERNAME);
      cy.get('input[name="kata_sandi"]').type(SISWA_PASSWORD, { log: false });
      cy.get('#tombol-submit-login').click();

      cy.wait('@loginSiswa').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.sukses).to.eq(true);
        expect(interception.response.body.peran).to.eq('siswa');
      });

      cy.url().should('include', '/siswa/dashboard');
    });
  });

  it('13-18 & 25. Pengujian Login Gagal: username tidak terdaftar, password salah & kolom wajib kosong', () => {
    cy.env(['ADMIN_USERNAME']).then(({ ADMIN_USERNAME }) => {
      cy.intercept('POST', '**/api/auth/login').as('loginReq');
      cy.visit('/login');

      // 15-16. Submit kosong -> HTML5 required menahan submit
      cy.get('#tombol-submit-login').click();
      cy.get('input[name="identitas"]:invalid').should('have.length', 1);

      // Password kosong saat username diisi
      cy.get('input[name="identitas"]').type(ADMIN_USERNAME);
      cy.get('#tombol-submit-login').click();
      cy.get('input[name="kata_sandi"]:invalid').should('have.length', 1);

      // 13. Username tidak terdaftar
      cy.get('input[name="identitas"]').clear().type('pengguna_tidak_ada_999');
      cy.get('input[name="kata_sandi"]').clear().type('kredensial_salah_uji', { log: false });
      cy.get('#tombol-submit-login').click();

      cy.wait('@loginReq').its('response.statusCode').should('be.oneOf', [401, 404, 422]);
      cy.get('.kotak-notif-galat').should('be.visible');
      cy.url().should('include', '/login');
      cy.window().then((win) => {
        expect(win.localStorage.getItem('sd_qita_token')).to.be.null;
      });

      // 14. Username valid, password salah
      cy.get('input[name="identitas"]').clear().type(ADMIN_USERNAME);
      cy.get('input[name="kata_sandi"]').clear().type('sandi_keliru_uji', { log: false });
      cy.get('#tombol-submit-login').click();

      cy.wait('@loginReq').its('response.statusCode').should('be.oneOf', [401, 422]);
      cy.get('.kotak-notif-galat').should('be.visible').invoke('text').then((msg) => {
        expect(msg).to.not.include('sandi_keliru_uji');
      });
      cy.url().should('include', '/login');
    });
  });

  it('7-12, 19-20 & 26-29. Login Admin berhasil, JWT valid, persistensi sesi (navigasi/refresh) & Logout', () => {
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.intercept('POST', '**/api/auth/login').as('loginAdmin');
      cy.visit('/login');

      cy.get('input[name="identitas"]').type(ADMIN_USERNAME);
      cy.get('input[name="kata_sandi"]').type(ADMIN_PASSWORD, { log: false });
      cy.get('#tombol-submit-login').click();

      cy.wait('@loginAdmin').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.sukses).to.eq(true);
        expect(interception.response.body.token).to.match(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);
        expect(interception.response.body.pengguna.peran).to.eq('admin');
      });

      // 10-12. Berhasil masuk & diarahkan ke Dashboard Admin
      cy.url().should('include', '/admin/dashboard');
      cy.window().then((win) => {
        const token = win.localStorage.getItem('sd_qita_token');
        const pengguna = JSON.parse(win.localStorage.getItem('sd_qita_pengguna') || '{}');
        expect(token).to.be.a('string').and.not.be.empty;
        expect(pengguna.peran).to.eq('admin');
        expect(pengguna.nama_pengguna).to.eq(ADMIN_USERNAME);

        // 20. Verifikasi token JWT diterima backend terproteksi
        cy.request({
          method: 'GET',
          url: 'http://127.0.0.1:5000/api/profil',
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.sukses).to.eq(true);
        });
      });

      // 26-28. Berpindah halaman & refresh tidak menghilangkan sesi admin
      cy.visit('/');
      cy.visit('/admin/dashboard');
      cy.reload();
      cy.url().should('include', '/admin/dashboard');
      cy.get('.sd-admin-logout-btn').should('be.visible');

      // 29. Logout mengakhiri sesi & kembali ke /login
      cy.get('.sd-admin-logout-btn').click();
      cy.url().should('include', '/login');
      cy.window().then((win) => {
        expect(win.localStorage.getItem('sd_qita_token')).to.be.null;
        expect(win.localStorage.getItem('sd_qita_pengguna')).to.be.null;
      });
    });
  });

  it('21-23. Keamanan Akses: Tanpa login, role non-admin & token tidak valid ditolak', () => {
    // 21. Akses /admin/dashboard tanpa autentikasi -> redirect ke /login
    cy.visit('/admin/dashboard');
    cy.url().should('include', '/login');

    // 23. Token tidak valid ditolak backend (401)
    cy.request({
      method: 'GET',
      url: 'http://127.0.0.1:5000/api/profil',
      headers: { Authorization: 'Bearer token.tidak.valid' },
      failOnStatusCode: false,
    }).its('status').should('eq', 401);

    // 22. Akun non-admin (siswa) tidak dapat mengakses /admin/dashboard & API admin
    cy.env(['SISWA_USERNAME', 'SISWA_PASSWORD']).then(({ SISWA_USERNAME, SISWA_PASSWORD }) => {
      if (SISWA_USERNAME && SISWA_PASSWORD) {
        cy.request({
          method: 'POST',
          url: 'http://127.0.0.1:5000/api/auth/login',
          body: { identitas: SISWA_USERNAME, kata_sandi: SISWA_PASSWORD },
          failOnStatusCode: false,
        }).then((res) => {
          if (res.status === 200 && res.body.token) {
            cy.request({
              method: 'GET',
              url: 'http://127.0.0.1:5000/api/admin/pendaftaran',
              headers: { Authorization: `Bearer ${res.body.token}` },
              failOnStatusCode: false,
            }).its('status').should('be.oneOf', [401, 403]);

            cy.visit('/login', {
              onBeforeLoad(win) {
                win.localStorage.setItem('sd_qita_token', res.body.token);
                win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
              },
            });
            cy.visit('/admin/dashboard');
            cy.url().should('not.include', '/admin/dashboard');
          }
        });
      }
    });
  });

  it('Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768 },
      { nama: 'Tablet', w: 768, h: 1024 },
      { nama: 'Mobile', w: 375, h: 812 },
    ];

    viewports.forEach((vp) => {
      const jsErrors = [];
      cy.on('window:before:load', (win) => {
        win.addEventListener('error', (e) => jsErrors.push(e.message));
      });

      cy.viewport(vp.w, vp.h);
      cy.visit('/login');

      cy.get('.kotak-kartu-login').should('be.visible');
      cy.get('input[name="identitas"]').should('be.visible');
      cy.get('input[name="kata_sandi"]').should('be.visible');
      cy.get('#tombol-submit-login').should('be.visible');

      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });

      cy.wrap(jsErrors).should('have.length', 0);
    });
  });
});
