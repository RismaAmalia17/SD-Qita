
import kolamKoneksi from '../config/database.js';

async function jalankan() {
  try {
    console.log('Menerapkan migrasi kolom dokumen...');
    const koloms = [
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `nama_ayah` VARCHAR(150) NULL AFTER `nama_orang_tua_wali`",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `pekerjaan_ayah` VARCHAR(100) NULL AFTER `nama_ayah`",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `nama_ibu` VARCHAR(150) NULL AFTER `pekerjaan_ayah`",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `pekerjaan_ibu` VARCHAR(100) NULL AFTER `nama_ibu`",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `anak_ke` INT NULL AFTER `pekerjaan_ibu`",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `jumlah_saudara` INT NULL AFTER `anak_ke`",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `dokumen_kk` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `dokumen_akta` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `dokumen_foto` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` ADD COLUMN IF NOT EXISTS `dokumen_ijazah_tk` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` MODIFY COLUMN `dokumen_kk` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` MODIFY COLUMN `dokumen_akta` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` MODIFY COLUMN `dokumen_foto` LONGTEXT NULL",
      "ALTER TABLE `pendaftaran_siswa_baru` MODIFY COLUMN `dokumen_ijazah_tk` LONGTEXT NULL",
    ];

    for (const sql of koloms) {
      try {
        await kolamKoneksi.query(sql);
      } catch (err) {
        console.warn('Kolom mungkin sudah ada atau kendala:', err.message);
      }
    }
    console.log('✅ Migrasi dokumen berhasil dijalankan!');
  } catch (error) {
    console.error('Kendala migrasi:', error);
  } finally {
    process.exit(0);
  }
}

jalankan();

