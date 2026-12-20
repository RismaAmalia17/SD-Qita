describe('Pengujian Modul Data Siswa (Admin) — Website SD Qita Purwokerto', () => {
  const loginAdmin = () => {
    return cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      return cy.request({
        method: 'POST',
        url: 'http://127.0.0.1:5000/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        return res.body;
      });
    });
  };

  const bukaHalamanSiswa = (authData) => {
    cy.visit('/admin/siswa', {
      onBeforeLoad(win) {
        win.localStorage.setItem('sd_qita_token', authData.token);
        win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
      },
    });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('A. Tampilan & Data Siswa: halaman terbuka, data sesuai API, kondisi kosong & error server ditangani', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/siswa*').as('getSiswa');
      bukaHalamanSiswa(authData);

      cy.url().should('include', '/admin/siswa');
      cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Data Siswa SD Qita');

      cy.wait('@getSiswa').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        const listDb = interception.response.body.data || [];
        expect(listDb.length).to.be.greaterThan(0);

        cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
        cy.get('.sd-admin-table tbody tr').first().within(() => {
          cy.contains(listDb[0].nisn).should('be.visible');
          cy.contains(listDb[0].nama_lengkap).should('be.visible');
          cy.contains(listDb[0].kelas).should('be.visible');
          cy.contains(listDb[0].status_siswa).should('be.visible');
        });
      });

      // Kondisi data kosong
      cy.intercept('GET', '**/api/admin/siswa*', {
        statusCode: 200,
        body: { sukses: true, total: 0, data: [] },
      }).as('getSiswaKosong');
      cy.visit('/admin/siswa', {
        onBeforeLoad(win) {
          win.localStorage.setItem('sd_qita_token', authData.token);
          win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
        },
      });
      cy.wait('@getSiswaKosong');
      cy.contains('Tidak ada data siswa yang sesuai dengan kriteria pencarian.').should('be.visible');

      // Kegagalan pemuatan data (500) tidak menyebabkan crash JS
      cy.intercept('GET', '**/api/admin/siswa*', {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal memuat siswa (simulasi error server).' },
      }).as('getSiswaError');
      cy.visit('/admin/siswa', {
        onBeforeLoad(win) {
          win.localStorage.setItem('sd_qita_token', authData.token);
          win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
        },
      });
      cy.wait('@getSiswaError');
      cy.get('.sd-admin-card-title').should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('B. Pencarian & Filter: cari nama, no. registrasi, tanpa hasil, filter kelas, status & kombinasi', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/siswa*').as('getSiswa');
      bukaHalamanSiswa(authData);

      cy.wait('@getSiswa').then((interception) => {
        const listDb = interception.response.body.data || [];
        expect(listDb.length).to.be.greaterThan(0);
        const target = listDb[0];

        // Pencarian berdasarkan nama siswa
        const kataNama = target.nama_lengkap.slice(0, 6);
        cy.intercept('GET', `**/api/admin/siswa*${new URLSearchParams({ cari: kataNama }).toString()}*`).as('cariNama');
        cy.get('.sd-admin-search-input').type(kataNama, { delay: 0 });
        cy.wait('@cariNama');
        cy.get('.sd-admin-table tbody').should('contain.text', target.nama_lengkap);

        // Pencarian berdasarkan nomor registrasi
        cy.intercept('GET', `**/api/admin/siswa*${new URLSearchParams({ cari: target.nomor_registrasi }).toString()}*`).as('cariReg');
        cy.get('.sd-admin-search-input').clear().type(target.nomor_registrasi, { delay: 0 });
        cy.wait('@cariReg');
        cy.get('.sd-admin-table tbody').should('contain.text', target.nama_lengkap);

        // Pencarian tanpa hasil
        cy.intercept('GET', '**/api/admin/siswa*cari=ZZZ999*').as('cariKosong');
        cy.get('.sd-admin-search-input').clear().type('ZZZ999', { delay: 0 });
        cy.wait('@cariKosong').its('response.body.total').should('eq', 0);
        cy.contains('Tidak ada data siswa yang sesuai dengan kriteria pencarian.', { timeout: 10000 }).should('be.visible');

        // Filter kelas & status + kombinasi pencarian
        cy.get('.sd-admin-search-input').clear();
        cy.get('.sd-admin-filter-group select').eq(0).select(target.kelas);
        cy.get('.sd-admin-filter-group select').eq(1).select(target.status_siswa);
        const kataKombinasi = target.nama_lengkap.slice(0, 5);
        cy.intercept('GET', `**/api/admin/siswa*${new URLSearchParams({ cari: kataKombinasi }).toString()}*`).as('cariKombinasi');
        cy.get('.sd-admin-search-input').type(kataKombinasi, { delay: 0 });
        cy.wait('@cariKombinasi');
        cy.get('.sd-admin-table tbody').should('contain.text', target.nama_lengkap);

        // Reset filter & pencarian ke kondisi awal
        cy.intercept('GET', '**/api/admin/siswa').as('getSiswaReset');
        cy.get('.sd-admin-search-input').clear();
        cy.get('.sd-admin-filter-group select').eq(0).select('');
        cy.get('.sd-admin-filter-group select').eq(1).select('');
        cy.wait('@getSiswaReset').then((resetInterception) => {
          const resetList = resetInterception.response.body.data || [];
          cy.get('.sd-admin-table tbody tr').should('have.length', resetList.length);
          cy.get('.sd-admin-table tbody').should('contain.text', target.nama_lengkap);
        });
      });
    });
  });

  it('C. Tambah Siswa via Modal UI: validasi kolom wajib & penyimpanan data baru', () => {
    const uniq = Date.now().toString().slice(-6);
    const namaBaru = `[CYPRESS-TEST] Siswa Baru ${uniq}`;

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/siswa*').as('getSiswa');
      cy.intercept('POST', '**/api/admin/siswa').as('postSiswa');
      bukaHalamanSiswa(authData);
      cy.wait('@getSiswa');

      // Buka modal Tambah Data Siswa Baru
      cy.contains('button', 'Tambah Data Siswa').should('be.visible').click();
      cy.get('.sd-admin-modal').should('be.visible').within(() => {
        cy.contains('h3', 'Tambah Data Siswa Baru').should('be.visible');

        // Validasi kolom wajib kosong
        cy.contains('button', 'Simpan Data Siswa').click();
        cy.get('input:invalid').should('have.length.at.least', 1);

        // Isi seluruh field yang tersedia pada modal
        cy.get('input[placeholder="Contoh: 0192837461"]').type(`99${uniq}01`);
        cy.get('input[placeholder="Contoh: REG-2026-1953"]').type(`REG-CY-${uniq}`);
        cy.get('.sd-form-group').contains('Nama Lengkap Siswa').parent().find('input').type(namaBaru);
        cy.get('.sd-form-group').contains('Nama Panggilan').parent().find('input').type('CySiswa');
        cy.get('.sd-form-group').contains('Jenis Kelamin').parent().find('select').select('Perempuan');
        cy.get('.sd-form-group').contains('Kelas').parent().find('select').select('Kelas 1 Firdaus');
        cy.get('.sd-form-group').contains('Program').parent().find('select').select('Reguler Bilingual Berkarakter');
        cy.get('.sd-form-group').contains('Nama Orang Tua / Wali').parent().find('input').type('[CYPRESS-TEST] Wali');
        cy.get('.sd-form-group').contains('Nomor WhatsApp').parent().find('input').type('081234560001');
        cy.get('.sd-form-group').contains('Alamat Rumah').parent().find('textarea').type('Jl. Pengujian Cypress No. 1');

        cy.contains('button', 'Simpan Data Siswa').click();
      });

      cy.wait('@postSiswa').then((interception) => {
        expect(interception.response.statusCode, 'POST /api/admin/siswa harus berhasil menyimpan (201)').to.eq(201);
        const createdId = interception.response.body?.data?.id;
        cy.wait('@getSiswa');
        cy.get('.sd-admin-table tbody').should('contain.text', namaBaru);

        if (createdId) {
          cy.request({
            method: 'DELETE',
            url: `http://127.0.0.1:5000/api/admin/siswa/${createdId}`,
            headers: { Authorization: `Bearer ${authData.token}` },
          }).its('status').should('eq', 200);
        }
      });
    });
  });

  it('D & F. Edit Siswa & Hapus Siswa menggunakan data uji terisolasi', () => {
    const uniq = Date.now().toString().slice(-6);
    const namaAwal = `[CYPRESS-TEST] Edit Hapus ${uniq}`;
    const namaEdit = `[CYPRESS-TEST] Terubah ${uniq}`;
    const nisnUji = `98${uniq}02`;
    const noRegUji = `REG-CY-EH-${uniq}`;

    loginAdmin().then((authData) => {
      // Setup data uji terisolasi lengkap via API
      cy.request({
        method: 'POST',
        url: 'http://127.0.0.1:5000/api/admin/siswa',
        headers: { Authorization: `Bearer ${authData.token}` },
        body: {
          nisn: nisnUji,
          nomor_registrasi: noRegUji,
          nama_lengkap: namaAwal,
          nama_panggilan: 'CyEdit',
          jenis_kelamin: 'Laki-laki',
          tempat_lahir: 'Purwokerto',
          tanggal_lahir: '2019-04-12',
          kelas: 'Kelas 1 Thayyibah',
          program: 'Reguler Bilingual Berkarakter',
          jalur_pendaftaran: 'Reguler',
          gelombang_pendaftaran: 'Gelombang 1',
          tahun_ajaran: '2026/2027',
          nama_orang_tua_wali: '[CYPRESS-TEST] Wali Edit',
          nomor_whatsapp: '081234560002',
          alamat: 'Jl. Uji Edit Hapus No. 2',
          status_siswa: 'Aktif',
        },
      }).then((createRes) => {
        expect(createRes.status).to.eq(201);
        const siswaId = createRes.body.data.id;

        cy.intercept('GET', '**/api/admin/siswa*').as('getSiswa');
        cy.intercept('PUT', `**/api/admin/siswa/${siswaId}`).as('putSiswa');
        cy.intercept('DELETE', `**/api/admin/siswa/${siswaId}`).as('deleteSiswa');

        bukaHalamanSiswa(authData);
        cy.wait('@getSiswa');

        // D. Buka modal Edit Siswa
        cy.contains('.sd-admin-table tbody tr', nisnUji).find('button[title="Edit Siswa"]').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Edit Data Siswa').should('be.visible');
          cy.get('.sd-form-group').contains('Nama Lengkap Siswa').parent().find('input').should('have.value', namaAwal);

          // Validasi input wajib kosong saat edit
          cy.get('.sd-form-group').contains('Nama Lengkap Siswa').parent().find('input').clear();
          cy.contains('button', 'Simpan Data Siswa').click();
          cy.get('input:invalid').should('have.length.at.least', 1);

          // Ubah nama & kelas lalu simpan
          cy.get('.sd-form-group').contains('Nama Lengkap Siswa').parent().find('input').type(namaEdit);
          cy.get('.sd-form-group').contains('Kelas').parent().find('select').select('Kelas 2 Thayyibah');
          cy.contains('button', 'Simpan Data Siswa').click();
        });

        cy.wait('@putSiswa').its('response.statusCode').should('eq', 200);
        cy.wait('@getSiswa');
        cy.contains('.sd-admin-table tbody tr', nisnUji)
          .should('contain.text', namaEdit)
          .and('contain.text', 'Kelas 2 Thayyibah');

        // Pastikan bertahan setelah reload
        cy.intercept('GET', '**/api/admin/siswa*').as('getSiswaReload');
        cy.reload();
        cy.wait('@getSiswaReload');
        cy.contains('.sd-admin-table tbody tr', nisnUji, { timeout: 15000 }).should('contain.text', namaEdit);

        // F. Batal Hapus tidak menghapus data
        cy.contains('.sd-admin-table tbody tr', nisnUji).find('button[title="Hapus Siswa"]').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Konfirmasi Hapus').should('be.visible');
          cy.contains(nisnUji).should('be.visible');
          cy.contains('button', 'Batal').click();
        });
        cy.get('.sd-admin-table tbody').should('contain.text', nisnUji);

        // F. Konfirmasi Hapus Permanen menghapus data uji tanpa menghapus siswa lain
        cy.contains('.sd-admin-table tbody tr', nisnUji).find('button[title="Hapus Siswa"]').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('button', 'Ya, Hapus Permanen').click();
        });

        cy.wait('@deleteSiswa').its('response.statusCode').should('eq', 200);
        cy.wait('@getSiswa');
        cy.get('.sd-admin-table tbody').should('not.contain.text', nisnUji);
        cy.get('.sd-admin-table tbody tr').should('have.length.at.least', 1);
      });
    });
  });

  it('E. Kategori Inklusi: tampil untuk siswa jalur Inklusi, validasi modal & simpan kategori', () => {
    const uniq = Date.now().toString().slice(-6);
    const namaInklusi = `[CYPRESS-TEST] Inklusi ${uniq}`;
    const nisnInklusi = `97${uniq}03`;
    const noRegInklusi = `REG-CY-INK-${uniq}`;

    loginAdmin().then((authData) => {
      cy.request({
        method: 'POST',
        url: 'http://127.0.0.1:5000/api/admin/siswa',
        headers: { Authorization: `Bearer ${authData.token}` },
        body: {
          nisn: nisnInklusi,
          nomor_registrasi: noRegInklusi,
          nama_lengkap: namaInklusi,
          nama_panggilan: 'CyInklusi',
          jenis_kelamin: 'Perempuan',
          tempat_lahir: 'Banyumas',
          tanggal_lahir: '2019-08-20',
          kelas: 'Kelas 1 Thayyibah',
          program: 'Pendidikan Inklusi Ramah Anak',
          jalur_pendaftaran: 'Inklusi',
          gelombang_pendaftaran: 'Gelombang 1',
          tahun_ajaran: '2026/2027',
          nama_orang_tua_wali: '[CYPRESS-TEST] Wali Inklusi',
          nomor_whatsapp: '081234560003',
          alamat: 'Jl. Uji Inklusi No. 3',
          status_siswa: 'Aktif',
        },
      }).then((createRes) => {
        expect(createRes.status).to.eq(201);
        const siswaId = createRes.body.data.id;

        cy.intercept('GET', '**/api/admin/siswa*').as('getSiswa');
        cy.intercept('POST', '**/api/admin/kategori-inklusi').as('postInklusi');

        bukaHalamanSiswa(authData);
        cy.wait('@getSiswa');

        cy.contains('.sd-admin-table tbody tr', nisnInklusi)
          .should('contain.text', 'Inklusi: Belum Ditetapkan')
          .find('button[title="Tetapkan Kategori Inklusi"]')
          .should('be.visible')
          .click();

        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Penetapan Kategori Pendampingan Inklusi').should('be.visible');
          cy.contains(namaInklusi).should('be.visible');
          cy.contains(noRegInklusi).should('be.visible');

          // Validasi field wajib Petugas / Tim Penetap kosong
          cy.get('.sd-form-group').contains('Petugas / Tim Penetap').parent().find('input').clear();
          cy.contains('button', 'Simpan Kategori').click();
          cy.get('input:invalid').should('have.length.at.least', 1);

          // Pilih Kategori B & simpan
          cy.get('.sd-form-group').contains('Kategori Pendampingan').parent().find('select').select('B');
          cy.get('.sd-form-group').contains('Petugas / Tim Penetap').parent().find('input').type('Tim Asesmen Cypress');
          cy.get('.sd-form-group').contains('Catatan Asesmen').parent().find('textarea').type('Asesmen pengujian Cypress kategori B.');
          cy.contains('button', 'Simpan Kategori').click();
        });

        cy.wait('@postInklusi').its('response.statusCode').should('eq', 201);
        cy.wait('@getSiswa');
        cy.contains('.sd-admin-table tbody tr', nisnInklusi).should('contain.text', 'Inklusi: Kategori B');

        // Bersihkan data uji siswa Inklusi
        cy.request({
          method: 'DELETE',
          url: `http://127.0.0.1:5000/api/admin/siswa/${siswaId}`,
          headers: { Authorization: `Bearer ${authData.token}` },
        }).its('status').should('eq', 200);
      });
    });
  });

  it('Responsivitas Data Siswa (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & bebas error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768 },
      { nama: 'Tablet', w: 768, h: 1024 },
      { nama: 'Mobile', w: 375, h: 812 },
    ];

    loginAdmin().then((authData) => {
      viewports.forEach((vp) => {
        const jsErrors = [];
        cy.on('window:before:load', (win) => {
          win.addEventListener('error', (e) => jsErrors.push(e.message));
        });

        cy.viewport(vp.w, vp.h);
        bukaHalamanSiswa(authData);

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
