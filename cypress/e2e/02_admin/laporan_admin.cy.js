describe('Pengujian Modul Laporan Admin — Website SD Qita Purwokerto', () => {
  const formatId = (angka) => new Intl.NumberFormat('id-ID').format(Number(angka || 0));

  const loginDanBukaLaporan = () => {
    cy.visit('/login', { timeout: 90000 });
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.loginAdminApi(ADMIN_USERNAME, ADMIN_PASSWORD);
    });
    cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan(\?.*)?$/ }).as('getLaporan');
    cy.visit('/admin/laporan', { timeout: 90000 });
    return cy.wait('@getLaporan', { timeout: 25000 });
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1. Tampilan Ringkasan Keuangan, Rekapitulasi Pembayaran & Tabel Rincian Sesuai Data DB Aktual', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    loginDanBukaLaporan().then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.sukses).to.eq(true);

      const d = interception.response.body.data;
      const rk = d.ringkasan_keuangan;
      const r = d.ringkasan;
      const rincian = d.rincian || [];

      cy.url().should('include', '/admin/laporan');
      cy.contains('.sd-admin-card-title', 'Ringkasan Keuangan Sekolah').should('be.visible');
      cy.contains('.sd-admin-card-subtitle', rk.periode_label).should('be.visible');

      // 3 Kartu Ringkasan Keuangan Sekolah
      cy.contains('.sd-admin-stat-card', 'Total Pemasukan')
        .should('contain.text', 'Rp')
        .and('contain.text', formatId(rk.total_pemasukan))
        .and('contain.text', `${rk.jumlah_transaksi_pemasukan} transaksi`);
      cy.contains('.sd-admin-stat-card', 'Total Pengeluaran')
        .should('contain.text', 'Rp')
        .and('contain.text', formatId(rk.total_pengeluaran))
        .and('contain.text', `${rk.jumlah_transaksi_pengeluaran} transaksi`);
      cy.contains('.sd-admin-stat-card', 'Selisih Pemasukan dan Pengeluaran')
        .should('contain.text', 'Rp')
        .and('contain.text', formatId(rk.selisih));

      // 4 Kartu Laporan Rekapitulasi Pembayaran
      cy.contains('.sd-admin-card-title', 'Laporan Rekapitulasi Pembayaran').should('be.visible');
      cy.contains('.sd-admin-stat-card', 'Total Tagihan Terbit')
        .should('contain.text', formatId(r.total_tagihan_terbit));
      cy.contains('.sd-admin-stat-card', 'Pembayaran Masuk')
        .should('contain.text', formatId(r.total_pembayaran_masuk));
      cy.contains('.sd-admin-stat-card', 'Sisa Tunggakan')
        .should('contain.text', formatId(r.total_tunggakan));
      cy.contains('.sd-admin-stat-card', 'Total Transaksi')
        .should('contain.text', String(r.jumlah_transaksi));

      // API menyediakan data grafik_perbandingan, sedangkan UI tab laporan tidak merender komponen grafik (N/A)
      expect(d.grafik_perbandingan).to.have.property('label').with.length(12);
      cy.get('canvas, .recharts-wrapper').should('not.exist');

      // 10 Header Kolom Tabel Rincian Laporan
      cy.get('.sd-admin-table thead').within(() => {
        [
          'No',
          'No. Transaksi',
          'No. Tagihan',
          'Nama Siswa',
          'Kelas',
          'Pos Tagihan',
          'Nominal Terbayar',
          'Metode',
          'Tanggal',
          'Status',
        ].forEach((kol) => {
          cy.contains('th', kol).should('be.visible');
        });
      });

      if (rincian.length > 0) {
        cy.get('.sd-admin-table tbody tr').should('have.length', rincian.length);
        cy.get('.sd-admin-table tbody tr').first().within(() => {
          cy.contains(rincian[0].nomor_transaksi).should('be.visible');
          cy.contains(rincian[0].nomor_tagihan).should('be.visible');
          cy.contains(rincian[0].nama_siswa).should('be.visible');
          cy.contains(rincian[0].kategori_tagihan).should('be.visible');
          cy.contains(formatId(rincian[0].nominal)).should('be.visible');
          cy.contains(rincian[0].status_transaksi).should('be.visible');
        });
      }
    });

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('2. Filter Periode (Bulanan, Tahunan, Harian, Rentang, Kosong), Pos Tagihan & Status Pembayaran', () => {
    loginDanBukaLaporan().then((initRes) => {
      const totalAwal = (initRes.response.body.data.rincian || []).length;

      // 1. Filter Bulanan (November 2026)
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tipe_periode=bulanan/ }).as('filterBulanan');
      cy.get('.sd-admin-filter-group select').eq(0).select('bulanan');
      cy.wait('@filterBulanan', { timeout: 25000 });

      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tipe_periode=bulanan.*bulan=11.*tahun=2026/ }).as('filterNov2026');
      cy.get('.sd-admin-filter-group select').eq(1).select('11');
      cy.get('.sd-admin-filter-group select').eq(2).select('2026');
      cy.wait('@filterNov2026', { timeout: 25000 }).then((res) => {
        expect(res.response.statusCode).to.eq(200);
        expect(res.response.body.data.ringkasan_keuangan.periode_label).to.eq('November 2026');
      });
      cy.contains('.sd-admin-card-subtitle', 'November 2026').should('be.visible');

      // 2. Filter Tahunan (2026)
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tipe_periode=tahunan.*tahun=2026/ }).as('filterTahunan');
      cy.get('.sd-admin-filter-group select').eq(0).select('tahunan');
      cy.wait('@filterTahunan', { timeout: 25000 }).then((res) => {
        expect(res.response.body.data.ringkasan_keuangan.periode_label).to.eq('Tahun 2026');
      });

      // 3. Filter Harian
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tipe_periode=harian/ }).as('filterHarian');
      cy.get('.sd-admin-filter-group select').eq(0).select('harian');
      cy.wait('@filterHarian', { timeout: 25000 }).then((res) => {
        expect(res.response.body.data.ringkasan_keuangan.periode_label).to.include('Harian:');
      });

      // 4. Filter Rentang Tanggal tanpa transaksi (Januari 2025)
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tipe_periode=rentang/ }).as('filterRentangInit');
      cy.get('.sd-admin-filter-group select').eq(0).select('rentang');
      cy.wait('@filterRentangInit', { timeout: 25000 });

      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tanggal_mulai=2025-01-01.*tanggal_akhir=2025-01-31/ }).as('filterKosong');
      cy.get('.sd-admin-filter-group input[type="date"]').eq(0).clear().type('2025-01-01');
      cy.get('.sd-admin-filter-group input[type="date"]').eq(1).clear().type('2025-01-31');
      cy.wait('@filterKosong', { timeout: 25000 }).then((res) => {
        expect(res.response.body.data.rincian).to.have.length(0);
      });
      cy.contains('Tidak ada data laporan yang sesuai filter.').should('be.visible');

      // 5. Kembalikan ke Semua Periode & uji Filter Jenis Tagihan + Status
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tipe_periode=semua/ }).as('filterSemua');
      cy.get('.sd-admin-filter-group select').eq(0).select('semua');
      cy.wait('@filterSemua', { timeout: 25000 });

      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*jenis_tagihan=SPP/ }).as('filterSpp');
      cy.get('.sd-admin-filter-group select').eq(1).select('SPP');
      cy.wait('@filterSpp', { timeout: 25000 }).then((res) => {
        const rows = res.response.body.data.rincian || [];
        expect(rows.every((x) => x.kategori_tagihan === 'SPP')).to.eq(true);
      });

      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*status=Berhasil/ }).as('filterBerhasil');
      cy.get('.sd-admin-filter-group select').eq(2).select('Berhasil');
      cy.wait('@filterBerhasil', { timeout: 25000 }).then((res) => {
        const rows = res.response.body.data.rincian || [];
        expect(rows.every((x) => x.status_transaksi === 'Berhasil')).to.eq(true);
      });

      // Reset filter ke awal: pastikan query string tidak lagi memuat jenis_tagihan maupun status
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?((?!jenis_tagihan|status).)*$/ }).as('resetFilter');
      cy.get('.sd-admin-filter-group select').eq(1).select('');
      cy.get('.sd-admin-filter-group select').eq(2).select('');
      cy.wait('@resetFilter', { timeout: 25000 }).then((res) => {
        expect((res.response.body.data.rincian || []).length).to.eq(totalAwal);
      });
    });
  });

  it('3. Ekspor Excel (.xls), Ekspor CSV Tagihan & Cetak PDF — Verifikasi Isi File & HTML Cetak Nyata', () => {
    loginDanBukaLaporan().then((interception) => {
      const d = interception.response.body.data;
      const rk = d.ringkasan_keuangan;
      const rincian = d.rincian || [];

      // Pastikan state ringkasan_keuangan dari API sudah ter-render di UI sebelum tombol cetak diklik
      cy.contains('.sd-admin-card-subtitle', rk.periode_label).should('be.visible');

      // 1. Verifikasi Cetak / Unduh PDF via stub window.open
      let htmlCetak = '';
      const closeSpy = cy.spy().as('pdfCloseSpy');
      cy.window().then((win) => {
        cy.stub(win, 'open').callsFake(() => ({
          document: {
            write: (html) => {
              htmlCetak += html;
            },
            close: closeSpy,
          },
        }));
      });

      cy.contains('button', 'Cetak / Unduh PDF').click();
      cy.get('@pdfCloseSpy').should('have.been.calledOnce');
      cy.wrap(null).then(() => {
        expect(htmlCetak).to.include('SD QITA PURWOKERTO');
        expect(htmlCetak).to.include('Laporan Keuangan Sekolah (Pemasukan & Pengeluaran)');
        expect(htmlCetak).to.include(rk.periode_label);
        expect(htmlCetak).to.include(formatId(rk.total_pemasukan));
        expect(htmlCetak).to.include(formatId(rk.total_pengeluaran));
        expect(htmlCetak).to.include('Rincian Pemasukan Berdasarkan Sumber');
        expect(htmlCetak).to.include('Rincian Pengeluaran Berdasarkan Kategori');
        expect(htmlCetak).to.include('window.print()');
      });

      // 2. Verifikasi Ekspor Excel (.xls) ke folder downloads
      const today = new Date().toISOString().slice(0, 10);
      const fileExcel = `${Cypress.config('downloadsFolder')}/Laporan_Keuangan_SD_Qita_${today}.xls`;

      cy.contains('button', 'Ekspor Excel').click();
      cy.contains('File Excel laporan keuangan berhasil diunduh.').should('be.visible');
      cy.readFile(fileExcel, 'utf8').then((excelContent) => {
        expect(excelContent).to.include('SD QITA PURWOKERTO - LAPORAN KEUANGAN SEKOLAH');
        expect(excelContent).to.include(rk.periode_label);
        expect(excelContent).to.include(String(rk.total_pemasukan));
        expect(excelContent).to.include(String(rk.total_pengeluaran));
        expect(excelContent).to.include(String(rk.selisih));
        expect(excelContent).to.include('RINCIAN PEMASUKAN BERDASARKAN SUMBER');
        expect(excelContent).to.include('RINCIAN PENGELUARAN BERDASARKAN KATEGORI');
      });

      // 3. Verifikasi CSV Tagihan ke folder downloads
      const fileCsv = `${Cypress.config('downloadsFolder')}/Laporan_Pembayaran_SD_Qita_${today}.csv`;
      cy.contains('button', 'CSV Tagihan').click();
      cy.contains('Berkas CSV laporan berhasil diunduh.').should('be.visible');
      cy.readFile(fileCsv, 'utf8').then((csvContent) => {
        expect(csvContent).to.include('No,No Transaksi,No Tagihan,Nama Siswa,Kelas,Kategori,Nominal,Metode,Status,Tanggal');
        if (rincian.length > 0) {
          expect(csvContent).to.include(rincian[0].nomor_transaksi);
          expect(csvContent).to.include(rincian[0].nama_siswa);
        }
      });

      // 4. Verifikasi CSV Tagihan saat rincian kosong (periode 2025-01-01 s/d 2025-01-31) menampilkan peringatan
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan\?.*tanggal_mulai=2025-01-01.*tanggal_akhir=2025-01-31/ }).as('lapKosongCsv');
      cy.get('.sd-admin-filter-group select').eq(0).select('rentang');
      cy.get('.sd-admin-filter-group input[type="date"]').eq(0).clear().type('2025-01-01');
      cy.get('.sd-admin-filter-group input[type="date"]').eq(1).clear().type('2025-01-31');
      cy.wait('@lapKosongCsv', { timeout: 25000 });
      cy.contains('Tidak ada data laporan yang sesuai filter.').should('be.visible');
      cy.contains('button', 'CSV Tagihan').click();
      cy.contains('Tidak ada data laporan untuk diekspor.').should('be.visible');
    });
  });

  it('4. Error Handling (Simulasi Mock HTTP 500) & Responsivitas Desktop, Tablet & Mobile', () => {
    cy.visit('/login', { timeout: 90000 });
    cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
      cy.loginAdminApi(ADMIN_USERNAME, ADMIN_PASSWORD);
    });

    // 1. Simulasi API laporan gagal (HTTP 500) tidak menimbulkan white screen
    cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan(\?.*)?$/, times: 1 }, {
      statusCode: 500,
      body: { sukses: false, pesan: 'Gagal memuat laporan dari server.' },
    }).as('errLaporan');
    cy.visit('/admin/laporan', { timeout: 90000 });
    cy.wait('@errLaporan');
    cy.contains('.sd-admin-card-title', 'Ringkasan Keuangan Sekolah').should('be.visible');
    cy.contains('.sd-admin-card-title', 'Laporan Rekapitulasi Pembayaran').should('be.visible');
    cy.contains('Tidak ada data laporan yang sesuai filter.').should('be.visible');

    // 2. Pengujian Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812)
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
      cy.intercept({ method: 'GET', url: /\/api\/admin\/laporan(\?.*)?$/ }).as(`lap_${vp.nama}`);
      cy.visit('/admin/laporan', { timeout: 90000 });
      cy.wait(`@lap_${vp.nama}`, { timeout: 25000 });

      cy.contains('.sd-admin-card-title', 'Ringkasan Keuangan Sekolah').should('be.visible');
      cy.get('.sd-admin-table-container').should('be.visible');

      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });

      cy.wrap(jsErrors).should('have.length', 0);
    });
  });
});
