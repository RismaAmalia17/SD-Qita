<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DataSiswaAktif extends Model
{
    protected $table = 'data_siswa_aktif';
    protected $primaryKey = 'id';
    
    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nisn',
        'nomor_registrasi',
        'nama_lengkap',
        'nama_panggilan',
        'jenis_kelamin',
        'tempat_lahir',
        'tanggal_lahir',
        'kelas',
        'program',
        'jalur_pendaftaran',
        'gelombang_pendaftaran',
        'kategori_pendampingan',
        'tahun_ajaran',
        'nama_orang_tua_wali',
        'nomor_whatsapp',
        'alamat',
        'status_siswa',
    ];

    public function pendaftaran()
    {
        return $this->belongsTo(PendaftaranSiswaBaru::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    public function tagihan()
    {
        return $this->hasMany(TagihanSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    public function tabungan()
    {
        return $this->hasOne(TabunganSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
