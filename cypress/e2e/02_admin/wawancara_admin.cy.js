describe('Pengujian Halaman Wawancara (Admin) — Website SD Qita Purwokerto', () => {
  const loginKeWawancara = () => {
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        cy.visit('/admin/wawancara', {
          onBeforeLoad(win) {
            win.localStorage.setItem('sd_qita_token', res.body.token);
            win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
          },
        });
      });
    });
  };

  let idJadwalUji = null;

  beforeEach(() => {
    idJadwalUji = null;
    cy.bersihkanSesi();
  });

  afterEach(() => {
    if (!idJadwalUji) return;
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((res) => {
        cy.request({
          method: 'DELETE',
          url: `/api/admin/wawancara/${idJadwalUji}`,
          headers: { Authorization: `Bearer ${res.body.token}` },
          failOnStatusCode: false,
        });
      });
    });
  });

  it('A & B. Tampilan data wawancara sesuai DB, pencarian nama/no. registrasi & filter status/tanggal', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.intercept('GET', '**/api/admin/wawancara*').as('getWawancara');
    loginKeWawancara();

    cy.url().should('include', '/admin/wawancara');
    cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Jadwal Wawancara & Observasi');

    cy.wait('@getWawancara').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const listDb = interception.response.body.data || [];

      if (listDb.length > 0) {
        cy.get('.sd-admin-table tbody tr').should('have.length', listDb.length);
        cy.get('.sd-admin-table tbody tr').first().within(() => {
          cy.contains(listDb[0].nama_calon_siswa).should('be.visible');
          cy.contains(listDb[0].nomor_registrasi).should('be.visible');
          cy.contains(listDb[0].status).should('be.visible');
        });

        // 10. Cari berdasarkan nama siswa
        cy.get('.sd-admin-search-input').type(listDb[0].nama_calon_siswa.slice(0, 6), { delay: 0 });
        cy.wait(400);
        cy.get('.sd-admin-table tbody').should('contain.text', listDb[0].nama_calon_siswa);

        // 11. Cari berdasarkan nomor registrasi
        cy.get('.sd-admin-search-input').clear().wait(400).type(listDb[0].nomor_registrasi, { delay: 0 });
        cy.wait(400);
        cy.get('.sd-admin-table tbody').should('contain.text', listDb[0].nomor_registrasi);

        // Pencarian tidak ditemukan
        cy.get('.sd-admin-search-input').clear().wait(400).type('ZZZ999', { delay: 50 });
        cy.contains('Belum ada jadwal wawancara yang terdata.', { timeout: 15000 }).should('be.visible');
        cy.get('.sd-admin-search-input').clear().wait(400);
      }

      // 13-14. Filter status & tanggal
      cy.get('.sd-admin-filter-group select').eq(0).select('Dijadwalkan');
      cy.wait(300);
      cy.get('.sd-admin-filter-group select').eq(0).select('');
      cy.wait(300);
      cy.get('.sd-admin-filter-group input[type="date"]').should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('C, D & E. Tambah jadwal wawancara, validasi tanggal, ubah jadwal, catat hasil & hapus aman', () => {
    const namaUji = `Nabila Putri Ramadhani ${Date.now().toString().slice(-4)}`;

    cy.intercept('GET', '**/api/admin/wawancara*').as('getWawancara');
    cy.intercept('POST', '**/api/admin/wawancara').as('postWawancara');
    cy.intercept('PUT', '**/api/admin/wawancara/*').as('putWawancara');
    cy.intercept('DELETE', '**/api/admin/wawancara/*').as('deleteWawancara');

    loginKeWawancara();
    cy.wait('@getWawancara');

    // C.16 & 25. Buka modal tambah jadwal & uji validasi tanggal wajib kosong
    cy.contains('button', 'Tambah Jadwal Wawancara').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Tambah Jadwal Wawancara').should('be.visible');
      cy.contains('button', 'Simpan Jadwal').click();
      cy.get('input:invalid').should('have.length.at.least', 1);

      // C.18-20. Isi data jadwal uji yang valid dengan nama natural
      cy.get('input').eq(0).clear().type(namaUji);
      cy.get('input').eq(1).clear().type('Dewi Anggraini');
      cy.get('input').eq(2).clear().type('081200007788');
      cy.get('input[type="date"]').type('2026-12-15');
      cy.get('input').eq(4).clear().type('09:30');
      cy.contains('button', 'Simpan Jadwal').click();
    });

    cy.wait('@postWawancara').then((res) => {
      expect(res.response.statusCode).to.be.oneOf([200, 201]);
      idJadwalUji = res.response.body?.data?.id || null;
    });
    cy.wait('@getWawancara');
    cy.get('.sd-admin-table tbody').should('contain.text', namaUji).and('contain.text', '09:30');

    // C.23-24. Ubah jadwal wawancara
    cy.contains('.sd-admin-table tbody tr', namaUji).find('button[title="Ubah Jadwal"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Edit Jadwal Wawancara').should('be.visible');
      cy.get('input').eq(4).clear().type('10:15');
      cy.contains('button', 'Simpan Jadwal').click();
    });

    cy.wait('@putWawancara').its('response.statusCode').should('eq', 200);
    cy.wait('@getWawancara');
    cy.contains('.sd-admin-table tbody tr', namaUji).should('contain.text', '10:15');

    // D.26-32. Catat hasil & ubah status wawancara
    cy.contains('.sd-admin-table tbody tr', namaUji).find('button[title="Catat Hasil Observasi"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Catat Hasil Observasi & Wawancara').should('be.visible');
      cy.get('select').eq(0).select('Selesai');
      cy.get('select').eq(1).select('Lolos');
      cy.get('textarea').type('Ananda siap belajar dan komunikatif.');
      cy.contains('button', 'Simpan Jadwal').click();
    });

    cy.wait('@putWawancara').its('response.statusCode').should('eq', 200);
    cy.wait('@getWawancara');
    cy.reload();
    cy.wait('@getWawancara');
    cy.contains('.sd-admin-table tbody tr', namaUji).should('contain.text', 'Selesai').and('contain.text', 'Lolos');

    // E.33-37. Konfirmasi hapus/batal -> klik Batal (data tetap ada) -> Ya, Hapus Permanen
    cy.contains('.sd-admin-table tbody tr', namaUji).find('button[title="Hapus"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('h3', 'Konfirmasi Hapus').should('be.visible');
      cy.contains(namaUji).should('be.visible');
      cy.contains('button', 'Batal').click();
    });
    cy.get('.sd-admin-table tbody').should('contain.text', namaUji);

    cy.contains('.sd-admin-table tbody tr', namaUji).find('button[title="Hapus"]').click();
    cy.get('.sd-admin-modal').should('be.visible').within(() => {
      cy.contains('button', 'Ya, Hapus Permanen').click();
    });

    cy.wait('@deleteWawancara').its('response.statusCode').should('eq', 200);
    cy.then(() => {
      idJadwalUji = null;
    });
    cy.wait('@getWawancara');
    cy.get('.sd-admin-table tbody').should('not.contain.text', namaUji);
  });

  it('Jadwalkan wawancara dari /admin/pendaftaran (Menunggu Verifikasi -> Jadwal Wawancara), anti-duplikat & tampil di Cek Status', () => {
    const namaKandidat = `Kandidat Wawancara ${Date.now().toString().slice(-5)}`;

    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        log: false,
      }).then((authRes) => {
        const token = authRes.body.token;
        const headers = { Authorization: `Bearer ${token}` };

        // Buat pendaftar uji berstatus 'Menunggu Verifikasi'
        cy.request({
          method: 'POST',
          url: '/api/admin/pendaftaran',
          headers,
          body: {
            nama_lengkap_anak: namaKandidat,
            jenis_kelamin: 'Perempuan',
            tempat_lahir: 'Purwokerto',
            tanggal_lahir: '2019-04-12',
            nama_orang_tua_wali: 'Orang Tua Uji Wawancara',
            nomor_whatsapp: '081234560001',
            status_pembayaran: 'Lunas',
            status_pendaftaran: 'Menunggu Verifikasi',
          },
        }).then((pRes) => {
          expect(pRes.status).to.eq(201);
          const idPendaftaran = pRes.body.data.id;
          const noReg = pRes.body.data.nomor_registrasi;

          cy.intercept('POST', '**/api/admin/wawancara').as('jadwalDariPendaftaran');

          cy.visit('/admin/pendaftaran', {
            onBeforeLoad(win) {
              win.localStorage.setItem('sd_qita_token', token);
              win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authRes.body.pengguna));
            },
          });

          cy.contains('.sd-admin-table tbody tr', namaKandidat)
            .find('button[title="Jadwalkan Wawancara Calon Siswa"]')
            .click();

          cy.get('.sd-admin-modal').should('be.visible').within(() => {
            cy.contains('button', 'Simpan Jadwal').click();
          });

          cy.wait('@jadwalDariPendaftaran').then((ic) => {
            expect(ic.response.statusCode).to.eq(201);
            const idJadwal = ic.response.body.data.id;

            // Pastikan status pendaftar pada tabel langsung menjadi 'Jadwal Wawancara' (bebas SQL 1265)
            cy.contains('.sd-admin-table tbody tr', namaKandidat).should('contain.text', 'Jadwal Wawancara');

            // Pastikan jadwal duplikat ditolak (422)
            cy.request({
              method: 'POST',
              url: '/api/admin/wawancara',
              headers,
              failOnStatusCode: false,
              body: {
                nomor_registrasi: noReg,
                nama_calon_siswa: namaKandidat,
                tanggal_wawancara: '2026-12-28',
              },
            }).its('status').should('eq', 422);

            // Pastikan calon siswa melihat jadwal melalui endpoint publik cek-status
            cy.request(`/api/umum/cek-status-pendaftaran/${noReg}`).then((cekRes) => {
              expect(cekRes.status).to.eq(200);
              expect(cekRes.body.data.status_pendaftaran).to.eq('Jadwal Wawancara');
              expect(cekRes.body.data.jadwal_wawancara).to.include('Ruang Ramah Anak');
            });

            // Cleanup
            cy.request({ method: 'DELETE', url: `/api/admin/wawancara/${idJadwal}`, headers });
            cy.request({ method: 'DELETE', url: `/api/admin/pendaftaran/${idPendaftaran}`, headers });
          });
        });
      });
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
          cy.visit('/admin/wawancara', {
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
