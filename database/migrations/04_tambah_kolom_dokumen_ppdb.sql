-- Migration: Tambah Kolom Dokumen dan Kelengkapan Keluarga PPDB SD Qita
USE `sd_qita_db`;

ALTER TABLE `pendaftaran_siswa_baru`
  ADD COLUMN IF NOT EXISTS `nama_ayah` VARCHAR(150) NULL AFTER `nama_orang_tua_wali`,
  ADD COLUMN IF NOT EXISTS `pekerjaan_ayah` VARCHAR(100) NULL AFTER `nama_ayah`,
  ADD COLUMN IF NOT EXISTS `nama_ibu` VARCHAR(150) NULL AFTER `pekerjaan_ayah`,
  ADD COLUMN IF NOT EXISTS `pekerjaan_ibu` VARCHAR(100) NULL AFTER `nama_ibu`,
  ADD COLUMN IF NOT EXISTS `anak_ke` INT NULL AFTER `pekerjaan_ibu`,
  ADD COLUMN IF NOT EXISTS `jumlah_saudara` INT NULL AFTER `anak_ke`,
  ADD COLUMN IF NOT EXISTS `dokumen_kk` LONGTEXT NULL AFTER `catatan_admin`,
  ADD COLUMN IF NOT EXISTS `dokumen_akta` LONGTEXT NULL AFTER `dokumen_kk`,
  ADD COLUMN IF NOT EXISTS `dokumen_foto` LONGTEXT NULL AFTER `dokumen_akta`,
  ADD COLUMN IF NOT EXISTS `dokumen_ijazah_tk` LONGTEXT NULL AFTER `dokumen_foto`;

