// Script Eksekusi Migrasi & Seeding Data Tagihan & Tabungan Siswa SD Qita
import pool from '../config/database.js';
import fs from 'fs';
import path from 'path';

async function jalankanMigrasi() {
  console.log('🚀 Memulai migrasi skema tabel tagihan dan tabungan siswa...');
  try {
    const fileSql = path.resolve('database', 'migrations', '06_skema_tagihan_dan_tabungan_siswa.sql');
    const sqlKonten = fs.readFileSync(fileSql, 'utf8');

    // Hapus komentar SQL
    const sqlBersih = sqlKonten.replace(/--.*$/gm, '');
    const statements = sqlBersih
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 5 && !s.toLowerCase().startsWith('use '));

    for (const statement of statements) {
      console.log('Menjalankan DDL:', statement.substring(0, 45) + '...');
      await pool.query(statement);
    }
    console.log('✅ Skema tabel tagihan dan tabungan siswa berhasil dibuat / diverifikasi.');

    // Mengambil seluruh nomor registrasi siswa yang sudah terdaftar di database
    const [daftarSiswa] = await pool.query('SELECT nomor_registrasi, nama_lengkap_anak FROM pendaftaran_siswa_baru');
    console.log(`📋 Ditemukan ${daftarSiswa.length} siswa untuk inisialisasi data tagihan & tabungan.`);

    for (const siswa of daftarSiswa) {
      const noReg = siswa.nomor_registrasi;

      // 1. Inisialisasi Saldo Tabungan jika belum ada
      const [cekTabungan] = await pool.query('SELECT id FROM tabungan_siswa WHERE nomor_registrasi = ?', [noReg]);
      if (cekTabungan.length === 0) {
        const saldoAwal = 1250000;
        await pool.query(
          'INSERT INTO tabungan_siswa (nomor_registrasi, saldo) VALUES (?, ?)',
          [noReg, saldoAwal]
        );

        // Tambah riwayat transaksi tabungan awal
        await pool.query(
          `INSERT INTO transaksi_tabungan_siswa 
           (nomor_transaksi, nomor_registrasi, tipe_transaksi, nominal, saldo_sebelum, saldo_sesudah, keterangan, metode, status)
           VALUES (?, ?, 'Setoran', ?, 0, ?, 'Setoran awal pembukaan rekening tabungan siswa', 'Setoran Sekolah (Kesiswaan)', 'Berhasil')`,
          [`TRX-TAB-${Date.now()}-${Math.floor(Math.random() * 1000)}`, noReg, saldoAwal, saldoAwal]
        );
      }

      // 2. Inisialisasi Data Tagihan Standar jika belum ada tagihan untuk siswa ini
      const [cekTagihan] = await pool.query('SELECT id FROM tagihan_siswa WHERE nomor_registrasi = ?', [noReg]);
      if (cekTagihan.length === 0) {
        const tagihanDefault = [
          {
            nomor_tagihan: `TAG-REG-${noReg}-01`,
            kategori: 'Registrasi Ulang',
            judul_tagihan: 'Biaya Administrasi & Registrasi Ulang PPDB TA 2026/2027',
            periode_bulan: 7,
            periode_tahun: 2026,
            nominal: 250000,
            nominal_terbayar: 250000,
            status: 'Lunas',
            jatuh_tempo: '2026-07-15',
            keterangan: 'Biaya pendaftaran dan observasi ananda telah lunas.',
          },
          {
            nomor_tagihan: `TAG-SPP-${noReg}-07`,
            kategori: 'SPP',
            judul_tagihan: 'SPP Syariah & Pembiasaan Karakter - Juli 2026',
            periode_bulan: 7,
            periode_tahun: 2026,
            nominal: 350000,
            nominal_terbayar: 350000,
            status: 'Lunas',
            jatuh_tempo: '2026-07-10',
            keterangan: 'Iuran SPP bulan pertama tahun ajaran baru lunas.',
          },
          {
            nomor_tagihan: `TAG-SPP-${noReg}-08`,
            kategori: 'SPP',
            judul_tagihan: 'SPP Syariah & Pembiasaan Karakter - Agustus 2026',
            periode_bulan: 8,
            periode_tahun: 2026,
            nominal: 350000,
            nominal_terbayar: 350000,
            status: 'Lunas',
            jatuh_tempo: '2026-08-10',
            keterangan: 'Iuran SPP bulan Agustus telah dibayar via QRIS.',
          },
          {
            nomor_tagihan: `TAG-SPP-${noReg}-09`,
            kategori: 'SPP',
            judul_tagihan: 'SPP Syariah & Pembiasaan Karakter - September 2026',
            periode_bulan: 9,
            periode_tahun: 2026,
            nominal: 350000,
            nominal_terbayar: 0,
            status: 'Belum Lunas',
            jatuh_tempo: '2026-09-10',
            keterangan: 'Tagihan SPP bulan berjalan, batas pembayaran tgl 10.',
          },
          {
            nomor_tagihan: `TAG-SPP-${noReg}-10`,
            kategori: 'SPP',
            judul_tagihan: 'SPP Syariah & Pembiasaan Karakter - Oktober 2026',
            periode_bulan: 10,
            periode_tahun: 2026,
            nominal: 350000,
            nominal_terbayar: 0,
            status: 'Belum Lunas',
            jatuh_tempo: '2026-10-10',
            keterangan: 'Tagihan SPP bulan depan.',
          },
          {
            nomor_tagihan: `TAG-GDG-${noReg}-01`,
            kategori: 'Uang Gedung',
            judul_tagihan: 'Infaq Sarana, Prasarana & Laboratorium Ramah Anak',
            periode_bulan: 7,
            periode_tahun: 2026,
            nominal: 5000000,
            nominal_terbayar: 2500000,
            status: 'Cicilan',
            jatuh_tempo: '2026-12-31',
            keterangan: 'Tahap 1 (Rp2.500.000) telah lunas. Sisa pembayaran Rp2.500.000.',
          },
          {
            nomor_tagihan: `TAG-EKS-${noReg}-01`,
            kategori: 'Ekstrakurikuler',
            judul_tagihan: 'Kegiatan Ekstrakurikuler Robotika & Outbound Tilawati',
            periode_bulan: 9,
            periode_tahun: 2026,
            nominal: 150000,
            nominal_terbayar: 0,
            status: 'Belum Lunas',
            jatuh_tempo: '2026-09-25',
            keterangan: 'Perlengkapan modul praktikum robotika dan kepanduan.',
          },
        ];

        for (const t of tagihanDefault) {
          await pool.query(
            `INSERT INTO tagihan_siswa 
             (nomor_tagihan, nomor_registrasi, kategori, judul_tagihan, periode_bulan, periode_tahun, nominal, nominal_terbayar, tanggal_jatuh_tempo, status, keterangan)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              t.nomor_tagihan,
              noReg,
              t.kategori,
              t.judul_tagihan,
              t.periode_bulan,
              t.periode_tahun,
              t.nominal,
              t.nominal_terbayar,
              t.jatuh_tempo,
              t.status,
              t.keterangan,
            ]
          );

          // Jika tagihan lunas atau cicilan, buat riwayat transaksi pembayarannya
          if (t.status === 'Lunas' || t.status === 'Cicilan') {
            await pool.query(
              `INSERT INTO transaksi_pembayaran_tagihan
               (nomor_transaksi, nomor_tagihan, nomor_registrasi, nominal, metode_pembayaran, status_transaksi, midtrans_order_id, dibayar_pada, keterangan)
               VALUES (?, ?, ?, ?, 'Midtrans Gateway (BCA Virtual Account)', 'Berhasil', ?, NOW(), ?)`,
              [
                `TRX-${t.nomor_tagihan}`,
                t.nomor_tagihan,
                noReg,
                t.nominal_terbayar,
                `ORDER-${t.nomor_tagihan}`,
                `Pembayaran sah untuk ${t.judul_tagihan}`,
              ]
            );
          }
        }
      }
    }

    console.log('🎉 Migrasi & Seeding Tagihan serta Tabungan Siswa SELESAI!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal menjalankan migrasi tagihan & tabungan:', err);
    process.exit(1);
  }
}

jalankanMigrasi();
