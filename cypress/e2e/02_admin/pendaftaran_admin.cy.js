describe('Pengujian Halaman Pendaftaran Siswa Baru (Admin) — Website SD Qita Purwokerto', () => {
  const loginKePendaftaran = () => {
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: 'http://127.0.0.1:5000/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        cy.visit('/admin/pendaftaran', {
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

  it('A & B. Tampilan data pendaftar sesuai DB, pencarian nama/no. registrasi & filter status', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.intercept('GET', '**/api/admin/pendaftaran*').as('getPendaftaran');
    loginKePendaftaran();

    cy.url().should('include', '/admin/pendaftaran');
    cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Pendaftaran Siswa Baru (PPDB)');

    cy.wait('@getPendaftaran').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const listDb = interception.response.body.data || [];
      expect(listDb.length).to.be.greaterThan(0);

      cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
      cy.get('.sd-admin-table tbody tr').first().within(() => {
        cy.contains(listDb[0].nomor_registrasi).should('be.visible');
        cy.contains(listDb[0].nama_lengkap_anak).should('be.visible');
        cy.contains(listDb[0].status_pendaftaran).should('be.visible');
      });

      // 11. Cari berdasarkan nama
      cy.get('.sd-admin-search-input').type(listDb[0].nama_lengkap_anak.slice(0, 6), { delay: 0 });
      cy.wait(400);
      cy.get('.sd-admin-table tbody').should('contain.text', listDb[0].nama_lengkap_anak);

      // 12. Cari berdasarkan nomor registrasi
      cy.get('.sd-admin-search-input').clear().wait(400).type(listDb[0].nomor_registrasi, { delay: 0 });
      cy.wait(400);
      cy.get('.sd-admin-table tbody').should('contain.text', listDb[0].nomor_registrasi);

      // 14. Pencarian tidak tersedia
      cy.get('.sd-admin-search-input').clear().wait(400).type('ZZZ999', { delay: 50 });
      cy.contains('Tidak ada data pendaftaran yang sesuai dengan pencarian atau filter.', { timeout: 15000 }).should('be.visible');

      // 15. Filter status pendaftaran
      cy.get('.sd-admin-search-input').clear().wait(400);
      cy.get('.sd-admin-filter-group select').eq(0).select('Menunggu Verifikasi');
      cy.get('.sd-admin-table tbody').should('contain.text', 'Menunggu Verifikasi');
      cy.get('.sd-admin-filter-group select').eq(0).select('');
      cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('C, D, E & F. Validasi tambah, detail, edit, ubah status, persistensi DB setelah refresh & hapus aman', () => {
    const namaAwal = `Cypress Admin Uji ${Date.now()}`;
    const namaEdit = `${namaAwal} Diedit`;

    cy.intercept('GET', '**/api/admin/pendaftaran*').as('getPendaftaran');
    cy.intercept('POST', '**/api/admin/pendaftaran').as('postPendaftaran');
    cy.intercept('PUT', '**/api/admin/pendaftaran/*/status').as('putStatus');
    cy.intercept('PUT', '**/api/admin/pendaftaran/*').as('putPendaftaran');
    cy.intercept('DELETE', '**/api/admin/pendaftaran/*').as('deletePendaftaran');

    loginKePendaftaran();
    cy.wait('@getPendaftaran');

    // D.24-25. Buka modal tambah & uji validasi wajib kosong
    cy.contains('button', 'Tambah Pendaftar Baru').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Tambah Calon Siswa Baru').should('be.visible');
      cy.contains('button', 'Simpan Data').click();
      cy.get('input:invalid').should('have.length.at.least', 1);

      // D.26-27. Isi data pengujian yang valid & simpan
      cy.get('input').eq(0).type(namaAwal);
      cy.get('input').eq(1).type('CyUji');
      cy.get('input').eq(2).type('Purwokerto');
      cy.get('input[type="date"]').type('2019-07-10');
      cy.get('input').eq(4).type('Wali Cypress Uji');
      cy.get('input').eq(5).type('081233334444');
      cy.get('textarea').type('Jl. Pengujian Admin No. 10');
      cy.contains('button', 'Simpan Data').click();
    });

    cy.wait('@postPendaftaran').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.wait('@getPendaftaran');
    cy.get('.sd-admin-table tbody').should('contain.text', namaAwal);

    // C.18-23 & D.28-30. Buka detail/edit data uji, verifikasi isi & ubah nama
    cy.contains('.sd-admin-table tbody tr', namaAwal).find('button[title="Edit & Detail"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Edit Data Calon Siswa & Wali').should('be.visible');
      cy.get('input').eq(0).should('have.value', namaAwal).clear().type(namaEdit);
      cy.get('input').eq(4).should('have.value', 'Wali Cypress Uji');
      cy.get('input').eq(5).should('have.value', '081233334444');
      cy.contains('button', 'Simpan Data').click();
    });

    cy.wait('@putPendaftaran').its('response.statusCode').should('eq', 200);
    cy.wait('@getPendaftaran');

    // D.30. Refresh halaman & pastikan perubahan tersimpan di database
    cy.reload();
    cy.wait('@getPendaftaran');
    cy.get('.sd-admin-table tbody').should('contain.text', namaEdit);

    // E.31-35. Ubah status pendaftaran menjadi Diverifikasi & verifikasi setelah reload
    cy.contains('.sd-admin-table tbody tr', namaEdit).find('button[title="Ubah Status"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Perbarui Status Pendaftaran').should('be.visible');
      cy.get('select').select('Diverifikasi');
      cy.get('textarea').type('Berkas diverifikasi oleh Cypress.');
      cy.contains('button', 'Perbarui Status').click();
    });

    cy.wait('@putStatus').its('response.statusCode').should('eq', 200);
    cy.wait('@getPendaftaran');
    cy.reload();
    cy.wait('@getPendaftaran');
    cy.contains('.sd-admin-table tbody tr', namaEdit).should('contain.text', 'Diverifikasi');

    // F.36-40. Uji konfirmasi hapus, batal hapus tidak menghapus data, lalu hapus permanen data uji
    cy.contains('.sd-admin-table tbody tr', namaEdit).find('button[title="Hapus"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Konfirmasi Hapus').should('be.visible');
      cy.contains(namaEdit).should('be.visible');
      cy.contains('button', 'Batal').click();
    });
    cy.get('.sd-admin-table tbody').should('contain.text', namaEdit);

    cy.contains('.sd-admin-table tbody tr', namaEdit).find('button[title="Hapus"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('button', 'Ya, Hapus Permanen').click();
    });

    cy.wait('@deletePendaftaran').its('response.statusCode').should('eq', 200);
    cy.wait('@getPendaftaran');
    cy.get('.sd-admin-table tbody').should('not.contain.text', namaEdit);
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
        url: 'http://127.0.0.1:5000/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        viewports.forEach((vp) => {
          const jsErrors = [];
          cy.on('window:before:load', (win) => {
            win.addEventListener('error', (e) => jsErrors.push(e.message));
          });

          cy.viewport(vp.w, vp.h);
          cy.visit('/admin/pendaftaran', {
            onBeforeLoad(win) {
              win.localStorage.setItem('sd_qita_token', res.body.token);
              win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
            },
          });

          cy.get('.sd-admin-card-title').should('be.visible');
          cy.get('.sd-admin-table-container').should('be.visible');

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
