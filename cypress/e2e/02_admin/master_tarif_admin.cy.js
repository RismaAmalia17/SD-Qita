describe('Pengujian Modul Master Tarif Sekolah (Admin) — Website SD Qita Purwokerto', () => {
  let snapshotPemulihan = [];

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

  const bukaHalamanMasterTarif = (authData) => {
    cy.visit('/admin/master-tarif', {
      onBeforeLoad(win) {
        win.localStorage.setItem('sd_qita_token', authData.token);
        win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(authData.pengguna));
      },
    });
  };

  const ambilSnapshotTarif = (authData, tahunAjaran, jalur, gelombang, kategori = null) => {
    return cy.request({
      method: 'GET',
      url: 'http://127.0.0.1:5000/api/admin/master-tarif',
      qs: {
        tahun_ajaran: tahunAjaran,
        jalur_pendaftaran: jalur,
        gelombang_pendaftaran: gelombang,
        ...(kategori ? { kategori_pendampingan: kategori } : {}),
      },
      headers: { Authorization: `Bearer ${authData.token}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      const data = res.body.data || [];
      expect(data.length).to.eq(1);
      return data[0];
    });
  };

  const isiInputFormUtama = (labelTeks, nilai) => {
    cy.contains('form .sd-form-group label', labelTeks)
      .closest('.sd-form-group')
      .find('input[type="number"]')
      .clear()
      .type(String(nilai), { delay: 0 });
  };

  beforeEach(() => {
    snapshotPemulihan = [];
    cy.bersihkanSesi();
  });

  afterEach(() => {
    if (snapshotPemulihan.length === 0) return;
    loginAdmin().then((authData) => {
      snapshotPemulihan.forEach((snap) => {
        cy.request({
          method: 'POST',
          url: 'http://127.0.0.1:5000/api/admin/master-tarif',
          headers: { Authorization: `Bearer ${authData.token}` },
          body: {
            tahun_ajaran: snap.tahun_ajaran,
            jalur_pendaftaran: snap.jalur_pendaftaran,
            gelombang_pendaftaran: snap.gelombang_pendaftaran,
            kategori_pendampingan: snap.kategori_pendampingan,
            spp_bulanan: snap.spp_bulanan,
            pilihan_skema_a: snap.pilihan_skema_a,
            pilihan_skema_b: snap.pilihan_skema_b,
            pilihan_skema_c: snap.pilihan_skema_c,
            pengembangan_sarpras: snap.pengembangan_sarpras,
            operasional_pembelajaran_sdm: snap.operasional_pembelajaran_sdm,
            kegiatan_penunjang: snap.kegiatan_penunjang,
            seragam_putra: snap.seragam_putra,
            seragam_putri: snap.seragam_putri,
            catatan: snap.catatan,
          },
        }).its('status').should('eq', 200);
      });
    });
  });

  it('A. Tampilan Master Tarif: halaman terbuka, data Reguler & Inklusi (A, B, C) tampil sesuai API, format Rupiah, kosong & error 500', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
      bukaHalamanMasterTarif(authData);

      cy.url().should('include', '/admin/master-tarif');
      cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Master Tarif Sekolah');

      cy.wait('@getMasterTarif').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        const listDb = interception.response.body.data || [];
        expect(listDb.length).to.be.greaterThan(0);

        const regG1 = listDb.find(
          (r) => r.tahun_ajaran === '2027/2028' && r.jalur_pendaftaran === 'Reguler' && r.gelombang_pendaftaran === 'Gelombang 1'
        );
        expect(regG1, 'Data 2027/2028 Reguler Gelombang 1 harus ada').to.exist;

        cy.contains('.sd-badge', 'Terkonfigurasi').should('be.visible');
        cy.contains('form .sd-form-group label', 'SPP Pilihan A').closest('.sd-form-group').find('input')
          .should('have.value', String(regG1.pilihan_skema_a));
        cy.contains('form .sd-form-group label', 'SPP Pilihan B').closest('.sd-form-group').find('input')
          .should('have.value', String(regG1.pilihan_skema_b));
        cy.contains('form .sd-form-group label', 'SPP Pilihan C').closest('.sd-form-group').find('input')
          .should('have.value', String(regG1.pilihan_skema_c));
        cy.contains('form .sd-form-group label', 'Sarpras (Pengembangan & Pemeliharaan)').closest('.sd-form-group').find('input')
          .should('have.value', String(regG1.pengembangan_sarpras));

        // Format nominal Rupiah tampil dengan benar
        cy.contains('Total Biaya Tahun Pertama').parent().invoke('text').should('match', /Rp\s*9\.635\.000/);

        // Verifikasi Jalur Inklusi Kategori A, B, C tampil sesuai data API
        cy.contains('form button', 'Inklusi').click();
        ['A', 'B', 'C'].forEach((kat) => {
          const ink = listDb.find(
            (r) =>
              r.tahun_ajaran === '2027/2028' &&
              r.jalur_pendaftaran === 'Inklusi' &&
              r.gelombang_pendaftaran === 'Gelombang 1' &&
              r.kategori_pendampingan === kat
          );
          expect(ink, `Data Inklusi Kategori ${kat} harus tersedia`).to.exist;

          cy.contains('form button', `Kategori ${kat}`).click();
          cy.contains('form .sd-form-group label', `SPP Bulanan (Kategori ${kat})`)
            .closest('.sd-form-group')
            .find('input')
            .should('have.value', String(ink.spp_bulanan));
        });
      });

      // Kondisi data kosong ditangani tanpa error
      cy.intercept('GET', '**/api/admin/master-tarif*', {
        statusCode: 200,
        body: { sukses: true, data: [], komponen_meta: {} },
      }).as('getTarifKosong');
      bukaHalamanMasterTarif(authData);
      cy.wait('@getTarifKosong');
      cy.contains('.sd-badge', 'Belum Dikonfigurasi').should('be.visible');

      // Kegagalan pemuatan data (500) ditangani tanpa crash JS
      cy.intercept('GET', '**/api/admin/master-tarif*', {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal memuat master tarif (simulasi error).' },
      }).as('getTarifError');
      bukaHalamanMasterTarif(authData);
      cy.wait('@getTarifError');
      cy.get('.sd-admin-card-title').should('be.visible');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('B. Tambah Master Tarif via Modal: validasi wajib, nominal negatif, nominal 0, simpan tahun ajaran terisolasi & perilaku upsert', () => {
    const tahunUji = '2099/2100';

    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
      cy.intercept('POST', '**/api/admin/master-tarif').as('postMasterTarif');
      bukaHalamanMasterTarif(authData);
      cy.wait('@getMasterTarif');

      // Buka modal Tambah Master Tarif
      cy.contains('button', 'Tambah Master Tarif').should('be.visible').click();
      cy.get('.sd-admin-modal').should('be.visible').within(() => {
        cy.contains('h3', 'Tambah Master Tarif Baru').should('be.visible');

        // 1. Validasi Tahun Ajaran wajib kosong
        cy.contains('button', 'Simpan Perubahan Tarif').click();
        cy.get('input:invalid').should('have.length.at.least', 1);

        // 2. Uji nominal negatif diblokir validasi min=0
        cy.get('input[placeholder="Contoh: 2028/2029"]').type(tahunUji, { delay: 0 });
        cy.contains('.sd-form-group label', 'SPP Pilihan A (Rp)').closest('.sd-form-group').find('input').type('-5000');
        cy.contains('button', 'Simpan Perubahan Tarif').click();
        cy.get('input[type="number"]:invalid').should('have.length.at.least', 1);

        // 3. Isi nominal valid mengacu baseline resmi SD Qita & nominal 0 pada Pilihan C
        cy.contains('.sd-form-group label', 'SPP Pilihan A (Rp)').closest('.sd-form-group').find('input').clear().type('300000');
        cy.contains('.sd-form-group label', 'SPP Pilihan B (Rp)').closest('.sd-form-group').find('input').clear().type('325000');
        cy.contains('.sd-form-group label', 'SPP Pilihan C (Rp)').closest('.sd-form-group').find('input').clear().type('0');
        cy.contains('.sd-form-group label', 'Pengembangan & Pemeliharaan Sarpras (Rp)').closest('.sd-form-group').find('input').clear().type('4000000');
        cy.contains('.sd-form-group label', 'Operasional Pembelajaran & SDM (Rp)').closest('.sd-form-group').find('input').clear().type('3000000');
        cy.contains('.sd-form-group label', 'Kegiatan Aktivitas Penunjang (Rp)').closest('.sd-form-group').find('input').clear().type('1500000');
        cy.contains('.sd-form-group label', 'Seragam Putra (Rp)').closest('.sd-form-group').find('input').clear().type('835000');
        cy.contains('.sd-form-group label', 'Seragam Putri (Rp)').closest('.sd-form-group').find('input').clear().type('900000');

        cy.contains('button', 'Simpan Perubahan Tarif').click();
      });

      cy.wait('@postMasterTarif').then((res) => {
        expect(res.response.statusCode).to.eq(200);
        expect(res.response.body.sukses).to.eq(true);
        expect(res.response.body.data.tahun_ajaran).to.eq(tahunUji);
        expect(res.response.body.data.pilihan_skema_c).to.eq(0);
      });
      cy.wait('@getMasterTarif');

      // Pastikan data baru terpilih & tampil sesuai input
      cy.get('form select.sd-form-select').should('have.value', tahunUji);
      cy.contains('form .sd-form-group label', 'SPP Pilihan A').closest('.sd-form-group').find('input').should('have.value', '300000');
      cy.contains('form .sd-form-group label', 'SPP Pilihan C').closest('.sd-form-group').find('input').should('have.value', '0');

      // 4. Uji perilaku kombinasi yang sama (upsert, tidak menduplikasi baris)
      cy.contains('button', 'Tambah Master Tarif').click();
      cy.get('.sd-admin-modal').should('be.visible').within(() => {
        cy.get('input[placeholder="Contoh: 2028/2029"]').type(tahunUji, { delay: 0 });
        cy.contains('.sd-form-group label', 'SPP Pilihan C (Rp)').closest('.sd-form-group').find('input').clear().type('350000');
        cy.contains('button', 'Simpan Perubahan Tarif').click();
      });
      cy.wait('@postMasterTarif').its('response.statusCode').should('eq', 200);
      cy.wait('@getMasterTarif');

      cy.request({
        method: 'GET',
        url: 'http://127.0.0.1:5000/api/admin/master-tarif',
        qs: {
          tahun_ajaran: tahunUji,
          jalur_pendaftaran: 'Reguler',
          gelombang_pendaftaran: 'Gelombang 1',
        },
        headers: { Authorization: `Bearer ${authData.token}` },
      }).then((checkRes) => {
        expect(checkRes.status).to.eq(200);
        const rows = checkRes.body.data || [];
        expect(rows.length, 'Kombinasi yang sama tidak boleh terduplikasi').to.eq(1);
        expect(rows[0].pilihan_skema_c).to.eq(350000);
      });
    });
  });

  it('C. Pengaturan Tarif Reguler (2027/2028 Gel. 1): ubah nominal, verifikasi API & reload, lalu pulihkan nilai awal', () => {
    loginAdmin().then((authData) => {
      ambilSnapshotTarif(authData, '2027/2028', 'Reguler', 'Gelombang 1').then((awal) => {
        snapshotPemulihan.push(awal);
        const nominalBaru = Number(awal.pilihan_skema_a) + 10000;
        const totalPutraBaru = Number(awal.total_biaya_tahun_pertama) + 10000;

        cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
        cy.intercept('POST', '**/api/admin/master-tarif').as('postMasterTarif');

        bukaHalamanMasterTarif(authData);
        cy.wait('@getMasterTarif');

        cy.get('form select.sd-form-select').select('2027/2028');
        cy.contains('form button', 'Reguler').click();
        cy.contains('form button', 'Gel. 1').click();

        cy.contains('form .sd-form-group label', 'SPP Pilihan A')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(awal.pilihan_skema_a));

        isiInputFormUtama('SPP Pilihan A', nominalBaru);
        cy.contains('button', 'Simpan Tarif').click();

        cy.wait('@postMasterTarif').then((res) => {
          expect(res.response.statusCode).to.eq(200);
          expect(res.response.body.data.pilihan_skema_a).to.eq(nominalBaru);
          expect(res.response.body.data.total_biaya_tahun_pertama).to.eq(totalPutraBaru);
        });
        cy.wait('@getMasterTarif');

        // Reload halaman & pastikan perubahan bertahan
        cy.intercept('GET', '**/api/admin/master-tarif*').as('getTarifReload');
        cy.reload();
        cy.wait('@getTarifReload');
        cy.contains('form .sd-form-group label', 'SPP Pilihan A')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(nominalBaru));
      });
    });
  });

  it('D. Pengaturan Tarif Inklusi Kategori A (2027/2028 Gel. 1): ubah nominal, tidak tertukar kategori lain & pulihkan nilai awal', () => {
    loginAdmin().then((authData) => {
      ambilSnapshotTarif(authData, '2027/2028', 'Inklusi', 'Gelombang 1', 'A').then((awalA) => {
        snapshotPemulihan.push(awalA);
        const nominalBaru = Number(awalA.spp_bulanan) + 15000;

        cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
        cy.intercept('POST', '**/api/admin/master-tarif').as('postMasterTarif');

        bukaHalamanMasterTarif(authData);
        cy.wait('@getMasterTarif');

        cy.get('form select.sd-form-select').select('2027/2028');
        cy.contains('form button', 'Inklusi').click();
        cy.contains('form button', 'Gel. 1').click();
        cy.contains('form button', 'Kategori A').click();

        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori A)')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(awalA.spp_bulanan));

        isiInputFormUtama('SPP Bulanan (Kategori A)', nominalBaru);
        cy.contains('button', 'Simpan Tarif').click();

        cy.wait('@postMasterTarif').then((res) => {
          expect(res.response.statusCode).to.eq(200);
          expect(res.response.body.data.kategori_pendampingan).to.eq('A');
          expect(res.response.body.data.spp_bulanan).to.eq(nominalBaru);
        });
        cy.wait('@getMasterTarif');

        // Reload & pastikan Kategori A berubah dan B/C tidak tertukar
        cy.intercept('GET', '**/api/admin/master-tarif*').as('getTarifReload');
        cy.reload();
        cy.wait('@getTarifReload');
        cy.contains('form button', 'Inklusi').click();
        cy.contains('form button', 'Kategori A').click();
        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori A)')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(nominalBaru));

        cy.contains('form button', 'Kategori B').click();
        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori B)')
          .closest('.sd-form-group')
          .find('input')
          .should('not.have.value', String(nominalBaru));
      });
    });
  });

  it('E. Pengaturan Tarif Inklusi Kategori B (2027/2028 Gel. 1): ubah nominal, tidak tertukar kategori lain & pulihkan nilai awal', () => {
    loginAdmin().then((authData) => {
      ambilSnapshotTarif(authData, '2027/2028', 'Inklusi', 'Gelombang 1', 'B').then((awalB) => {
        snapshotPemulihan.push(awalB);
        const nominalBaru = Number(awalB.spp_bulanan) + 15000;

        cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
        cy.intercept('POST', '**/api/admin/master-tarif').as('postMasterTarif');

        bukaHalamanMasterTarif(authData);
        cy.wait('@getMasterTarif');

        cy.get('form select.sd-form-select').select('2027/2028');
        cy.contains('form button', 'Inklusi').click();
        cy.contains('form button', 'Gel. 1').click();
        cy.contains('form button', 'Kategori B').click();

        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori B)')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(awalB.spp_bulanan));

        isiInputFormUtama('SPP Bulanan (Kategori B)', nominalBaru);
        cy.contains('button', 'Simpan Tarif').click();

        cy.wait('@postMasterTarif').then((res) => {
          expect(res.response.statusCode).to.eq(200);
          expect(res.response.body.data.kategori_pendampingan).to.eq('B');
          expect(res.response.body.data.spp_bulanan).to.eq(nominalBaru);
        });
        cy.wait('@getMasterTarif');

        cy.intercept('GET', '**/api/admin/master-tarif*').as('getTarifReload');
        cy.reload();
        cy.wait('@getTarifReload');
        cy.contains('form button', 'Inklusi').click();
        cy.contains('form button', 'Kategori B').click();
        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori B)')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(nominalBaru));

        cy.contains('form button', 'Kategori A').click();
        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori A)')
          .closest('.sd-form-group')
          .find('input')
          .should('not.have.value', String(nominalBaru));
      });
    });
  });

  it('F. Pengaturan Tarif Inklusi Kategori C (2027/2028 Gel. 1): ubah nominal, tidak tertukar kategori lain & pulihkan nilai awal', () => {
    loginAdmin().then((authData) => {
      ambilSnapshotTarif(authData, '2027/2028', 'Inklusi', 'Gelombang 1', 'C').then((awalC) => {
        snapshotPemulihan.push(awalC);
        const nominalBaru = Number(awalC.spp_bulanan) + 15000;

        cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
        cy.intercept('POST', '**/api/admin/master-tarif').as('postMasterTarif');

        bukaHalamanMasterTarif(authData);
        cy.wait('@getMasterTarif');

        cy.get('form select.sd-form-select').select('2027/2028');
        cy.contains('form button', 'Inklusi').click();
        cy.contains('form button', 'Gel. 1').click();
        cy.contains('form button', 'Kategori C').click();

        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori C)')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(awalC.spp_bulanan));

        isiInputFormUtama('SPP Bulanan (Kategori C)', nominalBaru);
        cy.contains('button', 'Simpan Tarif').click();

        cy.wait('@postMasterTarif').then((res) => {
          expect(res.response.statusCode).to.eq(200);
          expect(res.response.body.data.kategori_pendampingan).to.eq('C');
          expect(res.response.body.data.spp_bulanan).to.eq(nominalBaru);
        });
        cy.wait('@getMasterTarif');

        cy.intercept('GET', '**/api/admin/master-tarif*').as('getTarifReload');
        cy.reload();
        cy.wait('@getTarifReload');
        cy.contains('form button', 'Inklusi').click();
        cy.contains('form button', 'Kategori C').click();
        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori C)')
          .closest('.sd-form-group')
          .find('input')
          .should('have.value', String(nominalBaru));

        cy.contains('form button', 'Kategori A').click();
        cy.contains('form .sd-form-group label', 'SPP Bulanan (Kategori A)')
          .closest('.sd-form-group')
          .find('input')
          .should('not.have.value', String(nominalBaru));
      });
    });
  });

  it('G. Validasi & Integritas Data: input negatif UI & API, bukan angka, desimal, inklusi tanpa kategori & simulasi gagal simpan 500', () => {
    loginAdmin().then((authData) => {
      cy.intercept('GET', '**/api/admin/master-tarif*').as('getMasterTarif');
      bukaHalamanMasterTarif(authData);
      cy.wait('@getMasterTarif');

      // 1. Validasi UI form utama: nominal negatif diblokir HTML5 min=0
      isiInputFormUtama('SPP Pilihan A', '-5000');
      cy.contains('button', 'Simpan Tarif').click();
      cy.get('input[type="number"]:invalid').should('have.length.at.least', 1);

      // Kembalikan input UI via reload
      bukaHalamanMasterTarif(authData);
      cy.wait('@getMasterTarif');

      // 2. Validasi backend menolak payload tidak valid (422)
      const invalidPayloads = [
        { nama: 'tahun_ajaran kosong', body: { tahun_ajaran: '', jalur_pendaftaran: 'Reguler', gelombang_pendaftaran: 'Gelombang 1' } },
        { nama: 'nominal negatif', body: { tahun_ajaran: '2099/2100', jalur_pendaftaran: 'Reguler', gelombang_pendaftaran: 'Gelombang 1', pilihan_skema_a: -1000 } },
        { nama: 'nominal bukan angka', body: { tahun_ajaran: '2099/2100', jalur_pendaftaran: 'Reguler', gelombang_pendaftaran: 'Gelombang 1', pilihan_skema_a: 'seratusribu' } },
        { nama: 'nominal desimal', body: { tahun_ajaran: '2099/2100', jalur_pendaftaran: 'Reguler', gelombang_pendaftaran: 'Gelombang 1', pilihan_skema_a: 300000.5 } },
        { nama: 'Inklusi tanpa kategori', body: { tahun_ajaran: '2099/2100', jalur_pendaftaran: 'Inklusi', gelombang_pendaftaran: 'Gelombang 1', spp_bulanan: 700000 } },
      ];

      invalidPayloads.forEach((kasus) => {
        cy.request({
          method: 'POST',
          url: 'http://127.0.0.1:5000/api/admin/master-tarif',
          headers: { Authorization: `Bearer ${authData.token}` },
          body: kasus.body,
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status, `Backend harus menolak kasus: ${kasus.nama}`).to.eq(422);
          expect(res.body.sukses).to.eq(false);
        });
      });

      // 3. Penanganan kegagalan penyimpanan server (500) di UI
      cy.intercept('POST', '**/api/admin/master-tarif', {
        statusCode: 500,
        body: { sukses: false, pesan: 'Gagal menyimpan master tarif: simulasi gangguan server.' },
      }).as('postTarifGagal');

      cy.contains('button', 'Simpan Tarif').click();
      cy.wait('@postTarifGagal');
      cy.contains('Gagal menyimpan master tarif').should('be.visible');
    });
  });

  it('Responsivitas Halaman Master Tarif (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & bebas error JS', () => {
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
        bukaHalamanMasterTarif(authData);

        cy.get('.sd-admin-card-title').should('be.visible').and('contain.text', 'Master Tarif Sekolah');
        cy.contains('button[type="submit"]', 'Simpan Tarif').should('be.visible');

        cy.window().then((win) => {
          const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
          expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
        });

        cy.wrap(jsErrors).should('have.length', 0);
      });
    });
  });
});
