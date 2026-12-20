describe('Pengujian Halaman Pendaftaran PPDB — Website SD Qita Purwokerto', () => {
  // Buffer PNG 1x1 valid untuk pengujian unggah berkas wajib (KK, Akta, Foto)
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

  const buatBerkasPng = (namaFile) => ({
    contents: Cypress.Buffer.from(pngBase64, 'base64'),
    fileName: namaFile,
    mimeType: 'image/png',
    lastModified: Date.now(),
  });

  // Generator PNG spec-compliant berukuran realistis (tEXt chunk + CRC sebelum IEND) agar dapat menguji batas 3 MB
  const buatPngBerukuran = (namaFile, targetTotalBytes) => {
    const baseBuf = Cypress.Buffer.from(pngBase64, 'base64');
    const iendStart = baseBuf.length - 12; // 12 byte terakhir PNG adalah chunk IEND
    const prefix = baseBuf.subarray(0, iendStart);
    const iend = baseBuf.subarray(iendStart);
    const payloadLen = Math.max(32, targetTotalBytes - prefix.length - iend.length - 12);

    const chunkType = Cypress.Buffer.from('tEXt');
    const keyword = Cypress.Buffer.from('Comment\0');
    const filler = Cypress.Buffer.alloc(Math.max(1, payloadLen - keyword.length), 0x41);
    const chunkData = Cypress.Buffer.concat([keyword, filler]);

    const lenBuf = Cypress.Buffer.alloc(4);
    lenBuf.writeUInt32BE(chunkData.length, 0);

    // Hitung CRC32 IEEE-802.3 untuk type + data
    const crcSrc = Cypress.Buffer.concat([chunkType, chunkData]);
    let crc = 0xffffffff;
    for (let i = 0; i < crcSrc.length; i++) {
      crc ^= crcSrc[i];
      for (let b = 0; b < 8; b++) {
        crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
      }
    }
    const crcBuf = Cypress.Buffer.alloc(4);
    crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 0);

    return {
      contents: Cypress.Buffer.concat([prefix, lenBuf, chunkType, chunkData, crcBuf, iend]),
      fileName: namaFile,
      mimeType: 'image/png',
      lastModified: Date.now(),
    };
  };

  const buatPdfBerukuran = (namaFile, targetTotalBytes) => {
    const header = '%PDF-1.4\n1 0 obj<<>>endobj\n%';
    const footer = '\n%%EOF\n';
    const padLen = Math.max(64, targetTotalBytes - header.length - footer.length);
    return {
      contents: Cypress.Buffer.from(header + 'P'.repeat(padLen) + footer, 'utf8'),
      fileName: namaFile,
      mimeType: 'application/pdf',
      lastModified: Date.now(),
    };
  };

  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-6. Pengujian Tampilan: Halaman PPDB, persyaratan, bagian formulir & tombol tampil', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => {
        if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
      });
    });

    cy.visit('/');
    cy.get('.navigasi-desktop').contains('button', 'PPDB').click();
    cy.get('.navigasi-desktop a[href="/ppdb/pendaftaran"]').should('be.visible');
    cy.get('.navigasi-desktop a[href="/ppdb/pendaftaran"]').click();
    cy.url().should('include', '/ppdb/pendaftaran');

    cy.get('h1.judul-halaman-sub').should('be.visible').and('contain.text', 'Pendaftaran Siswa Baru (PPDB Online)');
    cy.get('p.subjudul-halaman-sub').should('be.visible').and('not.be.empty');

    // Persyaratan utama berkas
    cy.get('.baris-alur-syarat-ringkas .kotak-syarat-ringkas-panel').should('have.length', 2);
    cy.get('.daftar-syarat-ringkas-ul li').should('have.length', 3);
    cy.get('.baris-alur-syarat-ringkas a[href="/ppdb/cek-status"]').should('be.visible');

    // Tahapan & bagian formulir
    cy.get('.alur-tahapan-ppdb .item-tahap-ppdb').should('have.length', 3);
    cy.get('.judul-seksi-formulir').should('have.length.at.least', 3);
    cy.get('#tombol-kirim-formulir-ppdb').should('be.visible').and('be.enabled');

    cy.wrap(jsErrors).should('have.length', 0);
  });

  it('17-18, 23 & 24. Pengujian Validasi: kolom wajib, penolakan format berkas tidak valid (.txt) & tidak menyimpan data', () => {
    cy.intercept('POST', '**/api/umum/pendaftaran-siswa-baru').as('postPpdb');
    cy.visit('/ppdb/pendaftaran');

    // 17-18. Coba submit kosong -> validasi HTML5 required menahan pengiriman
    cy.get('#tombol-kirim-formulir-ppdb').click();
    cy.get('input[name="nama_lengkap_anak"]:invalid').should('have.length', 1);

    // 23. Unggah file .txt yang tidak didukung -> ditolak dengan pesan error
    cy.get('input[type="file"]').eq(0).selectFile(
      {
        contents: Cypress.Buffer.from('bukan gambar', 'utf8'),
        fileName: 'dokumen_salah.txt',
        mimeType: 'text/plain',
      },
      { force: true }
    );
    cy.contains('Format berkas dokumen_salah.txt tidak didukung').scrollIntoView().should('be.visible');

    // Isi seluruh field teks tapi tanpa unggah berkas wajib -> validasi JS menolak & tidak memanggil API
    cy.get('input[name="nama_lengkap_anak"]').type('Uji Validasi Tanpa Berkas');
    cy.get('input[name="nik_anak"]').type('3302010101200001');
    cy.get('input[name="tanggal_lahir"]').type('2019-06-15');
    cy.get('input[name="nama_ayah"]').type('Budi Uji');
    cy.get('input[name="nama_ibu"]').type('Siti Uji');
    cy.get('input[name="nomor_whatsapp"]').type('081234567890');
    cy.get('textarea[name="alamat_domisili"]').type('Jl. Uji Validasi No. 1 Purwokerto');
    cy.get('#tombol-kirim-formulir-ppdb').click();

    cy.contains('Mohon unggah berkas Kartu Keluarga (KK) calon siswa.').scrollIntoView().should('be.visible');
    cy.get('@postPpdb.all').should('have.length', 0);
  });

  it('7-16 & 25-31. Pengisian lengkap, pengiriman PPDB, notifikasi sukses, nomor registrasi & verifikasi DB', () => {
    cy.intercept('POST', '**/api/umum/pendaftaran-siswa-baru').as('kirimPpdb');
    cy.visit('/ppdb/pendaftaran');

    const nikUji = '3302990101209999';
    const namaUji = 'Cypress Uji Pendaftar';

    // Bagian A: Identitas Calon Siswa
    cy.get('input[name="nama_lengkap_anak"]').type(namaUji);
    cy.get('input[name="nama_panggilan"]').type('CyUji');
    cy.get('select[name="jenis_kelamin"]').select('Perempuan');
    cy.get('input[name="nik_anak"]').type(nikUji);
    cy.get('input[name="tempat_lahir"]').clear().type('Purwokerto');
    cy.get('input[name="tanggal_lahir"]').type('2019-05-10');
    cy.get('select[name="agama"]').select('Islam');
    cy.get('select[name="pilihan_program"]').select('Tahfidz & Pembiasaan Akhlak');

    // Bagian B: Data Orang Tua / Wali
    cy.get('input[name="nama_ayah"]').type('Ayah Cypress Uji');
    cy.get('input[name="nama_ibu"]').type('Ibu Cypress Uji');
    cy.get('input[name="nomor_whatsapp"]').type('081299998888');
    cy.get('input[name="email_orang_tua"]').type('cypress.uji@example.com');
    cy.get('textarea[name="alamat_domisili"]').type('Jl. Pengujian Cypress No. 99, Kedungbanteng, Banyumas');

    // Bagian C: Unggah Berkas Wajib (KK, Akta, Pasfoto)
    cy.get('input[type="file"]').eq(0).selectFile(buatBerkasPng('kk_uji.png'), { force: true });
    cy.get('input[type="file"]').eq(1).selectFile(buatBerkasPng('akta_uji.png'), { force: true });
    cy.get('input[type="file"]').eq(2).selectFile(buatBerkasPng('foto_uji.png'), { force: true });

    // Pastikan thumbnail/nama file terunggah
    cy.contains('.nama-berkas-terpilih', 'kk_uji.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'akta_uji.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'foto_uji.png').should('be.visible');

    // Kirim formulir
    cy.get('#tombol-kirim-formulir-ppdb').click();

    cy.wait('@kirimPpdb').then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      expect(interception.response.body.sukses).to.eq(true);

      const noReg = interception.response.body.nomor_registrasi;
      const idReg = interception.response.body.data.id;
      expect(noReg).to.match(/^REG-\d{4}-\d{4}$/);

      // Verifikasi UI sukses & nomor registrasi + tautan lanjut pembayaran
      cy.get('.kotak-sukses-pendaftaran').scrollIntoView().should('be.visible').within(() => {
        cy.contains('Formulir & Dokumen Berhasil Diterima!').should('be.visible');
        cy.contains(namaUji).should('be.visible');
        cy.contains(noReg).should('be.visible');
        cy.get(`a#tombol-lanjutkan-pembayaran-ppdb[href="/ppdb/pembayaran/${noReg}"]`).should('be.visible');
      });

      // Verifikasi data benar-benar tersimpan di database via API cek status
      cy.request(`/api/umum/cek-status-pendaftaran/${noReg}`).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.sukses).to.eq(true);
        expect(res.body.data.nama_lengkap_anak).to.eq(namaUji);
        expect(res.body.data.nik_anak).to.eq(nikUji);
        expect(res.body.data.nomor_whatsapp).to.eq('081299998888');
        expect(res.body.data.pilihan_program).to.eq('Tahfidz & Pembiasaan Akhlak');
      });

      // Bersihkan record dummy hasil pengujian UI agar database tetap bersih
      if (idReg) {
        cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
          cy.request({
            method: 'POST',
            url: '/api/login-admin',
            log: false,
            body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
          }).then((adm) => {
            cy.request({
              method: 'DELETE',
              url: `/api/admin/pendaftaran/${idReg}`,
              headers: { Authorization: `Bearer ${adm.body.token}` },
            });
          });
        });
      }
    });
  });

  it('Validasi ukuran >3MB, unggah 4 dokumen realistis (mendekati 3MB), lanjut Midtrans Sandbox & akses Admin', () => {
    cy.intercept('POST', '**/api/umum/pendaftaran-siswa-baru').as('kirimPpdbRealistis');
    cy.visit('/ppdb/pendaftaran');

    // 1. Tolak berkas melebihi batas 3 MB (3.2 MB) sebelum dikirim ke API
    cy.get('input[type="file"]').eq(0).selectFile(
      buatPngBerukuran('kk_terlalu_besar.png', Math.round(3.2 * 1024 * 1024)),
      { force: true }
    );
    cy.contains('Ukuran berkas kk_terlalu_besar.png melebihi batas 3MB').scrollIntoView().should('be.visible');

    // 2. Isi identitas lengkap calon siswa uji
    const namaUji = `Calon Realistis ${Date.now()}`;
    cy.get('input[name="nama_lengkap_anak"]').type(namaUji);
    cy.get('input[name="nama_panggilan"]').type('Realistis');
    cy.get('select[name="jenis_kelamin"]').select('Laki-laki');
    cy.get('input[name="nik_anak"]').type('3302991102190007');
    cy.get('input[name="tempat_lahir"]').clear().type('Purwokerto');
    cy.get('input[name="tanggal_lahir"]').type('2019-08-17');
    cy.get('select[name="agama"]').select('Islam');
    cy.get('select[name="pilihan_program"]').select('Reguler Bilingual Berkarakter');
    cy.get('input[name="nama_ayah"]').type('Ayah Realistis');
    cy.get('input[name="nama_ibu"]').type('Ibu Realistis');
    cy.get('input[name="nomor_whatsapp"]').type('081277776666');
    cy.get('textarea[name="alamat_domisili"]').type('Jl. Kemerdekaan Uji No. 45, Purwokerto');

    // 3. Unggah 4 dokumen realistis sekaligus (~250 KB, ~2.5 MB mendekati batas 3 MB, ~180 KB, dan ~220 KB PDF)
    cy.get('input[type="file"]').eq(0).selectFile(buatPngBerukuran('kk_realistis.png', 250 * 1024), { force: true });
    cy.get('input[type="file"]').eq(1).selectFile(buatPngBerukuran('akta_mendekati_3mb.png', 2500 * 1024), { force: true });
    cy.get('input[type="file"]').eq(2).selectFile(buatPngBerukuran('pasfoto_realistis.png', 180 * 1024), { force: true });
    cy.get('input[type="file"]').eq(3).selectFile(buatPdfBerukuran('ijazah_tk_realistis.pdf', 220 * 1024), { force: true });

    cy.contains('.nama-berkas-terpilih', 'kk_realistis.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'akta_mendekati_3mb.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'pasfoto_realistis.png').should('be.visible');
    cy.contains('.nama-berkas-terpilih', 'ijazah_tk_realistis.pdf').should('be.visible');

    // 4. Kirim pendaftaran & verifikasi sukses (bebas SQLSTATE 1406)
    cy.get('#tombol-kirim-formulir-ppdb').click();

    cy.wait('@kirimPpdbRealistis', { timeout: 30000 }).then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      expect(interception.response.body.sukses).to.eq(true);
      const dataResp = interception.response.body.data;
      const noReg = interception.response.body.nomor_registrasi;
      expect(noReg).to.match(/^REG-\d{4}-\d{4}$/);
      expect(dataResp.dokumen_kk).to.eq(undefined);
      expect(dataResp.status_dokumen).to.deep.equal({
        kk: true,
        akta: true,
        foto: true,
        ijazah_tk: true,
      });

      // 5. Lanjut ke halaman pembayaran Midtrans Sandbox
      cy.get(`a#tombol-lanjutkan-pembayaran-ppdb[href="/ppdb/pembayaran/${noReg}"]`).click();
      cy.url().should('include', `/ppdb/pembayaran/${noReg}`);
      cy.contains(namaUji).should('be.visible');

      // Uji pembuatan transaksi Midtrans Sandbox
      cy.request('POST', `/api/umum/bayar-charge/${noReg}`, { metode: 'bca' }).then((chg) => {
        expect(chg.status).to.be.oneOf([200, 201]);
        expect(chg.body.sukses).to.eq(true);
      });

      // 6. Verifikasi Admin dapat mengakses dokumen & Siswa/Publik ditolak, lalu cleanup
      cy.request({
        method: 'GET',
        url: `/api/admin/pendaftaran/${dataResp.id}/dokumen/kk`,
        failOnStatusCode: false,
      }).then((unauthRes) => {
        expect(unauthRes.status).to.eq(401);
      });

      cy.env(['ADMIN_USERNAME', 'ADMIN_PASSWORD']).then(({ ADMIN_USERNAME, ADMIN_PASSWORD }) => {
        cy.request({
          method: 'POST',
          url: '/api/login-admin',
          log: false,
          body: { identitas: ADMIN_USERNAME, kata_sandi: ADMIN_PASSWORD },
        }).then((adminRes) => {
          const token = adminRes.body.token;
          cy.request({
            method: 'GET',
            url: `/api/admin/pendaftaran/${dataResp.id}/dokumen/akta`,
            headers: { Authorization: `Bearer ${token}` },
            encoding: 'binary',
          }).then((dokRes) => {
            expect(dokRes.status).to.eq(200);
            expect(dokRes.headers['content-type']).to.include('image/png');
          });

          // Pastikan Admin dapat membuka modal Edit & Detail serta melihat pratinjau dokumen di UI
          cy.visit('/admin/pendaftaran', {
            onBeforeLoad(win) {
              win.localStorage.setItem('sd_qita_token', token);
              win.localStorage.setItem('sd_qita_pengguna', JSON.stringify(adminRes.body.pengguna));
            },
          });
          cy.contains('.sd-admin-table tbody tr', namaUji).find('button[title="Edit & Detail"]').click();
          cy.get('.sd-admin-modal').should('be.visible').within(() => {
            cy.contains('Berkas Dokumen Persyaratan PPDB').should('be.visible');
            cy.contains('button', 'Kartu Keluarga (KK)').should('be.enabled').click();
          });
          cy.get('.sd-admin-modal img[alt*="Kartu Keluarga"]')
            .should('be.visible')
            .closest('.sd-admin-modal')
            .contains('button', 'Tutup')
            .click();

          cy.request({
            method: 'DELETE',
            url: `/api/admin/pendaftaran/${dataResp.id}`,
            headers: { Authorization: `Bearer ${token}` },
          }).then((delRes) => {
            expect(delRes.status).to.eq(200);
          });
        });
      });
    });
  });

  it('Responsivitas (Desktop 1366x768, Tablet 768x1024, Mobile 375x812) & tanpa overflow/error JS', () => {
    const viewports = [
      { nama: 'Desktop', w: 1366, h: 768, isMobile: false },
      { nama: 'Tablet', w: 768, h: 1024, isMobile: true },
      { nama: 'Mobile', w: 375, h: 812, isMobile: true },
    ];

    viewports.forEach((vp) => {
      const jsErrors = [];
      cy.on('window:before:load', (win) => {
        win.addEventListener('error', (e) => {
          if (!/ResizeObserver loop/i.test(e.message || '')) jsErrors.push(e.message);
        });
      });

      cy.viewport(vp.w, vp.h);
      cy.visit('/ppdb/pendaftaran');

      cy.get('h1.judul-halaman-sub').should('be.visible');
      cy.get('input[name="nama_lengkap_anak"]').should('be.visible');
      cy.get('#tombol-kirim-formulir-ppdb').should('be.visible');
      cy.get('footer.kaki-halaman').should('exist');

      if (vp.isMobile) {
        cy.get('#tombol-hamburger-mobile').should('be.visible');
      } else {
        cy.get('.navigasi-desktop').should('be.visible');
      }

      cy.window().then((win) => {
        const overflow = win.document.documentElement.scrollWidth - win.innerWidth;
        expect(overflow, `Horizontal overflow pada ${vp.nama} (${vp.w}x${vp.h})`).to.be.at.most(2);
      });

      cy.wrap(jsErrors).should('have.length', 0);
    });
  });
});
