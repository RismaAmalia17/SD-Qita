<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class PendaftaranSiswaBaru extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'pendaftaran_siswa_baru';
    protected $primaryKey = 'id';
    public $timestamps = false; // Dikelola oleh dibuat_pada

    protected $fillable = [
        'nomor_registrasi',
        'nama_lengkap_anak',
        'nama_panggilan',
        'jenis_kelamin',
        'tempat_lahir',
        'tanggal_lahir',
        'nik_anak',
        'agama',
        'nama_orang_tua_wali',
        'nama_ayah',
        'pekerjaan_ayah',
        'nama_ibu',
        'pekerjaan_ibu',
        'anak_ke',
        'jumlah_saudara',
        'nomor_whatsapp',
        'alamat_domisili',
        'asal_sekolah_tk',
        'pilihan_program',
        'jalur_pendaftaran',
        'gelombang_pendaftaran',
        'kategori_pendampingan',
        'status_pembayaran',
        'status_pendaftaran',
        'kata_sandi',
        'catatan_admin',
        'dibuat_pada',
        'dokumen_kk',
        'dokumen_akta',
        'dokumen_foto',
        'dokumen_ijazah_tk',
    ];

    protected $hidden = [
        'kata_sandi',
    ];

    public function getAuthPassword()
    {
        return $this->kata_sandi;
    }

    // Relasi ke Siswa Aktif
    public function siswaAktif()
    {
        return $this->hasOne(DataSiswaAktif::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    // Relasi ke Wawancara
    public function wawancara()
    {
        return $this->hasOne(JadwalWawancaraSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    // Relasi ke Tagihan
    public function tagihan()
    {
        return $this->hasMany(TagihanSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    // Relasi ke Tabungan
    public function tabungan()
    {
        return $this->hasOne(TabunganSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    // Relasi ke Transaksi Pembayaran PPDB
    public function transaksiPpdb()
    {
        return $this->hasMany(TransaksiPembayaranPpdb::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
