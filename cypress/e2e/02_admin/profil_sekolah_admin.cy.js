describe('Pengujian Modul Profil Sekolah (Admin) — Website SD Qita Purwokerto', () => {
  const loginDanBukaProfil = () => {
    cy.visit('/login', { timeout: 90000 });
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.loginAdminApi(ADMIN_USERNAME, ADMIN_PASSWORD);
    });
    cy.intercept({ method: 'GET', url: /\/api\/admin\/profil-sekolah$/ }).as('getProfilSekolah');
    cy.visit('/admin/profil-sekolah', { timeout: 90000 });
    return cy.wait('@getProfilSekolah', { timeout: 25000 });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1. Tampilan Informasi Profil Sekolah Lengkap Sesuai Data DB Aktual (Read-Only)', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginDanBukaProfil().then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.sukses).to.eq(true);
      const p = interception.response.body.data;

      cy.url().should('include', '/admin/profil-sekolah');
      cy.contains('.sd-admin-card-title', 'Informasi & Profil Sekolah').should('be.visible');

      // Verifikasi seluruh field identitas, kontak, alamat & profil tampil sesuai data database
      cy.contains('.sd-form-group', 'Nama Sekolah Resmi')
        .find('input')
        .should('have.value', p.nama_sekolah);
      cy.get('input[placeholder="NPSN"]').should('have.value', p.npsn);
      cy.get('input[placeholder="Akreditasi"]').should('have.value', p.akreditasi);
      cy.contains('.sd-form-group', 'Nama Kepala Sekolah')
        .find('input')
        .should('have.value', p.nama_kepala_sekolah);
      cy.contains('.sd-form-group', 'Nomor Telepon / WhatsApp Resmi')
        .find('input')
        .should('have.value', p.nomor_telepon);
      cy.contains('.sd-form-group', 'Email Resmi')
        .find('input[type="email"]')
        .should('have.value', p.email_resmi);
      cy.contains('.sd-form-group', 'Alamat Lengkap & Lokasi Sekolah')
        .find('textarea')
        .should('have.value', p.alamat_lengkap);
      cy.contains('.sd-form-group', 'Visi Sekolah')
        .find('textarea')
        .should('have.value', p.visi);
      cy.contains('.sd-form-group', 'Misi Sekolah')
        .find('textarea')
        .should('have.value', p.misi);
      cy.contains('.sd-form-group', 'Sejarah Singkat & Komitmen SD Qita')
        .find('textarea')
        .should('have.value', p.sejarah_singkat);
      cy.contains('.sd-form-group', 'Sambutan Kepala Sekolah')
        .find('textarea')
        .should('have.value', p.sambutan_kepala_sekolah);

      // Verifikasi komponen upload logo tidak tersedia pada halaman /admin/profil-sekolah (N/A)
      cy.get('input[type="file"]').should('not.exist');
      cy.contains('button', 'Simpan Perubahan Profil Sekolah').should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('2. Validasi Formulir (Nama Sekolah Wajib & Format Email), Uji Simpan Idempoten & Payload Edit (Tanpa Mengubah Data Asli)', () => {
    loginDanBukaProfil().then((interception) => {
      const p = interception.response.body.data;

      // 1. Validasi Nama Sekolah Resmi wajib diisi (HTML5 required mencegah request PUT)
      cy.contains('.sd-form-group', 'Nama Sekolah Resmi').find('input').clear();
      cy.contains('button', 'Simpan Perubahan Profil Sekolah').click();
      cy.contains('.sd-form-group', 'Nama Sekolah Resmi').find('input:invalid').should('have.length', 1);

      // Kembalikan Nama Sekolah Resmi & uji validasi format Email Resmi
      cy.contains('.sd-form-group', 'Nama Sekolah Resmi').find('input').type(p.nama_sekolah);
      cy.contains('.sd-form-group', 'Email Resmi').find('input[type="email"]').clear().type('email-tidak-valid');
      cy.contains('button', 'Simpan Perubahan Profil Sekolah').click();
      cy.contains('.sd-form-group', 'Email Resmi').find('input[type="email"]:invalid').should('have.length', 1);

      // Kembalikan email asli
      cy.contains('.sd-form-group', 'Email Resmi').find('input[type="email"]').clear().type(p.email_resmi);

      // 2. Uji endpoint PUT /api/admin/profil-sekolah secara nyata dengan nilai asli yang idempoten (0 perubahan data sekolah)
      cy.intercept({ method: 'PUT', url: /\/api\/admin\/profil-sekolah$/ }).as('simpanProfilNyata');
      cy.contains('button', 'Simpan Perubahan Profil Sekolah').click();
      cy.wait('@simpanProfilNyata').then((putRes) => {
        expect(putRes.response.statusCode).to.eq(200);
        expect(putRes.response.body.sukses).to.eq(true);
        expect(putRes.request.body.nama_sekolah).to.eq(p.nama_sekolah);
      });
      cy.contains('Profil sekolah berhasil diperbarui.').should('be.visible');

      // 3. Uji perubahan field di UI form memicu payload PUT yang sesuai (simulasi mock agar data sekolah asli tidak berubah)
      cy.intercept(
        { method: 'PUT', url: /\/api\/admin\/profil-sekolah$/, times: 1 },
        (req) => {
          expect(req.body.nama_kepala_sekolah).to.eq('Ust. Ahmad Fauzan, M.Pd.');
          expect(req.body.nomor_telepon).to.eq('087711555501');
          req.reply({
            statusCode: 200,
            body: { sukses: true, pesan: 'Profil sekolah berhasil diperbarui.', data: req.body },
          });
        }
      ).as('simpanProfilMockEdit');

      cy.contains('.sd-form-group', 'Nama Kepala Sekolah').find('input').clear().type('Ust. Ahmad Fauzan, M.Pd.');
      cy.contains('.sd-form-group', 'Nomor Telepon / WhatsApp Resmi').find('input').clear().type('087711555501');
      cy.contains('button', 'Simpan Perubahan Profil Sekolah').click();
      cy.wait('@simpanProfilMockEdit');
      cy.contains('Profil sekolah berhasil diperbarui.').should('be.visible');

      // Reload & pastikan data asli di DB tetap utuh tidak berubah
      cy.intercept({ method: 'GET', url: /\/api\/admin\/profil-sekolah$/ }).as('getProfilReload');
      cy.reload();
      cy.wait('@getProfilReload', { timeout: 25000 }).then((reRes) => {
        expect(reRes.response.body.data.nama_kepala_sekolah).to.eq(p.nama_kepala_sekolah);
        expect(reRes.response.body.data.nomor_telepon).to.eq(p.nomor_telepon);
      });
    });
  });

  it('3. Error Handling (Simulasi Mock HTTP 500) & Responsivitas Desktop, Tablet & Mobile', () => {
    cy.visit('/login', { timeout: 90000 });
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.loginAdminApi(ADMIN_USERNAME, ADMIN_PASSWORD);
    });

    // 1. Simulasi GET profil gagal (HTTP 500) tidak menimbulkan white screen
    cy.intercept({ method: 'GET', url: /\/api\/admin\/profil-sekolah$/, times: 1 }, {
      statusCode: 500,
      body: { sukses: false, pesan: 'Gagal memuat profil.' },
    }).as('errGetProfil');
    cy.visit('/admin/profil-sekolah', { timeout: 90000 });
    cy.wait('@errGetProfil');
    cy.contains('.sd-admin-card-title', 'Informasi & Profil Sekolah').should('be.visible');

    // 2. Muat data asli kembali & simulasi gagal simpan (PUT 500)
    cy.intercept({ method: 'GET', url: /\/api\/admin\/profil-sekolah$/ }).as('realProfil');
    cy.visit('/admin/profil-sekolah', { timeout: 90000 });
    cy.wait('@realProfil', { timeout: 25000 });

    cy.intercept({ method: 'PUT', url: /\/api\/admin\/profil-sekolah$/, times: 1 }, {
      statusCode: 500,
      body: { sukses: false, pesan: 'Gagal menyimpan profil sekolah.' },
    }).as('errPutProfil');
    cy.contains('button', 'Simpan Perubahan Profil Sekolah').click();
    cy.wait('@errPutProfil');
    cy.contains('Gagal menyimpan profil sekolah.').should('be.visible');

    // 3. Responsivitas Desktop (1366x768), Tablet (768x1024), Mobile (375x812)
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
      cy.intercept({ method: 'GET', url: /\/api\/admin\/profil-sekolah$/ }).as(`prof_${vp.nama}`);
      cy.visit('/admin/profil-sekolah', { timeout: 90000 });
      cy.wait(`@prof_${vp.nama}`, { timeout: 25000 });

      cy.contains('.sd-admin-card-title', 'Informasi & Profil Sekolah').should('be.visible');
      cy.contains('button', 'Simpan Perubahan Profil Sekolah').should('be.visible');

      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });

      cy.wrap(jsErrors).should('have.length', 0);
    });
  });
});
