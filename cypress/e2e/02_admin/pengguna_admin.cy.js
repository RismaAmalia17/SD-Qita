describe('Pengujian Modul Manajemen Pengguna (Admin) — Website SD Qita Purwokerto', () => {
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

  const bukaHalamanPengguna = (authData) => {
    cy.visit('/admin/pengguna', {
      onBeforeLoad(win) {
        win.localStorage.setItem('sd_qita_token', authData.token);
        win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
      },
    });
  };

  const buatAdminUjiApi = (authData, namaPengguna, namaLengkap, kataSandi) => {
    return cy.request({
      method: 'POST',
      url: 'http://127.0.0.1:5000/api/admin/pengguna',
      headers: { Authorization: `Bearer ${authData.token}` },
      body: {
        peran: 'admin',
        nama_pengguna: namaPengguna,
        nama_lengkap: namaLengkap,
        kata_sandi: kataSandi,
      },
      log: false,
    }).then((res) => {
      expect(res.status).to.eq(201);
      return res.body.data;
    });
  };

  const hapusPenggunaUjiApi = (authData, id, peran = 'admin') => {
    return cy.request({
      method: 'DELETE',
      url: `http://127.0.0.1:5000/api/admin/pengguna/${id}?peran=${peran}`,
      headers: { Authorization: `Bearer ${authData.token}` },
      failOnStatusCode: false,
    });
  };

  let antreanHapusAdminIds = [];
  let antreanHapusPendaftarIds = [];

  beforeEach(() => {
    antreanHapusAdminIds = [];
    antreanHapusPendaftarIds = [];
    cy.bersihkanSesi();
  });

  afterEach(() => {
    if (antreanHapusAdminIds.length === 0 && antreanHapusPendaftarIds.length === 0) return;
    loginAdmin().then((authData) => {
      antreanHapusAdminIds.forEach((id) => {
        hapusPenggunaUjiApi(authData, id, 'admin');
      });
      antreanHapusPendaftarIds.forEach((id) => {
        cy.request({
          method: 'DELETE',
          url: `http://127.0.0.1:5000/api/admin/pendaftaran/${id}`,
          headers: { Authorization: `Bearer ${authData.token}` },
          failOnStatusCode: false,
        });
      });
    });
  });

  it('A. Tampilan Daftar Pengguna: judul, tabel sesuai API, kondisi kosong & error server ditangani', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
      bukaHalamanPengguna(authData);

      cy.url().should('include', '/admin/pengguna');
      cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Manajemen Akun Pengguna');

      cy.wait('@getPengguna').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        const listDb = interception.response.body.data || [];
        expect(listDb.length).to.be.greaterThan(0);

        cy.get('.sd-admin-table thead').within(() => {
          cy.contains('Nama Pengguna (Username)').should('be.visible');
          cy.contains('Nama Lengkap').should('be.visible');
          cy.contains('Kategori Akun').should('be.visible');
          cy.contains('Peran Sistem').should('be.visible');
          cy.contains('Status Akun').should('be.visible');
        });

        cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
        cy.get('.sd-admin-table tbody tr').first().within(() => {
          cy.contains(listDb[0].nama_pengguna).should('be.visible');
          cy.contains(listDb[0].nama_lengkap).should('be.visible');
          cy.contains(listDb[0].kategori_akun).should('be.visible');
        });
      });

      // Kondisi data kosong
      cy.intercept('GET', '**/api/admin/pengguna*', {
        statusCode: 200,
        body: {
          sukses: true,
          ringkasan: { total: 0, admin: 0, siswa: 0, belum_dibuat: 0 },
          daftar_belum_punya_akun: [],
          data: [],
        },
      }).as('getPenggunaKosong');
      bukaHalamanPengguna(authData);
      cy.wait('@getPenggunaKosong');
      cy.contains('Tidak ada data akun pengguna.').should('be.visible');

      // Error server (500) tidak menyebabkan crash UI
      cy.intercept('GET', '**/api/admin/pengguna*', {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal memuat pengguna (simulasi error server).' },
      }).as('getPenggunaError');
      bukaHalamanPengguna(authData);
      cy.wait('@getPenggunaError');
      cy.get('.sd-admin-card-title').should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('B. Pencarian Pengguna: cari berdasarkan nama lengkap, username & pencarian tanpa hasil', () => {
    const uniq = Date.now().toString().slice(-6);
    const usernameUji = `rizky.maulana.${uniq}`;
    const namaUji = 'Rizky Maulana';
    const sandiUji = `Qita${uniq}!`;

    loginAdmin().then((authData) => {
      buatAdminUjiApi(authData, usernameUji, namaUji, sandiUji).then((adminUji) => {
        antreanHapusAdminIds.push(adminUji.id);
        cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
        bukaHalamanPengguna(authData);
        cy.wait('@getPengguna');

        // Pencarian berdasarkan nama lengkap
        cy.intercept('GET', `**/api/admin/pengguna*${new URLSearchParams({ cari: namaUji }).toString()}*`).as('cariNama');
        cy.get('.sd-admin-search-input').type(namaUji, { delay: 0 });
        cy.wait('@cariNama');
        cy.get('.sd-admin-table tbody').should('contain.text', usernameUji).and('contain.text', namaUji);

        // Pencarian berdasarkan username
        cy.intercept('GET', `**/api/admin/pengguna*${new URLSearchParams({ cari: usernameUji }).toString()}*`).as('cariUsername');
        cy.get('.sd-admin-search-input').clear().type(usernameUji, { delay: 0 });
        cy.wait('@cariUsername');
        cy.get('.sd-admin-table tbody tr').should('have.length', 1);
        cy.get('.sd-admin-table tbody').should('contain.text', usernameUji);

        // Pencarian tanpa hasil
        cy.intercept('GET', '**/api/admin/pengguna*cari=TidakAdaData999*').as('cariKosong');
        cy.get('.sd-admin-search-input').clear().type('TidakAdaData999', { delay: 0 });
        cy.wait('@cariKosong');
        cy.contains('Tidak ada data akun pengguna.').should('be.visible');
      });
    });
  });

  it('C1. Filter Peran: Admin, Orang Tua / Wali, Belum Dibuatkan Akun & reset ke semua akun', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
      bukaHalamanPengguna(authData);

      cy.wait('@getPengguna').then(() => {
        // Filter Admin
        cy.intercept('GET', '**/api/admin/pengguna*peran=admin*').as('filterAdmin');
        cy.get('.sd-admin-filter-group select').select('admin');
        cy.wait('@filterAdmin').then((res) => {
          const rows = res.response.body.data || [];
          const ringkasanRes = res.response.body.ringkasan || {};
          expect(rows.length).to.eq(ringkasanRes.admin);
          expect(rows.every((r) => r.peran === 'admin')).to.eq(true);
          cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
          cy.get('.sd-admin-table tbody tr').each(($row) => {
            cy.wrap($row).should('contain.text', 'Admin');
          });
        });

        // Filter Orang Tua / Wali Siswa
        cy.intercept('GET', '**/api/admin/pengguna*peran=siswa*').as('filterSiswa');
        cy.get('.sd-admin-filter-group select').select('siswa');
        cy.wait('@filterSiswa').then((res) => {
          const rows = res.response.body.data || [];
          const ringkasanRes = res.response.body.ringkasan || {};
          expect(rows.length).to.eq(ringkasanRes.siswa);
          expect(rows.every((r) => r.peran === 'siswa')).to.eq(true);
          cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
          cy.get('.sd-admin-table tbody tr').each(($row) => {
            cy.wrap($row).should('contain.text', 'Orang Tua / Wali');
          });
        });

        // Filter Belum Dibuatkan Akun
        cy.intercept('GET', '**/api/admin/pengguna*peran=belum_dibuat*').as('filterBelum');
        cy.get('.sd-admin-filter-group select').select('belum_dibuat');
        cy.wait('@filterBelum').then((res) => {
          const rows = res.response.body.data || [];
          const ringkasanRes = res.response.body.ringkasan || {};
          expect(rows.length).to.eq(ringkasanRes.belum_dibuat);
          expect(rows.every((r) => r.is_belum_buat === true)).to.eq(true);
          cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
        });

        // Reset filter ke Semua Akun Pengguna
        cy.intercept('GET', '**/api/admin/pengguna').as('filterSemua');
        cy.get('.sd-admin-filter-group select').select('');
        cy.wait('@filterSemua').then((res) => {
          const rows = res.response.body.data || [];
          const ringkasanRes = res.response.body.ringkasan || {};
          expect(rows.length).to.eq(ringkasanRes.total);
          cy.get('.sd-admin-table tbody tr').should('have.length', rows.length);
        });
      });
    });
  });

  it('C2. Filter Peran "Siswa Diterima Belum Ada Akun" (peran=diterima): memverifikasi penyaringan backend', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
      bukaHalamanPengguna(authData);
      cy.wait('@getPengguna');

      cy.intercept('GET', '**/api/admin/pengguna*peran=diterima*').as('filterDiterima');
      cy.get('.sd-admin-filter-group select').select('diterima');
      cy.wait('@filterDiterima').then((res) => {
        const rows = res.response.body.data || [];
        const semuaValid = rows.every(
          (r) => r.peran === 'siswa' && r.is_belum_buat === true && r.status_pendaftaran === 'Diterima'
        );
        expect(semuaValid, 'Semua hasil filter peran=diterima harus siswa berstatus Diterima dan belum punya akun').to.eq(true);
      });
    });
  });

  it('D. Tambah Pengguna: validasi wajib, akun duplikat, no. reg tidak terdaftar, tambah Admin & pilih calon siswa', () => {
    const uniq = Date.now().toString().slice(-6);
    const adminUsername = `andini.permata.${uniq}`;
    const adminNama = 'Andini Permata';
    const sandiAdmin = `Prt${uniq}!`;
    const sandiSiswa = `Dms${uniq}!`;

    loginAdmin().then((authData) => {
      // Buat 1 data pendaftar uji natural yang belum memiliki akun
      cy.request({
        method: 'POST',
        url: 'http://127.0.0.1:5000/api/admin/pendaftaran',
        headers: { Authorization: `Bearer ${authData.token}` },
        body: {
          nama_lengkap_anak: 'Dimas Arya Saputra',
          nama_panggilan: 'Dimas',
          jenis_kelamin: 'Laki-laki',
          tempat_lahir: 'Purwokerto',
          tanggal_lahir: '2019-06-14',
          nama_orang_tua_wali: 'Budi Santoso',
          nomor_whatsapp: '081200008811',
          alamat_domisili: 'Jl. Prof. Dr. Boenyamin No. 42, Purwokerto',
          asal_sekolah_tk: 'TK Tunas Harapan',
          pilihan_program: 'Reguler Bilingual Berkarakter',
          jalur_pendaftaran: 'Reguler',
          gelombang_pendaftaran: 'Gelombang 1',
          status_pendaftaran: 'Menunggu Verifikasi',
        },
      }).then((pendaftarRes) => {
        expect(pendaftarRes.status).to.eq(201);
        const pendaftar = pendaftarRes.body.data;
        antreanHapusPendaftarIds.push(pendaftar.id);

        cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
        cy.intercept('POST', '**/api/admin/pengguna').as('postPengguna');
        bukaHalamanPengguna(authData);
        cy.wait('@getPengguna');

        // 1. Validasi kolom wajib & tambah Admin baru
        cy.contains('button', 'Buat Akun Pengguna').should('be.visible').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Buat Akun Pengguna Baru').should('be.visible');

          // Kosong -> validasi HTML5
          cy.contains('button', 'Buat Akun').click();
          cy.get('input:invalid').should('have.length.at.least', 1);

          // Pilih peran Administrator Sekolah
          cy.get('.sd-form-group').contains('Peran Pengguna').parent().find('select').select('admin');
          cy.get('.sd-form-group').contains('Nama Pengguna').parent().find('input').type(adminUsername);
          cy.get('.sd-form-group').contains('Nama Lengkap').parent().find('input').type(adminNama);
          cy.get('.sd-form-group').contains('Kata Sandi Awal').parent().find('input').type(sandiAdmin, { log: false });
          cy.contains('button', 'Buat Akun').click();
        });

        cy.wait('@postPengguna').then((res) => {
          expect(res.response.statusCode).to.eq(201);
          const createdAdminId = res.response.body?.data?.id;
          if (createdAdminId) antreanHapusAdminIds.push(createdAdminId);
        });
        cy.wait('@getPengguna');
        cy.get('.sd-admin-table tbody').should('contain.text', adminUsername).and('contain.text', adminNama);

        // 2. Uji duplikasi username Admin
        cy.contains('button', 'Buat Akun Pengguna').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.get('.sd-form-group').contains('Peran Pengguna').parent().find('select').select('admin');
          cy.get('.sd-form-group').contains('Nama Pengguna').parent().find('input').type(adminUsername);
          cy.get('.sd-form-group').contains('Nama Lengkap').parent().find('input').type('Nadia Kusuma');
          cy.get('.sd-form-group').contains('Kata Sandi Awal').parent().find('input').type(sandiAdmin, { log: false });
          cy.contains('button', 'Buat Akun').click();
        });
        cy.wait('@postPengguna').then((dupRes) => {
          expect(dupRes.response.body.sukses).to.eq(false);
        });
        cy.get('.sd-admin-modal').within(() => {
          cy.contains('button', 'Batal').click();
        });

        // 3. Uji nomor registrasi tidak valid (tidak terdaftar) pada peran Siswa
        cy.contains('button', 'Buat Akun Pengguna').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.get('.sd-form-group').contains('Peran Pengguna').parent().find('select').select('siswa');
          cy.get('.sd-form-group').contains('Nama Pengguna').parent().find('input').type('REG-9999-0000');
          cy.get('.sd-form-group').contains('Nama Lengkap').parent().find('input').type('Dewi Anggraini');
          cy.get('.sd-form-group').contains('Kata Sandi Awal').parent().find('input').type(sandiSiswa, { log: false });
          cy.contains('button', 'Buat Akun').click();
        });
        cy.wait('@postPengguna').its('response.statusCode').should('eq', 404);
        cy.contains('Nomor registrasi siswa tidak ditemukan.').should('be.visible');

        // 4. Pilih calon siswa belum punya akun dari dropdown & aktifkan akunnya
        cy.get('.sd-admin-modal').within(() => {
          cy.get('.sd-form-group').contains('Pilih Calon Siswa / Wali').parent().find('select').select(pendaftar.nomor_registrasi);
          cy.get('.sd-form-group').contains('Nama Pengguna').parent().find('input').should('have.value', pendaftar.nomor_registrasi);
          cy.get('.sd-form-group').contains('Nama Lengkap').parent().find('input').should('contain.value', 'Budi Santoso');
          cy.get('.sd-form-group').contains('Kata Sandi Awal').parent().find('input').clear().type(sandiSiswa, { log: false });
          cy.contains('button', 'Buat Akun').click();
        });
        cy.wait('@postPengguna').its('response.statusCode').should('eq', 200);
        cy.wait('@getPengguna');

        cy.contains('.sd-admin-table tbody tr', pendaftar.nomor_registrasi).should('contain.text', 'Aktif');
      });
    });
  });

  it('E. Ubah Kata Sandi: modal akun terpilih, validasi sandi kosong, simpan & verifikasi login', () => {
    const uniq = Date.now().toString().slice(-6);
    const usernameUji = `rizky.sandi.${uniq}`;
    const namaUji = 'Rizky Maulana';
    const sandiAwal = `Awal${uniq}!`;
    const sandiBaru = `Baru${uniq}#`;

    loginAdmin().then((authData) => {
      buatAdminUjiApi(authData, usernameUji, namaUji, sandiAwal).then((adminUji) => {
        antreanHapusAdminIds.push(adminUji.id);
        cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
        cy.intercept('PUT', `**/api/admin/pengguna/${adminUji.id}/kata-sandi`).as('putSandi');

        bukaHalamanPengguna(authData);
        cy.wait('@getPengguna');

        cy.contains('.sd-admin-table tbody tr', usernameUji)
          .find('button[title="Reset / Ganti Password"]')
          .click();

        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Reset / Ganti Kata Sandi').should('be.visible');
          cy.contains(usernameUji).should('be.visible');

          // Validasi input sandi kosong
          cy.contains('button', 'Perbarui Sandi').click();
          cy.get('input:invalid').should('have.length.at.least', 1);

          // Isi kata sandi baru tanpa mencatat ke log
          cy.get('input[placeholder="Masukkan kata sandi baru"]').type(sandiBaru, { log: false });
          cy.contains('button', 'Perbarui Sandi').click();
        });

        cy.wait('@putSandi').then((res) => {
          expect(res.response.statusCode).to.eq(200);
          expect(res.response.body.sukses).to.eq(true);
        });
        cy.contains('Kata sandi pengguna berhasil diperbarui.').should('be.visible');

        // Verifikasi login menggunakan sandi baru berhasil (tanpa membocorkan sandi di log error)
        cy.request({
          method: 'POST',
          url: 'http://127.0.0.1:5000/api/auth/login',
          body: { identitas: usernameUji, kata_sandi: sandiBaru },
          failOnStatusCode: false,
          log: false,
        }).then((loginRes) => {
          expect(loginRes.status, `Login admin ${usernameUji} dengan sandi baru (${loginRes.body?.pesan || ''})`).to.eq(200);
          expect(loginRes.body.sukses).to.eq(true);
          expect(loginRes.body.token).to.be.a('string').and.not.be.empty;
        });
      });
    });
  });

  it('F. Status Pengguna: nonaktifkan & aktifkan via tombol UI serta persistensi setelah reload', () => {
    const uniq = Date.now().toString().slice(-6);
    const usernameUji = `andini.status.${uniq}`;
    const namaUji = 'Andini Permata';
    const sandiUji = `Sts${uniq}!`;

    loginAdmin().then((authData) => {
      buatAdminUjiApi(authData, usernameUji, namaUji, sandiUji).then((adminUji) => {
        antreanHapusAdminIds.push(adminUji.id);
        cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
        cy.intercept('PUT', `**/api/admin/pengguna/${adminUji.id}/status`).as('putStatus');
        bukaHalamanPengguna(authData);
        cy.wait('@getPengguna');

        // Pastikan status awal Aktif
        cy.contains('.sd-admin-table tbody tr', usernameUji).should('contain.text', 'Aktif');

        // Nonaktifkan akun melalui tombol aksi di UI
        cy.contains('.sd-admin-table tbody tr', usernameUji)
          .find('button[title="Nonaktifkan Akun"]')
          .should('be.visible')
          .click();
        cy.wait('@putStatus').its('response.statusCode').should('eq', 200);
        cy.wait('@getPengguna');
        cy.contains('.sd-admin-table tbody tr', usernameUji).should('contain.text', 'Nonaktif');

        cy.intercept('GET', '**/api/admin/pengguna*').as('getPenggunaNonaktif');
        cy.reload();
        cy.wait('@getPenggunaNonaktif');
        cy.contains('.sd-admin-table tbody tr', usernameUji, { timeout: 15000 }).should('contain.text', 'Nonaktif');

        // Aktifkan kembali akun melalui tombol aksi di UI
        cy.contains('.sd-admin-table tbody tr', usernameUji)
          .find('button[title="Aktifkan Akun"]')
          .should('be.visible')
          .click();
        cy.wait('@putStatus').its('response.statusCode').should('eq', 200);
        cy.wait('@getPengguna');
        cy.contains('.sd-admin-table tbody tr', usernameUji).should('contain.text', 'Aktif');

        cy.intercept('GET', '**/api/admin/pengguna*').as('getPenggunaAktif');
        cy.reload();
        cy.wait('@getPenggunaAktif');
        cy.contains('.sd-admin-table tbody tr', usernameUji, { timeout: 15000 }).should('contain.text', 'Aktif');
      });
    });
  });

  it('G. Hapus Pengguna: modal konfirmasi, batal tidak menghapus & konfirmasi hapus permanen', () => {
    const uniq = Date.now().toString().slice(-6);
    const usernameUji = `rizky.hapus.${uniq}`;
    const namaUji = 'Rizky Maulana';
    const sandiUji = `Hps${uniq}!`;

    loginAdmin().then((authData) => {
      buatAdminUjiApi(authData, usernameUji, namaUji, sandiUji).then((adminUji) => {
        antreanHapusAdminIds.push(adminUji.id);
        cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
        cy.intercept('DELETE', `**/api/admin/pengguna/${adminUji.id}*`).as('deletePengguna');

        bukaHalamanPengguna(authData);
        cy.wait('@getPengguna');

        // Batal hapus tidak menghapus akun
        cy.contains('.sd-admin-table tbody tr', usernameUji).find('button[title="Hapus Akun"]').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('h3', 'Konfirmasi Hapus').should('be.visible');
          cy.contains(usernameUji).should('be.visible');
          cy.contains('button', 'Batal').click();
        });
        cy.get('.sd-admin-table tbody').should('contain.text', usernameUji);

        // Konfirmasi hapus permanen
        cy.contains('.sd-admin-table tbody tr', usernameUji).find('button[title="Hapus Akun"]').click();
        cy.get('.sd-admin-modal').should('be.visible').within(() => {
          cy.contains('button', 'Ya, Hapus Permanen').click();
        });

        cy.wait('@deletePengguna').its('response.statusCode').should('eq', 200);
        cy.wait('@getPengguna');
        cy.get('.sd-admin-table tbody').should('not.contain.text', usernameUji);
        cy.get('.sd-admin-table tbody').should('contain.text', 'Administrator Utama SD Qita');
      });
    });
  });

  it('H. Proteksi Admin Utama (ID 1): tidak ada tombol hapus di UI & API menolak penghapusan ID 1', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/pengguna*').as('getPengguna');
      bukaHalamanPengguna(authData);
      cy.wait('@getPengguna');

      // Frontend menyembunyikan tombol hapus untuk akun Admin ID 1
      cy.contains('.sd-admin-table tbody tr', 'Administrator Utama SD Qita').within(() => {
        cy.get('button[title="Reset / Ganti Password"]').should('be.visible');
        cy.get('button[title="Hapus Akun"]').should('not.exist');
      });

      // Backend menolak DELETE /api/admin/pengguna/1?peran=admin
      cy.request({
        method: 'DELETE',
        url: 'http://127.0.0.1:5000/api/admin/pengguna/1?peran=admin',
        headers: { Authorization: `Bearer ${authData.token}` },
        failOnStatusCode: false,
      }).then((delRes) => {
        expect(delRes.status).to.eq(400);
        expect(delRes.body.sukses).to.eq(false);
        expect(delRes.body.pesan).to.contain('Administrator Utama tidak boleh dihapus');
      });

      // Pastikan akun Admin utama tetap tersedia setelah percobaan penghapusan
      cy.intercept('GET', '**/api/admin/pengguna*').as('getPenggunaReload');
      cy.reload();
      cy.wait('@getPenggunaReload');
      cy.contains('.sd-admin-table tbody tr', 'Administrator Utama SD Qita').should('be.visible');
    });
  });

  it('Responsivitas Manajemen Pengguna (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & bebas error JS', () => {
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
        bukaHalamanPengguna(authData);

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
