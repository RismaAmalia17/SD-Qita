describe('Pengujian Modul Tabungan Siswa (Admin) — Website SD Qita Purwokerto', () => {
  const formatId = (angka) => new Intl.NumberFormat('id-ID').format(Number(angka || 0));

  const loginDanBukaTabungan = () => {
    cy.visit('/login', { timeout: 90000 });
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.loginAdminApi(ADMIN_USERNAME, ADMIN_PASSWORD);
    });
    cy.intercept({ method: 'GET', url: /\/api\/admin\/tabungan(\?.*)?$/ }).as('getTabungan');
    cy.visit('/admin/tabungan', { timeout: 90000 });
    return cy.wait('@getTabungan', { timeout: 25000 });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1. Tampilan Daftar Tabungan Siswa, 4 Kartu Metrik & Konsistensi Total Saldo DB Aktual', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginDanBukaTabungan().then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.sukses).to.eq(true);

      const d = interception.response.body.data;
      const ring = d.ringkasan;
      const daftar = d.daftar_siswa || [];

      cy.url().should('include', '/admin/tabungan');
      cy.contains('.sd-admin-card-title', 'Tabungan Siswa SD Qita').should('be.visible');

      // 4 Kartu Metrik Tabungan sesuai API & konsisten secara matematis
      const sumSaldoSiswa = daftar.reduce((acc, s) => acc + Number(s.saldo || 0), 0);
      expect(Number(ring.total_saldo)).to.eq(sumSaldoSiswa);
      expect(Number(ring.jumlah_nasabah)).to.eq(daftar.length);

      cy.contains('.sd-admin-stat-card', 'Total Saldo Terhimpun')
        .should('contain.text', 'Rp')
        .and('contain.text', formatId(ring.total_saldo));
      cy.contains('.sd-admin-stat-card', 'Total Setoran Masuk')
        .should('contain.text', 'Rp')
        .and('contain.text', formatId(ring.total_setoran));
      cy.contains('.sd-admin-stat-card', 'Total Penggunaan')
        .should('contain.text', 'Rp')
        .and('contain.text', formatId(ring.total_penggunaan));
      cy.contains('.sd-admin-stat-card', 'Jumlah Rekening')
        .should('contain.text', String(ring.jumlah_nasabah));

      // Sub-tab Saldo Nasabah aktif secara default
      cy.contains('button', 'Saldo Nasabah').should('have.class', 'sd-btn-primary');
      cy.get('.sd-admin-table thead').within(() => {
        ['No', 'No. Rekening', 'No. Registrasi', 'Nama Siswa', 'Kelas', 'Saldo Aktif', 'Pembaruan Terakhir'].forEach((kol) => {
          cy.contains('th', kol).should('be.visible');
        });
      });

      expect(daftar.length).to.be.greaterThan(0);
      cy.get('.sd-admin-table tbody tr').should('have.length', daftar.length);
      cy.get('.sd-admin-table tbody tr').first().within(() => {
        cy.contains(daftar[0].nomor_rekening).should('be.visible');
        cy.contains(daftar[0].nomor_registrasi).should('be.visible');
        cy.contains(daftar[0].nama_siswa).should('be.visible');
        cy.contains(formatId(daftar[0].saldo)).should('be.visible');
      });

      // Verifikasi modul bersifat monitoring (tidak ada form transaksi masuk/keluar manual di Admin)
      cy.get('.sd-admin-filter-group select').should('not.exist');
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('2. Sub-Tab Riwayat Mutasi & Konsistensi Saldo Sebelum/Sesudah (Data DB Aktual)', () => {
    loginDanBukaTabungan().then((interception) => {
      const d = interception.response.body.data;
      const daftar = d.daftar_siswa || [];
      const mutasi = d.riwayat_mutasi || [];

      cy.contains('button', 'Riwayat Mutasi').click();
      cy.contains('button', 'Riwayat Mutasi').should('have.class', 'sd-btn-primary');

      cy.get('.sd-admin-table thead').within(() => {
        ['No', 'No. Transaksi', 'Nama Siswa', 'Tipe', 'Nominal', 'Saldo Sebelum', 'Saldo Sesudah', 'Keterangan', 'Tanggal'].forEach((kol) => {
          cy.contains('th', kol).should('be.visible');
        });
      });

      expect(mutasi.length).to.be.greaterThan(0);
      cy.get('.sd-admin-table tbody tr').should('have.length', mutasi.length);

      // Verifikasi integritas aritmetika mutasi tabungan pada setiap baris
      mutasi.forEach((m) => {
        const sebelum = Number(m.saldo_sebelum);
        const nominal = Number(m.nominal);
        const sesudah = Number(m.saldo_sesudah);
        expect(nominal).to.be.greaterThan(0);
        if (m.status === 'Berhasil') {
          if (m.tipe_transaksi === 'Setoran') {
            expect(sesudah, `Mutasi ${m.nomor_transaksi}`).to.eq(sebelum + nominal);
          } else if (m.tipe_transaksi === 'Penarikan') {
            expect(sesudah, `Mutasi ${m.nomor_transaksi}`).to.eq(sebelum - nominal);
          }
        }
      });

      // Cocokkan saldo akhir siswa dengan mutasi terbaru miliknya
      const mutasiTerbaru = mutasi[0];
      const rekeningSiswa = daftar.find((s) => s.nomor_registrasi === mutasiTerbaru.nomor_registrasi);
      expect(rekeningSiswa).to.exist;
      expect(Number(rekeningSiswa.saldo)).to.eq(Number(mutasiTerbaru.saldo_sesudah));

      cy.get('.sd-admin-table tbody tr').first().within(() => {
        cy.contains(mutasiTerbaru.nomor_transaksi).should('be.visible');
        cy.contains(mutasiTerbaru.nama_siswa).should('be.visible');
        cy.contains(mutasiTerbaru.tipe_transaksi).should('be.visible');
        cy.contains(formatId(mutasiTerbaru.saldo_sebelum)).should('be.visible');
        cy.contains(formatId(mutasiTerbaru.saldo_sesudah)).should('be.visible');
      });
    });
  });

  it('3. Pencarian Data Tabungan (Nama Siswa, No. Registrasi, Pencarian Kosong & Reset)', () => {
    loginDanBukaTabungan().then((initRes) => {
      const totalAwal = (initRes.response.body.data.daftar_siswa || []).length;
      const sample = (initRes.response.body.data.daftar_siswa || []).find((s) => Number(s.saldo) > 0) || initRes.response.body.data.daftar_siswa[0];

      // 1. Cari berdasarkan nama siswa
      const kataNama = sample.nama_siswa.split(' ')[0];
      cy.intercept({ method: 'GET', url: new RegExp(`/api/admin/tabungan\\?cari=${encodeURIComponent(kataNama)}`) }).as('cariNama');
      cy.get('.sd-admin-search-input').type(kataNama, { delay: 0 });
      cy.wait('@cariNama', { timeout: 25000 }).then((res) => {
        const rows = res.response.body.data.daftar_siswa || [];
        expect(rows.length).to.be.greaterThan(0);
        expect(rows.some((r) => r.nomor_registrasi === sample.nomor_registrasi)).to.eq(true);
      });
      cy.get('.sd-admin-table tbody').should('contain.text', sample.nama_siswa);

      // Pastikan sub-tab Riwayat Mutasi juga mengikuti filter pencarian
      cy.contains('button', 'Riwayat Mutasi').click();
      cy.get('.sd-admin-table tbody').should('contain.text', sample.nama_siswa);

      // 2. Cari dengan kata kunci tidak terdaftar pada kedua sub-tab
      cy.intercept({ method: 'GET', url: /\/api\/admin\/tabungan\?cari=SISWA-TIDAK-ADA/ }).as('cariKosong');
      cy.get('.sd-admin-search-input').clear().type('SISWA-TIDAK-ADA', { delay: 0 });
      cy.wait('@cariKosong', { timeout: 25000 });
      cy.contains('Belum ada riwayat mutasi tabungan.').should('be.visible');

      cy.contains('button', 'Saldo Nasabah').click();
      cy.contains('Belum ada data tabungan siswa.').should('be.visible');

      // 3. Reset pencarian mengembalikan daftar awal
      cy.intercept({ method: 'GET', url: /\/api\/admin\/tabungan$/ }).as('cariReset');
      cy.get('.sd-admin-search-input').clear();
      cy.wait('@cariReset', { timeout: 25000 });
      cy.get('.sd-admin-table tbody tr').should('have.length', totalAwal);
    });
  });

  it('4. Simulasi Transaksi Masuk & Keluar, Error Handling (Mock 500) & Responsivitas', () => {
    cy.visit('/login', { timeout: 90000 });
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.loginAdminApi(ADMIN_USERNAME, ADMIN_PASSWORD);
    });

    // 1. Simulasi Mock Transaksi Masuk (Setoran) dan Keluar (Penarikan) untuk verifikasi badge, tanda +/- & konsistensi saldo
    const mockTabungan = {
      sukses: true,
      data: {
        ringkasan: {
          total_saldo: 450000,
          total_setoran: 600000,
          total_penggunaan: 150000,
          jumlah_nasabah: 1,
        },
        daftar_siswa: [
          {
            id: 1,
            nomor_rekening: 'TAB-REG-2026-8801',
            nomor_registrasi: 'REG-2026-8801',
            nama_siswa: 'Nabila Putri Ramadhani',
            kelas: 'Kelas 2',
            saldo: 450000,
            diperbarui_pada: '2026-12-10 09:30:00',
          },
        ],
        riwayat_mutasi: [
          {
            id: 2,
            nomor_transaksi: 'TRX-TAB-20261210-02',
            nama_siswa: 'Nabila Putri Ramadhani',
            tipe_transaksi: 'Penarikan',
            nominal: 150000,
            saldo_sebelum: 600000,
            saldo_sesudah: 450000,
            keterangan: 'Pembayaran SPP Desember',
            dibuat_pada: '2026-12-10 09:30:00',
          },
          {
            id: 1,
            nomor_transaksi: 'TRX-TOPUP-20261209-01',
            nama_siswa: 'Nabila Putri Ramadhani',
            tipe_transaksi: 'Setoran',
            nominal: 100000,
            saldo_sebelum: 500000,
            saldo_sesudah: 600000,
            keterangan: 'Top-Up Saldo Tabungan',
            dibuat_pada: '2026-12-09 08:00:00',
          },
        ],
      },
    };

    cy.intercept({ method: 'GET', url: /\/api\/admin\/tabungan(\?.*)?$/, times: 1 }, mockTabungan).as('mockTabungan');
    cy.visit('/admin/tabungan', { timeout: 90000 });
    cy.wait('@mockTabungan');

    cy.contains('button', 'Riwayat Mutasi').click();
    cy.contains('.sd-admin-table tbody tr', 'TRX-TAB-20261210-02').within(() => {
      cy.get('.sd-badge-warning').should('contain.text', 'Penarikan');
      cy.root().invoke('text').should('match', /-\s*Rp\s*150\.000/);
      cy.contains('600.000').should('be.visible');
      cy.contains('450.000').should('be.visible');
    });
    cy.contains('.sd-admin-table tbody tr', 'TRX-TOPUP-20261209-01').within(() => {
      cy.get('.sd-badge-success').should('contain.text', 'Setoran');
      cy.root().invoke('text').should('match', /\+\s*Rp\s*100\.000/);
      cy.contains('500.000').should('be.visible');
      cy.contains('600.000').should('be.visible');
    });

    // 2. Simulasi Error Server (HTTP 500) tidak memunculkan white screen
    cy.intercept({ method: 'GET', url: /\/api\/admin\/tabungan(\?.*)?$/, times: 1 }, {
      statusCode: 500,
      body: { sukses: false, pesan: 'Gagal memuat tabungan.' },
    }).as('errTabungan');
    cy.visit('/admin/tabungan', { timeout: 90000 });
    cy.wait('@errTabungan');
    cy.contains('.sd-admin-card-title', 'Tabungan Siswa SD Qita').should('be.visible');
    cy.contains('Belum ada data tabungan siswa.').should('be.visible');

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
      cy.intercept({ method: 'GET', url: /\/api\/admin\/tabungan(\?.*)?$/ }).as(`tab_${vp.nama}`);
      cy.visit('/admin/tabungan', { timeout: 90000 });
      cy.wait(`@tab_${vp.nama}`, { timeout: 25000 });

      cy.contains('.sd-admin-card-title', 'Tabungan Siswa SD Qita').should('be.visible');
      cy.get('.sd-admin-table-container').should('be.visible');

      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });

      cy.wrap(jsErrors).should('have.length', 0);
    });
  });
});
