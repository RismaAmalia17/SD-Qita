<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TabunganSiswa extends Model
{
    protected $table = 'tabungan_siswa';
    protected $primaryKey = 'id';
    public $timestamps = false; // Kolom hanya diperbarui_pada

    protected $fillable = [
        'nomor_registrasi',
        'saldo',
        'diperbarui_pada',
    ];

    public function siswa()
    {
        return $this->belongsTo(DataSiswaAktif::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    public function mutasi()
    {
        return $this->hasMany(TransaksiTabunganSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
